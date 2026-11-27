const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory } = scenegraph;
const { BrsBoolean, BrsDevice, BrsString } = core;

/**
 * enableTrickPlay "only applies when enableUI is set to true" (Video node reference): an app that turns the
 * UI off handles the trickplay keys itself. jellyfin-roku does, and its Play key toggles pause only if the
 * Video node leaves the key alone.
 */
describe("Video built-in trickplay keys", () => {
    let video;
    let posted;
    let previousPost;

    beforeAll(() => {
        // The Video UI labels' default fonts need the common: volume.
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    beforeEach(() => {
        previousPost = global.postMessage;
        posted = [];
        global.postMessage = (message) => posted.push(message);
        video = SGNodeFactory.createNode("Video");
        video.setValue("state", new BrsString("playing"));
    });

    afterEach(() => {
        global.postMessage = previousPost;
    });

    test("pause a playing video on Play while the UI is enabled", () => {
        expect(video.handleKey("play", true)).toBe(true);
        expect(posted).toContain("video,pause");
    });

    test("leave Play to the app when enableUI is false", () => {
        video.setValue("enableUI", BrsBoolean.False);
        posted.length = 0;
        expect(video.handleKey("play", true)).toBe(false);
        expect(video.handleKey("right", true)).toBe(false);
        expect(posted).not.toContain("video,pause");
    });
});
