const brs = require("../../packages/node/bin/brs.node");
const { BrsDevice, RoInput, SharedArraySize } = brs;
import { saveInputBuffer } from "../../src/api/util.ts";

describe("roInput input ring", () => {
    let sharedArray;

    beforeEach(() => {
        sharedArray = new Int32Array(new SharedArrayBuffer(SharedArraySize * Int32Array.BYTES_PER_ELEMENT));
        sharedArray.fill(-1);
        BrsDevice.setSharedArray(sharedArray);
    });

    function poll(input) {
        return input.getNewEvents().map((event) => event.input.get(new brs.BrsString("contentId")).value);
    }

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("delivers payloads sent back to back, to every roInput", () => {
        const read = vi.spyOn(BrsDevice, "readInputBuffer");
        const first = new RoInput();
        const second = new RoInput();
        saveInputBuffer(sharedArray, JSON.stringify({ contentId: "a" }));
        saveInputBuffer(sharedArray, JSON.stringify({ contentId: "b" }));
        expect(poll(first)).toEqual(["a", "b"]);
        expect(poll(second)).toEqual(["a", "b"]);
        expect(poll(first)).toEqual([]);
        expect(read.mock.calls.map(([sequence]) => sequence)).toEqual([0, 1, 0, 1]);
    });

    it("keeps the ring's last payloads for a reader that fell behind", () => {
        const input = new RoInput();
        for (let i = 0; i < 10; i++) {
            saveInputBuffer(sharedArray, JSON.stringify({ contentId: `c${i}` }));
        }
        expect(poll(input)).toEqual(["c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]);
    });

    it("skips payloads sent before the roInput was created", () => {
        saveInputBuffer(sharedArray, JSON.stringify({ contentId: "old" }));
        const input = new RoInput();
        saveInputBuffer(sharedArray, JSON.stringify({ contentId: "new" }));
        expect(poll(input)).toEqual(["new"]);
    });
});
