/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import {
    BufferType,
    DataBufferIndex,
    DataBufferSize,
    DataType,
    InputBufferIndex,
    InputSlots,
    InputSlotSize,
    Platform,
    SegmentBufferIndex,
    SegmentSlots,
    SegmentSlotSize,
    SegmentRecord,
} from "../core/common";
import packageInfo from "../../packages/browser/package.json";
import { Unzipped, Zippable } from "fflate";

// Module callback function definition
export type SubscribeCallback = (event: string, data?: any) => void;

/**
 * Resolves a `pkg:/` manifest asset path against a loaded zip, honoring the
 * `pkg:/locale/images/` convention (Roku maps it to the current locale folder,
 * falling back to `default`/`en_US`). The FileSystem isn't mounted yet at
 * manifest-processing time, so this queries the unzipped map directly. Mirrors
 * the resolution order in RoTextureManager.loadLocalFile.
 * @param zip The unzipped package map (keyed by package-relative path)
 * @param pkgPath Manifest path (expected to start with `pkg:/`)
 * @param locale Current device locale
 * @returns Resolved file data, or undefined if not found
 */
export function resolvePackageAsset(
    zip: Unzipped,
    pkgPath: string | undefined,
    locale: string
): Uint8Array | undefined {
    if (pkgPath?.slice(0, 5) !== "pkg:/") {
        return undefined;
    }
    const rel = pkgPath.slice(5);
    let file = zip[rel];
    if (!file && rel.startsWith("locale/images/")) {
        const name = rel.substring("locale/images/".length);
        file =
            zip[`locale/${locale}/images/${name}`] ??
            zip[`locale/default/images/${name}`] ??
            zip[`locale/en_US/images/${name}`];
    }
    return file;
}

/**
 * Prunes the now-empty `components/` subtree from a rebuilt encrypted package,
 * keeping only directories that still hold surviving non-encrypted assets plus a
 * single top-level `components/` marker (so the browser can still detect a
 * SceneGraph app whose component XML has been stripped).
 * @param newZip The rebuilt package being written
 * @param stripped The set of paths that were removed (folded into the encrypted blob)
 */
export function stripEncryptedComponentDirs(newZip: Zippable, stripped: Set<string>) {
    if (![...stripped].some((file) => file.startsWith("components/"))) {
        return;
    }
    const survivors = Object.keys(newZip).filter(
        (file) => !file.endsWith("/") && file.toLowerCase().startsWith("components/")
    );
    for (const key of Object.keys(newZip)) {
        const lcase = key.toLowerCase();
        if (key.endsWith("/") && lcase.startsWith("components/") && lcase !== "components/") {
            if (!survivors.some((file) => file.toLowerCase().startsWith(lcase))) {
                delete newZip[key];
            }
        }
    }
    newZip["components/"] ??= new Uint8Array(0);
}

/**
 * Gets the path to the API library script.
 * @returns Path to the API library or main entry point
 */
export function getApiPath(): string {
    if (Platform.inBrowser) {
        const scripts = document.getElementsByTagName("script");
        for (const script of scripts) {
            if (script.src.includes(".api.js")) {
                return script.src;
            }
        }
    }
    return packageInfo.main;
}
/**
 * Gets the path to the worker library script.
 * @returns Path/URL to the worker library with version query parameter
 */
export async function getWorkerLibUrl(): Promise<string> {
    let libPath = getApiPath();
    const apiIndex = libPath.indexOf(".api.js");
    if (apiIndex !== -1) {
        libPath = libPath.substring(0, apiIndex);
    }
    if (Platform.inElectron) {
        // In Electron, load the worker script as a Blob URL to avoid CORS issues
        const workerUrl = `${libPath}.worker.js`;
        let response: Response;
        try {
            response = await fetch(workerUrl);
        } catch (err: any) {
            console.error(`Failed to fetch BrightScript worker script at "${workerUrl}": ${err.message}`);
            return workerUrl;
        }
        if (!response.ok) {
            console.error(
                `Failed to load BrightScript worker script at "${workerUrl}": HTTP ${response.status} ${response.statusText}`
            );
            return workerUrl;
        }
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }
    return `${libPath}.worker.js?v=${packageInfo.version}`;
}

/** `DataType.BUF` while a writer fills the data buffer: claimed, and readable by no one. */
const DATA_BUFFER_CLAIMED = -2;

/**
 * Saves string data to the shared array buffer. The buffer holds one message: it is written only
 * while free, so a message its reader has yet to take is never replaced.
 * @param sharedArray The shared Int32Array buffer
 * @param data String data to save
 * @param type BufferType indicating the data type
 * @param force Writes even over a pending message (for a debugger command, which the user waits on)
 * @returns True if the data was saved
 */
