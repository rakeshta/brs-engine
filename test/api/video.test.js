// Exercises the main-thread video module (`src/api/video.ts`) against a fake <video> element:
// it runs on the page side of the API and is never reached by the worker bundles the rest of the
// suite imports.
import { DataType, MediaEvent } from "../../src/core/common.ts";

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
