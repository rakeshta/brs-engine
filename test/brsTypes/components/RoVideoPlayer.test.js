const fs = require("fs");
const path = require("path");
const brs = require("../../../packages/node/bin/brs.node");
const { RoVideoPlayer, RoAssociativeArray, RoString, BrsString, Int32 } = brs.types;

/** Builds a ContentMetaData-like associative array from the given members. */
function contentItem(members) {
    return new RoAssociativeArray(
        Object.entries(members).map(([name, value]) => ({ name: new BrsString(name), value }))
    );
}

describe("RoVideoPlayer", () => {
    describe("stringification", () => {
        it("lists stringified value", () => {
            let player = new RoVideoPlayer();
            expect(player.toString()).toEqual("<Component: roVideoPlayer>");
        });
    });

    describe("getContent", () => {
        it("reads the url from a plain string", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    url: new BrsString("http://example.com/video.mp4"),
                    streamFormat: new BrsString("mp4"),
                }),
            ];

            expect(player.getContent()).toEqual([
                {
                    url: "http://example.com/video.mp4",
                    streamFormat: "mp4",
                    audioTrack: -1,
                    maxBandwidth: 0,
                    minBandwidth: 0,
                    playStart: 0,
                },
            ]);
        });

        it("reads the url from a boxed string (roString)", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    url: new RoString(new BrsString("http://example.com/video.mp4")),
                    streamFormat: new RoString(new BrsString("MP4")),
                }),
            ];

            expect(player.getContent()).toEqual([
                {
                    url: "http://example.com/video.mp4",
                    streamFormat: "mp4",
                    audioTrack: -1,
                    maxBandwidth: 0,
                    minBandwidth: 0,
                    playStart: 0,
                },
            ]);
        });

        it("reads the url from a boxed string inside a stream object", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    stream: contentItem({ url: new RoString(new BrsString("http://example.com/stream.m3u8")) }),
                    streamFormat: new BrsString("hls"),
                }),
            ];

            expect(player.getContent()).toEqual([
                {
                    url: "http://example.com/stream.m3u8",
                    streamFormat: "hls",
                    audioTrack: -1,
                    maxBandwidth: 0,
                    minBandwidth: 0,
                    playStart: 0,
                },
            ]);
        });

        it("reads the url from a boxed string inside a stream object (dash)", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    stream: contentItem({ url: new RoString(new BrsString("http://example.com/stream.mpd")) }),
                    streamFormat: new BrsString("dash"),
                }),
            ];

            expect(player.getContent()).toEqual([
                {
                    url: "http://example.com/stream.mpd",
                    streamFormat: "dash",
                    audioTrack: -1,
                    maxBandwidth: 0,
                    minBandwidth: 0,
                    playStart: 0,
                },
            ]);
        });

        it("lowercases a boxed streamFormat", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    url: new BrsString("video.mp4"),
                    streamFormat: new RoString(new BrsString("MP4")),
                }),
            ];

            expect(player.getContent()[0].streamFormat).toEqual("mp4");
        });

        it("detects HLS from the url and carries PlayStart", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    url: new BrsString("https://example.com/master.m3u8?token=abc"),
                    PlayStart: new Int32(125),
                }),
            ];

            const [item] = player.getContent();
            expect(item.streamFormat).toEqual("hls");
            expect(item.playStart).toEqual(125);
        });

        it("ignores non-string url values", () => {
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({
                    url: new Int32(42),
                    streamFormat: new BrsString("mp4"),
                }),
            ];

            expect(player.getContent()).toEqual([
                { url: "", streamFormat: "mp4", audioTrack: -1, maxBandwidth: 0, minBandwidth: 0, playStart: 0 },
            ]);
        });

        it("carries the bytes of an HLS manifest the app wrote to tmp:", () => {
            const manifest = "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=630000\nhttps://host.example/360p.m3u8\n";
            const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/node/assets/common.zip"));
            brs.BrsDevice.fileSystem.setup(
                commonZip.buffer,
                new ArrayBuffer(1024 * 1024),
                new ArrayBuffer(1024 * 1024)
            );
            brs.BrsDevice.fileSystem.writeFileSync("tmp:/master.m3u8", manifest);
            let player = new RoVideoPlayer();
            player.contentList = [
                contentItem({ url: new BrsString("tmp:/master.m3u8"), streamFormat: new BrsString("hls") }),
                contentItem({ url: new BrsString("tmp:/missing.m3u8"), streamFormat: new BrsString("hls") }),
            ];

            const [written, missing] = player.getContent();
            expect(written.url).toEqual("tmp:/master.m3u8");
            expect(new TextDecoder().decode(written.data)).toEqual(manifest);
            expect(missing).toEqual({
                url: "tmp:/missing.m3u8",
                streamFormat: "hls",
                audioTrack: -1,
                maxBandwidth: 0,
                minBandwidth: 0,
                playStart: 0,
            });
        });
    });
});