export function saveDataBuffer(sharedArray: Int32Array, data: string, type: BufferType, force = false): boolean {
    if (Atomics.compareExchange(sharedArray, DataType.BUF, -1, DATA_BUFFER_CLAIMED) !== -1 && !force) {
        return false;
    }
    storeString(sharedArray, DataBufferIndex, DataBufferSize, data);
    Atomics.store(sharedArray, DataType.BUF, type);
    return true;
}

/**
 * Saves string data to the shared array buffer as soon as it is free, retrying for a while.
 * @param sharedArray The shared Int32Array buffer
 * @param data String data to save
 * @param type BufferType indicating the data type
 * @param timeoutMs How long to keep retrying
 */
export function postDataBuffer(sharedArray: Int32Array, data: string, type: BufferType, timeoutMs = 2000) {
    const deadline = Date.now() + timeoutMs;
    const attempt = () => {
        if (!saveDataBuffer(sharedArray, data, type) && Date.now() < deadline) {
            setTimeout(attempt, 5);
        }
    };
    attempt();
}

/**
 * Appends an ECP `/input` payload to the shared input ring, for every roInput to deliver.
 * @param sharedArray The shared Int32Array buffer
 * @param data Serialized payload
 */
export function saveInputBuffer(sharedArray: Int32Array, data: string) {
    const count = Math.max(Atomics.load(sharedArray, DataType.INS), 0);
    storeString(sharedArray, InputBufferIndex + (count % InputSlots) * InputSlotSize, InputSlotSize, data);
    Atomics.store(sharedArray, DataType.INS, count + 1);
}

/**
 * Appends a video segment record to the shared segment ring, for the render thread to apply.
 * @param sharedArray The shared Int32Array buffer
 * @param record Record to serialize; a URL too long for a slot is cut short
 */
export function saveSegmentRecord(sharedArray: Int32Array, record: SegmentRecord) {
    let data = JSON.stringify(record);
    const excess = data.length - SegmentSlotSize;
    if (excess > 0 && record.kind !== "offset") {
        data = JSON.stringify({ ...record, url: record.url.slice(0, Math.max(record.url.length - excess, 0)) });
    }
    const count = Math.max(Atomics.load(sharedArray, SegmentBufferIndex), 0);
    const slot = SegmentBufferIndex + 1 + (count % SegmentSlots) * SegmentSlotSize;
    storeString(sharedArray, slot, SegmentSlotSize, data);
    Atomics.store(sharedArray, SegmentBufferIndex, count + 1);
}

function storeString(sharedArray: Int32Array, index: number, size: number, data: string) {
    data = data.trim();
    let len = Math.min(data.length, size);
    for (let i = 0; i < len; i++) {
        // Serialize UTF-16 code units one-per-slot (loop is indexed by data.length); codePointAt would
        // desync surrogate pairs. Decoded back by BrsDevice.readDataBuffer via String.fromCharCode.
        // eslint-disable-next-line unicorn/prefer-code-point
        Atomics.store(sharedArray, index + i, data.charCodeAt(i));
    }
    // String terminator
    if (len < size) {
        Atomics.store(sharedArray, index + len, 0);
    }
}

/**
 * Converts a buffer to a Base64 string.
 * @param buffer Uint8Array or ArrayBuffer to convert
 * @returns Promise resolving to Base64 string
 */
export async function bufferToBase64(buffer: Uint8Array | ArrayBuffer) {
    // use a FileReader to generate a base64 data URI:
    const base64url: string = await new Promise((r) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                r(reader.result);
            }
        };
        reader.readAsDataURL(new Blob([buffer as BlobPart]));
    });
    // remove the `data:...;base64,` part from the start
    return base64url.slice(base64url.indexOf(",") + 1);
}

/**
 * Checks if a value is a valid number.
 * @param value String or number to check
 * @returns True if the value is a valid number
 */
export function isNumber(value?: string | number): boolean {
    return value != null && value !== "" && !Number.isNaN(Number(value.toString()));
}

