// Exercises the main-thread video module (`src/api/video.ts`) against a fake <video> element:
// it runs on the page side of the API and is never reached by the worker bundles the rest of the
// suite imports.
import {
    DataType,
    MediaErrorCode,
    MediaEvent,
    SegmentBufferIndex,
    SegmentSlots,
    SegmentSlotSize,
    SharedArraySize,
} from "../../src/core/common.ts";

vi.mock("hls.js", () => {
    class FakeHls {
        static Events = {
            ERROR: "hlsError",
            MANIFEST_LOADED: "hlsManifestLoaded",
            LEVEL_LOADED: "hlsLevelLoaded",
            FRAG_LOADED: "hlsFragLoaded",
            FRAG_CHANGED: "hlsFragChanged",
            MEDIA_ENDED: "hlsMediaEnded",
            MANIFEST_PARSED: "hlsManifestParsed",
        };
        static ErrorTypes = { MEDIA_ERROR: "mediaError", NETWORK_ERROR: "networkError" };
        static isSupported = () => true;
        handlers = new Map();
        levels = [];
        audioTracks = [];
        bandwidthEstimate = Number.NaN;
        loadStarted = false;
        constructor(config = {}) {
            this.config = config;
            globalThis.fakeHls = this;
        }
        removeLevel(index) {
            if (this.levels.length > 1) this.levels.splice(index, 1);
        }
        startLoad() {
            this.loadStarted = true;
        }
        on(event, handler) {
            this.handlers.set(event, handler);
        }
        emit(event, data) {
            this.handlers.get(event)?.(event, data);
        }
        loadSource() {}
        attachMedia() {}
        detachMedia() {}
        destroy() {}
    }
    return { default: FakeHls };
});

function createFakePlayer() {
    const attrs = new Map();
    return {
        src: "",
        muted: false,
        paused: true,
        currentTime: 0,
        readyState: 0,
        addEventListener() {},
        setAttribute(name, value) {
            attrs.set(name, value);
        },
        removeAttribute(name) {
            attrs.delete(name);
            if (name === "src") this.src = "";
        },
        hasAttribute: (name) => attrs.has(name),
        getAttribute: (name) => attrs.get(name) ?? null,
        load: vi.fn(),
        pause: vi.fn(),
        play: vi.fn(() => Promise.resolve()),
        canPlayType: () => "",
    };
}

describe("video stop while a load is in flight", () => {
    let video;
    let shared;
    let fake;

    beforeEach(async () => {
        vi.resetModules();
        fake = createFakePlayer();
        globalThis.document = { getElementById: () => fake };
        video = await import("../../src/api/video.ts");
        shared = new Int32Array(new SharedArrayBuffer(4 * 64)).fill(-1);
        video.initVideoModule(shared, { audioLanguage: "eng", locale: "en_US" });
        video.addVideoPlaylist([{ url: "http://example.com/a.mp4", streamFormat: "mp4" }]);
    });

    afterEach(() => {
        delete globalThis.document;
    });

    test("reports the stop, so an app waiting on 'stopped' is released", () => {
        video.handleVideoEvent("video,play"); // starts a load; nothing is playing yet
        expect(fake.src).toBe("http://example.com/a.mp4");
        shared[DataType.VDO] = -1;

        video.handleVideoEvent("video,stop");

        expect(shared[DataType.VDO]).toBe(MediaEvent.Partial);
        expect(fake.pause).toHaveBeenCalled();
        expect(fake.hasAttribute("src")).toBe(false); // the load no longer goes on to play
    });

    test("a stop with nothing loaded stays silent", () => {
        video.handleVideoEvent("video,stop");

        expect(shared[DataType.VDO]).toBe(-1);
    });

    test("a second stop after the first is silent", () => {
        video.handleVideoEvent("video,play");
        video.handleVideoEvent("video,stop");
        shared[DataType.VDO] = -1;

        video.handleVideoEvent("video,stop");

        expect(shared[DataType.VDO]).toBe(-1);
    });
});

