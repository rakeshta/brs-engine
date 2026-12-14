import { BufferType, SegmentRecord } from "../core/common";
import { Unzipped, Zippable } from "fflate";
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
export declare function resolvePackageAsset(zip: Unzipped, pkgPath: string | undefined, locale: string): Uint8Array | undefined;
/**
 * Prunes the now-empty `components/` subtree from a rebuilt encrypted package,
 * keeping only directories that still hold surviving non-encrypted assets plus a
 * single top-level `components/` marker (so the browser can still detect a
 * SceneGraph app whose component XML has been stripped).
 * @param newZip The rebuilt package being written
 * @param stripped The set of paths that were removed (folded into the encrypted blob)
 */
export declare function stripEncryptedComponentDirs(newZip: Zippable, stripped: Set<string>): void;
/**
 * Gets the path to the API library script.
 * @returns Path to the API library or main entry point
 */
export declare function getApiPath(): string;
/**
 * Gets the path to the worker library script.
 * @returns Path/URL to the worker library with version query parameter
 */
export declare function getWorkerLibUrl(): Promise<string>;
/**
 * Saves string data to the shared array buffer. The buffer holds one message: it is written only
 * while free, so a message its reader has yet to take is never replaced.
 * @param sharedArray The shared Int32Array buffer
 * @param data String data to save
 * @param type BufferType indicating the data type
 * @param force Writes even over a pending message (for a debugger command, which the user waits on)
 * @returns True if the data was saved
 */
export declare function saveDataBuffer(sharedArray: Int32Array, data: string, type: BufferType, force?: boolean): boolean;
/**
 * Saves string data to the shared array buffer as soon as it is free, retrying for a while.
 * @param sharedArray The shared Int32Array buffer
 * @param data String data to save
 * @param type BufferType indicating the data type
 * @param timeoutMs How long to keep retrying
 */
export declare function postDataBuffer(sharedArray: Int32Array, data: string, type: BufferType, timeoutMs?: number): void;
/**
 * Appends an ECP `/input` payload to the shared input ring, for every roInput to deliver.
 * @param sharedArray The shared Int32Array buffer
 * @param data Serialized payload
 */
export declare function saveInputBuffer(sharedArray: Int32Array, data: string): void;
/**
 * Appends a video segment record to the shared segment ring, for the render thread to apply.
 * @param sharedArray The shared Int32Array buffer
 * @param record Record to serialize; a URL too long for a slot is cut short
 */
export declare function saveSegmentRecord(sharedArray: Int32Array, record: SegmentRecord): void;
/**
 * Converts a buffer to a Base64 string.
 * @param buffer Uint8Array or ArrayBuffer to convert
 * @returns Promise resolving to Base64 string
 */
export declare function bufferToBase64(buffer: Uint8Array | ArrayBuffer): Promise<string>;
/**
 * Checks if a value is a valid number.
 * @param value String or number to check
 * @returns True if the value is a valid number
 */
export declare function isNumber(value?: string | number): boolean;
/**
 * Formats a locale string to a 2-letter ISO 639-1 code.
 * Converts 3-letter ISO 639-2 codes to 2-letter equivalents.
 * @param locale Locale string to format (2 or 3 letters)
 * @returns 2-letter ISO 639-1 language code
 */
export declare function formatLocale(locale: string): string;
/** Parse CSV string into a Map with first column as the key and the value contains the other columns into an array
 * @param csv the string containing the comma-separated values
 */
export declare function parseCSV(csv: string): Map<string, string[]>;
declare global {
    interface String {
        hashCode(): string;
    }
}
