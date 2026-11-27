const core = require("../../../packages/node/bin/brs.node.js");

const { BrsDevice, DataType, DataBufferIndex, BufferType } = core;

describe("ECP debug data requests", () => {
    let sharedArray;
    let previousArray;
    let previousThread;
    let previousPost;

    beforeEach(() => {
        previousArray = BrsDevice.sharedArray;
        previousThread = BrsDevice.threadId;
        previousPost = global.postMessage;
        sharedArray = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT * (DataBufferIndex + 16)));
        sharedArray.fill(-1);
        BrsDevice.setSharedArray(sharedArray);
        global.postMessage = vi.fn();
    });

    afterEach(() => {
        global.postMessage = previousPost;
        BrsDevice.threadId = previousThread;
        if (previousArray) {
            BrsDevice.setSharedArray(previousArray);
        }
    });

    test("a Task thread leaves an r2d2-bitmaps request for the render thread", () => {
        Atomics.store(sharedArray, DataType.BUF, BufferType.R2D2);

        BrsDevice.threadId = 1;
        BrsDevice.checkBreakCommand(false);
        expect(global.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ graphics: expect.anything() }));
        expect(Atomics.load(sharedArray, DataType.BUF)).toBe(BufferType.R2D2);

        BrsDevice.threadId = 0;
        BrsDevice.checkBreakCommand(false);
        expect(global.postMessage).toHaveBeenCalledWith(expect.objectContaining({ graphics: expect.anything() }));
        expect(Atomics.load(sharedArray, DataType.BUF)).toBe(-1);
    });
});
