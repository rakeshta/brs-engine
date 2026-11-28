// Exercises the shared-buffer request queue behind the ECP debug queries (app-ui, sgnodes,
// r2d2-bitmaps, app-object-counts), with a fake worker answering through the `pending` queues.
import { WorkerRequests } from "../../src/api/workerRequests.ts";
import { saveDataBuffer } from "../../src/api/util.ts";
import { BufferType, DataType } from "../../src/core/common.ts";

describe("WorkerRequests", () => {
    let shared;

    beforeEach(() => {
        shared = new Int32Array(new SharedArrayBuffer(64 * 1024));
        shared.fill(-1);
    });

    /** Answers the pending request when the worker would: on its next poll of the buffer. */
    function answerWhenPosted(pending, type, reply) {
        const poll = setInterval(() => {
            if (Atomics.compareExchange(shared, DataType.BUF, type, -1) === type) {
                clearInterval(poll);
                pending.shift()?.(reply);
            }
        }, 1);
        return () => clearInterval(poll);
    }

    it("withdraws a request nobody answered, so the next one can post", async () => {
        const requests = new WorkerRequests(
            () => shared,
            () => true
        );
        const pendingAppUi = [];
        const pendingGraphics = [];
        expect(await requests.request(pendingAppUi, BufferType.APP_UI, 20)).toBeUndefined();
        expect(Atomics.load(shared, DataType.BUF)).toBe(-1);
        expect(pendingAppUi).toHaveLength(0);

        const stop = answerWhenPosted(pendingGraphics, BufferType.R2D2, { textures: 1 });
        expect(await requests.request(pendingGraphics, BufferType.R2D2, 1000)).toEqual({ textures: 1 });
        stop();
    });

    it("does not post a request the app can't answer", async () => {
        const requests = new WorkerRequests(
            () => shared,
            (type) => type !== BufferType.APP_UI
        );
        const started = Date.now();
        expect(await requests.request([], BufferType.APP_UI, 2000)).toBeUndefined();
        expect(Date.now() - started).toBeLessThan(500);
        expect(Atomics.load(shared, DataType.BUF)).toBe(-1);
    });

    it("shares one answer between identical requests while one is queued", async () => {
        const requests = new WorkerRequests(
            () => shared,
            () => true
        );
        const pending = [];
        const first = requests.request(pending, BufferType.APP_UI, 1000);
        const second = requests.request(pending, BufferType.APP_UI, 1000);
        const stop = answerWhenPosted(pending, BufferType.APP_UI, "<Scene />");
        expect(await first).toBe("<Scene />");
        expect(await second).toBe("<Scene />");
        expect(pending).toHaveLength(0);
        stop();
    });

    it("waits for another message to be read instead of replacing it", async () => {
        expect(saveDataBuffer(shared, "tracks", BufferType.MEDIA_TRACKS)).toBe(true);
        const requests = new WorkerRequests(
            () => shared,
            () => true
        );
        const pending = [];
        const request = requests.request(pending, BufferType.OBJ_COUNTS, 1000);
        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(Atomics.load(shared, DataType.BUF)).toBe(BufferType.MEDIA_TRACKS);
        // The media tracks are read; now the request can post.
        Atomics.compareExchange(shared, DataType.BUF, BufferType.MEDIA_TRACKS, -1);
        const stop = answerWhenPosted(pending, BufferType.OBJ_COUNTS, []);
        expect(await request).toEqual([]);
        stop();
    });

    it("keeps working after a request throws", async () => {
        let fail = true;
        const requests = new WorkerRequests(
            () => {
                if (fail) {
                    throw new Error("no buffer");
                }
                return shared;
            },
            () => true
        );
        await expect(requests.request([], BufferType.APP_UI, 50)).rejects.toThrow("no buffer");
        fail = false;
        const pending = [];
        const stop = answerWhenPosted(pending, BufferType.R2D2, "ok");
        expect(await requests.request(pending, BufferType.R2D2, 1000)).toBe("ok");
        stop();
    });
});