// Map to convert a 3-letter ISO 639-2 language code to a 2-letter ISO 639-1 code.
const localeMap: Map<string, string> = new Map([
    ["afr", "af"], // Afrikaans
    ["alb", "sq"], // Albanian
    ["ara", "ar"], // Arabic
    ["arm", "hy"], // Armenian
    ["aze", "az"], // Azerbaijani
    ["baq", "eu"], // Basque
    ["bel", "be"], // Belarusian
    ["ben", "bn"], // Bengali
    ["bos", "bs"], // Bosnian
    ["bod", "bo"], // Tibetan
    ["bul", "bg"], // Bulgarian
    ["bur", "bg"], // Burmese
    ["cat", "ca"], // Catalan
    ["ces", "cs"], // Czech
    ["chi", "zh"], // Chinese
    ["cym", "cy"], // Welsh
    ["cze", "cs"], // Czech
    ["dan", "da"], // Danish
    ["deu", "de"], // German
    ["dut", "nl"], // Dutch
    ["ell", "el"], // Greek
    ["eng", "en"], // English
    ["est", "et"], // Estonian
    ["eus", "eu"], // Basque
    ["fas", "fa"], // Persian
    ["fin", "fi"], // Finnish
    ["fra", "fr"], // French
    ["fre", "fr"], // French
    ["geo", "ka"], // Georgian
    ["ger", "de"], // German
    ["gle", "ga"], // Irish
    ["glg", "gl"], // Galician
    ["gre", "el"], // Greek
    ["heb", "he"], // Hebrew
    ["hin", "hi"], // Hindi
    ["hrv", "hr"], // Croatian
    ["hun", "hu"], // Hungarian
    ["hye", "hy"], // Armenian
    ["ice", "is"], // Icelandic
    ["ind", "id"], // Indonesian
    ["isl", "is"], // Icelandic
    ["ita", "it"], // Italian
    ["jpn", "ja"], // Japanese
    ["kat", "ka"], // Georgian
    ["kor", "ko"], // Korean
    ["lav", "lv"], // Latvian
    ["lit", "lt"], // Lithuanian
    ["mac", "mk"], // Macedonian
    ["mao", "mi"], // Maori
    ["may", "ms"], // Malay
    ["mkd", "mk"], // Macedonian
    ["mlt", "mt"], // Maltese
    ["mon", "mn"], // Mongolian
    ["mri", "mi"], // Maori
    ["msa", "ms"], // Malay
    ["mya", "bg"], // Burmese
    ["nld", "nl"], // Dutch
    ["nor", "no"], // Norwegian
    ["per", "fa"], // Persian
    ["pol", "pl"], // Polish
    ["por", "pt"], // Portuguese
    ["ron", "ro"], // Romanian
    ["rum", "ro"], // Romanian
    ["rus", "ru"], // Russian
    ["slk", "sk"], // Slovak
    ["slo", "sk"], // Slovak
    ["slv", "sl"], // Slovenian
    ["spa", "es"], // Spanish
    ["sqi", "sq"], // Albanian
    ["srp", "sr"], // Serbian
    ["swe", "sv"], // Swedish
    ["tha", "th"], // Thai
    ["tib", "bo"], // Tibetan
    ["tur", "tr"], // Turkish
    ["ukr", "uk"], // Ukrainian
    ["vie", "vi"], // Vietnamese
    ["wel", "cy"], // Welsh
    ["yid", "yi"], // Yiddish
    ["yor", "yo"], // Yoruba
    ["zho", "zh"], // Chinese
]);

/**
 * Formats a locale string to a 2-letter ISO 639-1 code.
 * Converts 3-letter ISO 639-2 codes to 2-letter equivalents.
 * @param locale Locale string to format (2 or 3 letters)
 * @returns 2-letter ISO 639-1 language code
 */
export function formatLocale(locale: string) {
    let lang = locale?.toLowerCase() ?? "";
    if (lang.length === 3) {
        lang = localeMap.get(lang) ?? lang.slice(0, 2);
    } else if (lang.length > 2 && lang.includes("-")) {
        lang = lang.split("-")[0];
    } else {
        lang = lang.slice(0, 2);
    }
    return lang;
}

/** Parse CSV string into a Map with first column as the key and the value contains the other columns into an array
 * @param csv the string containing the comma-separated values
 */
export function parseCSV(csv: string): Map<string, string[]> {
    let result = new Map<string, string[]>();
    let lines = csv.match(/[^\r\n]+/g);
    if (lines) {
        for (const line of lines) {
            let fields = line.split(",");
            result.set(fields[0], fields.slice(1));
        }
    }
    return result;
}

// Generate short Hash
declare global {
    interface String {
        hashCode(): string;
    }
}

String.prototype.hashCode = function (this: string) {
    let hash: number = 0,
        i: number,
        chr: number;
    if (this.length === 0) return hash.toString();
    for (i = 0; i < this.length; i++) {
        // eslint-disable-next-line unicorn/prefer-code-point
        chr = this.charCodeAt(i);
        hash = (hash << 5) - hash + chr;
        hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash).toString();
};
