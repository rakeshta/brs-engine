const brs = require("../../packages/node/bin/brs.node");
const { BrsDevice, SharedArraySize } = brs;
import { saveSegmentRecord } from "../../src/api/util.ts";

function segment(sequence) {
    return { kind: "streaming", url: `https://cdn.example/seg${sequence}.ts`, sequence };
}

describe("BrsDevice video segment records", () => {
    let sharedArray;

    beforeEach(() => {
        sharedArray = new Int32Array(new SharedArrayBuffer(SharedArraySize * Int32Array.BYTES_PER_ELEMENT));
        sharedArray.fill(-1);
        BrsDevice.setSharedArray(sharedArray);
    });

    it("returns each record once, oldest first, keeping the ring's last records", () => {
        for (let i = 0; i < 10; i++) {
            saveSegmentRecord(sharedArray, segment(i));
        }
        const sequences = BrsDevice.readSegmentRecords().map((record) => JSON.parse(record).sequence);
        expect(sequences).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
        expect(BrsDevice.readSegmentRecords()).toEqual([]);
    });

    it("drops the records of a previous video or content", () => {
        saveSegmentRecord(sharedArray, segment(1));
        saveSegmentRecord(sharedArray, segment(2));
        BrsDevice.skipSegmentRecords();
        saveSegmentRecord(sharedArray, segment(3));
        const sequences = BrsDevice.readSegmentRecords().map((record) => JSON.parse(record).sequence);
        expect(sequences).toEqual([3]);
    });
});
