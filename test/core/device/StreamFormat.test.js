const { BrsDevice } = require("../../../packages/node/bin/brs.node.js");

describe("BrsDevice.streamFormatOf", () => {
    it("keeps an explicit stream format", () => {
        expect(BrsDevice.streamFormatOf("https://host/video.mp4", "HLS")).toBe("hls");
    });

    it("detects HLS and DASH from the URL path, ignoring query and fragment", () => {
        expect(BrsDevice.streamFormatOf("https://host/master.m3u8?api_key=abc&x=.mp4")).toBe("hls");
        expect(BrsDevice.streamFormatOf("https://host/Manifest.MPD#t=10")).toBe("dash");
    });

    it("leaves other URLs to the native player", () => {
        expect(BrsDevice.streamFormatOf("https://host/stream?static=true&file=a.m3u8")).toBe("");
        expect(BrsDevice.streamFormatOf("https://host/movie.mp4", "")).toBe("");
    });
});