describe("HLS segment records", () => {
    let video;
    let shared;
    let hls;

    function records() {
        const count = Math.max(shared[SegmentBufferIndex], 0);
        const result = [];
        for (let i = Math.max(count - SegmentSlots, 0); i < count; i++) {
            const slot = SegmentBufferIndex + 1 + (i % SegmentSlots) * SegmentSlotSize;
            let text = "";
            for (let j = slot; j < slot + SegmentSlotSize && shared[j] > 0; j++) {
                text += String.fromCharCode(shared[j]);
            }
            result.push(JSON.parse(text));
        }
        return result;
    }

    function fragment(type, sn, start, extra = {}) {
        const loading = { start: 1000, first: 1100, end: 1343 };
        return {
            type,
            sn,
            level: 0,
            start,
            duration: 2,
            url: `http://cdn/${type}-${sn}.ts`,
            stats: { loading },
            ...extra,
        };
    }

    beforeEach(async () => {
        vi.resetModules();
        const fake = createFakePlayer();
        globalThis.document = { getElementById: () => fake };
        video = await import("../../src/api/video.ts");
        shared = new Int32Array(new SharedArrayBuffer(4 * SharedArraySize)).fill(-1);
        video.initVideoModule(shared, { audioLanguage: "eng", locale: "en_US" });
        video.addVideoPlaylist([{ url: "http://cdn/master.m3u8", streamFormat: "hls" }]);
        video.handleVideoEvent("video,play");
        hls = globalThis.fakeHls;
        hls.levels = [{ bitrate: 2149280, width: 1280, height: 720, details: { live: false } }];
        hls.audioTracks = [{ bitrate: 128000 }];
    });

    afterEach(() => {
        delete globalThis.document;
        delete globalThis.fakeHls;
    });

    test("a downloaded segment carries its rendition, size and download time", () => {
        hls.emit("hlsFragLoaded", { frag: fragment("main", 5, 10), payload: new ArrayBuffer(1000) });

        expect(records()).toEqual([
            {
                kind: "downloaded",
                url: "http://cdn/main-5.ts",
                segType: 0,
                sequence: 5,
                start: 10,
                bitrate: 2149280,
                width: 1280,
                height: 720,
                status: 0,
                durationMs: 2000,
                downloadMs: 343,
                size: 1000,
            },
        ]);
    });

    test("a bitrate test's extra load of the first segment is not reported", () => {
        hls.emit("hlsFragLoaded", {
            frag: fragment("main", 0, 0, { bitrateTest: true }),
            payload: new ArrayBuffer(10),
        });
        hls.emit("hlsFragLoaded", { frag: fragment("main", 0, 0), payload: new ArrayBuffer(10) });

        expect(records().map((record) => record.sequence)).toEqual([0]);
    });

    test("a segment that starts playing again on the same rendition is reported once", () => {
        hls.emit("hlsFragChanged", { frag: fragment("main", 0, 0) });
        hls.emit("hlsFragChanged", { frag: fragment("main", 0, 0) });
        hls.emit("hlsFragChanged", { frag: fragment("main", 1, 2) });

        expect(records().map((record) => record.sequence)).toEqual([0, 1]);
    });

    test("a signed CDN URL too long for a slot is cut short, not dropped", () => {
        const url = `http://cdn/segment.ts?token=${"x".repeat(SegmentSlotSize)}`;
        hls.emit("hlsFragLoaded", { frag: fragment("main", 3, 6, { url }), payload: new ArrayBuffer(10) });

        const [record] = records();
        expect(record).toMatchObject({ kind: "downloaded", sequence: 3, size: 10 });
        expect(url.startsWith(record.url)).toBe(true);
        expect(JSON.stringify(record).length).toBeLessThanOrEqual(SegmentSlotSize);
    });

    test("init segments are not reported", () => {
        hls.emit("hlsFragLoaded", { frag: fragment("main", "initSegment", 0), payload: new ArrayBuffer(10) });

        expect(records()).toEqual([]);
    });

    test("a playing segment is 'mux' until audio comes in segments of its own, then 'video'", () => {
        hls.emit("hlsFragChanged", { frag: fragment("main", 1, 0) });
        hls.emit("hlsFragLoaded", { frag: fragment("audio", 1, 0), payload: new ArrayBuffer(10) });
        hls.emit("hlsFragChanged", { frag: fragment("main", 2, 2) });

        const [muxed, audio, playing] = records();
        expect(muxed).toMatchObject({ kind: "streaming", segType: 0, latencyMs: 2147483647, height: 720 });
        expect(audio).toMatchObject({ kind: "downloaded", segType: 1, bitrate: 128000, width: 0, height: 0 });
        expect(playing).toMatchObject({ kind: "streaming", segType: 2, sequence: 2, start: 2 });
    });

    test("a live playlist with program date-times reports the wall-clock offset and latency", () => {
        const programDateTime = Date.now() - 8000;
        hls.levels[0].details.live = true;
        hls.emit("hlsLevelLoaded", {
            details: { live: true, fragments: [fragment("main", 100, 9.6, { programDateTime })] },
        });
        hls.emit("hlsLevelLoaded", {
            details: {
                live: true,
                fragments: [fragment("main", 101, 11.6, { programDateTime: programDateTime + 2000 })],
            },
        });
        hls.emit("hlsFragChanged", { frag: fragment("main", 100, 9.6, { programDateTime }) });

        const [offset, streaming, ...rest] = records();
        expect(offset).toEqual({ kind: "offset", value: programDateTime / 1000 - 9.6 });
        expect(streaming.latencyMs).toBeGreaterThanOrEqual(8000);
        expect(streaming.latencyMs).toBeLessThan(9000);
        expect(rest).toEqual([]);
    });
});

describe("HLS MaxBandwidth and MinBandwidth", () => {
    const ladder = [160000, 900000, 1500000, 2500000, 7855000];
    let video;

    function play(limits) {
        video.addVideoPlaylist([{ url: "http://cdn/master.m3u8", streamFormat: "hls", ...limits }]);
        video.handleVideoEvent("video,play");
        const hls = globalThis.fakeHls;
        hls.levels = ladder.map((bitrate) => ({ bitrate }));
        hls.emit("hlsManifestParsed", {});
        return hls;
    }

    beforeEach(async () => {
        vi.resetModules();
        const fake = createFakePlayer();
        globalThis.document = { getElementById: () => fake };
        video = await import("../../src/api/video.ts");
        const shared = new Int32Array(new SharedArrayBuffer(4 * SharedArraySize)).fill(-1);
        video.initVideoModule(shared, { audioLanguage: "eng", locale: "en_US" });
    });

    afterEach(() => {
        delete globalThis.document;
        delete globalThis.fakeHls;
    });

    test("loads on its own when the content sets no limit", () => {
        const hls = play({ maxBandwidth: 0, minBandwidth: 0 });

        expect(hls.config.autoStartLoad).toBe(true);
        expect(hls.levels.length).toBe(ladder.length);
    });

    test("selects only variants below MaxBandwidth, before the first one loads", () => {
        const hls = play({ maxBandwidth: 1500 });

        expect(hls.config.autoStartLoad).toBe(false);
        expect(hls.levels.map((level) => level.bitrate)).toEqual([160000, 900000]);
        expect(hls.loadStarted).toBe(true);
    });

    test("selects only variants above MinBandwidth and below MaxBandwidth", () => {
        const hls = play({ maxBandwidth: 3000, minBandwidth: 900 });

        expect(hls.levels.map((level) => level.bitrate)).toEqual([1500000, 2500000]);
    });

    test("keeps the variant nearest the limit when none is within it", () => {
        expect(play({ maxBandwidth: 100 }).levels.map((level) => level.bitrate)).toEqual([160000]);
        expect(play({ minBandwidth: 9000 }).levels.map((level) => level.bitrate)).toEqual([7855000]);
    });
});

describe("a stall mid-playback", () => {
    let video;
    let shared;
    let fake;
    let listeners;

    beforeEach(async () => {
        vi.resetModules();
        vi.useFakeTimers();
        listeners = new Map();
        fake = createFakePlayer();
        fake.seeking = false;
        fake.addEventListener = (name, handler) => listeners.set(name, handler);
        globalThis.document = { getElementById: () => fake };
        video = await import("../../src/api/video.ts");
        shared = new Int32Array(new SharedArrayBuffer(4 * 64)).fill(-1);
        video.initVideoModule(shared, { audioLanguage: "eng", locale: "en_US", minVideoBufferMs: 0 });
        video.addVideoPlaylist([{ url: "http://example.com/a.mp4", streamFormat: "mp4" }]);
        video.handleVideoEvent("video,play");
        listeners.get("canplay")();
        vi.runAllTimers();
        listeners.get("playing")();
        shared[DataType.VLP] = -1;
        shared[DataType.VDO] = -1;
    });

    afterEach(() => {
        vi.useRealTimers();
        delete globalThis.document;
    });

    test("reports buffering, then playing once the data is back", () => {
        listeners.get("waiting")();
        expect(shared[DataType.VLP]).toBe(0);

        listeners.get("canplay")();
        listeners.get("playing")();
        expect(shared[DataType.VLP]).toBe(1000);
        expect(shared[DataType.VDO]).toBe(MediaEvent.StartStream);
    });

    test("a pause during the stall stays paused while the buffer refills", () => {
        listeners.get("waiting")();
        video.handleVideoEvent("video,pause");
        shared[DataType.VLP] = -1;
        listeners.get("canplay")();
        expect(shared[DataType.VLP]).toBe(-1);
        expect(shared[DataType.VDO]).toBe(MediaEvent.Paused);
    });

    test("a seek's wait is left to the seek", () => {
        fake.seeking = true;
        listeners.get("waiting")();
        expect(shared[DataType.VLP]).toBe(-1);
    });
});

describe("the start position and failed playback", () => {
    let video;
    let shared;
    let fake;
    let listeners;

    async function load(item) {
        vi.resetModules();
        listeners = new Map();
        fake = createFakePlayer();
        fake.addEventListener = (name, handler) => listeners.set(name, handler);
        globalThis.document = { getElementById: () => fake };
        globalThis.MediaError = { MEDIA_ERR_DECODE: 3, MEDIA_ERR_SRC_NOT_SUPPORTED: 4 };
        video = await import("../../src/api/video.ts");
        shared = new Int32Array(new SharedArrayBuffer(4 * 64)).fill(-1);
        video.initVideoModule(shared, { audioLanguage: "eng", locale: "en_US" });
        video.addVideoPlaylist([item]);
    }

    afterEach(() => {
        delete globalThis.document;
        delete globalThis.MediaError;
    });

    test("the content's PlayStart sets the start", async () => {
        await load({ url: "http://example.com/a.mp4", streamFormat: "mp4", playStart: 600 });
        video.handleVideoEvent("video,play");
        listeners.get("loadedmetadata")({ type: "loadedmetadata" });
        expect(fake.currentTime).toBe(600);
    });

    test("a seek to the start before play wins over the content's PlayStart", async () => {
        await load({ url: "http://example.com/a.mp4", streamFormat: "mp4", playStart: 600 });
        video.handleVideoEvent("video,seek,0");
        video.handleVideoEvent("video,play");
        listeners.get("loadedmetadata")({ type: "loadedmetadata" });
        expect(fake.currentTime).toBe(0);
    });

    test("a player error ends a load that never started, for query/media-player", async () => {
        await load({ url: "http://example.com/missing.mp4", streamFormat: "mp4" });
        video.handleVideoEvent("video,play");
        expect(video.getMediaPlayerInfo()).toMatchObject({ state: "buffering", error: false });
        fake.error = { code: 4, message: "not found" };
        listeners.get("error")({});
        expect(shared[DataType.VDO]).toBe(MediaEvent.Failed);
        expect(video.getMediaPlayerInfo()).toMatchObject({ state: "close", error: true });
    });

    test("progressive MPEG-TS fails as unsupported instead of loading", async () => {
        await load({ url: "http://example.com/a.ts", streamFormat: "ts" });
        video.handleVideoEvent("video,play");
        expect(shared[DataType.VDO]).toBe(MediaEvent.Failed);
        expect(shared[DataType.VDX]).toBe(MediaErrorCode.Unsupported);
        expect(fake.src).toBe("");
        expect(video.getMediaPlayerInfo()).toMatchObject({ state: "close", error: true });
    });
});
