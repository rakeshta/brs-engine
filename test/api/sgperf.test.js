// The `sgperf` debug command: every thread counts its node calls into the shared array and the API
// reads them back from the page side, so a report needs no round trip to a busy worker.
import { runSgPerf } from "../../src/api/sgperf.ts";

const scenegraph = require("../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../packages/node/bin/brs.node.js");

const { createNode } = scenegraph;
const { BrsDevice, BrsString, NodeCall, SharedArraySize, SgPerfSlots } = core;

describe("sgperf", () => {
    let sharedArray;
    let previousArray;
    let previousThread;

    beforeEach(() => {
        previousArray = BrsDevice.sharedArray;
        previousThread = BrsDevice.threadId;
        sharedArray = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT * SharedArraySize));
        BrsDevice.setSharedArray(sharedArray);
        BrsDevice.threadId = 0;
    });

    afterEach(() => {
        BrsDevice.threadId = previousThread;
        if (previousArray) {
            BrsDevice.setSharedArray(previousArray);
        }
    });

    test("counts node creation and operations only while started", () => {
        createNode("Group");
        expect(runSgPerf(sharedArray, "report")).toBe(
            "sgperf: no node calls counted (counting is off, use sgperf start)\r\n"
        );

        runSgPerf(sharedArray, "start");
        const node = createNode("Group");
        node.set(new BrsString("visible"), core.BrsBoolean.False);
        node.get(new BrsString("visible"));
        expect(runSgPerf(sharedArray, "report")).toBe(
            "thread node calls: create     1 + op      2  @   0.0% rendezvous  [render]\r\n"
        );

        runSgPerf(sharedArray, "stop");
        node.get(new BrsString("visible"));
        expect(runSgPerf(sharedArray, "report")).toContain("op      2 ");
    });

    test("reports each thread on its own line, with the share of operations that rendezvoused", () => {
        runSgPerf(sharedArray, "start");
        BrsDevice.countNodeCall(NodeCall.Operation);
        BrsDevice.threadId = 3;
        for (let i = 0; i < 4; i++) {
            BrsDevice.countNodeCall(NodeCall.Operation);
        }
        BrsDevice.countNodeCall(NodeCall.Rendezvous);
        expect(runSgPerf(sharedArray, "report").split("\r\n")).toEqual([
            "thread node calls: create     0 + op      1  @   0.0% rendezvous  [render]",
            "thread node calls: create     0 + op      4  @  25.0% rendezvous  [task 3]",
            "",
        ]);
    });

    test("clear drops every thread, which claims a slot again on its next call", () => {
        runSgPerf(sharedArray, "start");
        BrsDevice.countNodeCall(NodeCall.Operation);
        runSgPerf(sharedArray, "clear");
        expect(runSgPerf(sharedArray, "report")).toBe("sgperf: no node calls counted\r\n");
        BrsDevice.countNodeCall(NodeCall.Create);
        expect(runSgPerf(sharedArray, "report")).toContain("create     1 + op      0");
    });

    test("threads past the last free slot are reported together", () => {
        runSgPerf(sharedArray, "start");
        for (let thread = 0; thread < SgPerfSlots + 2; thread++) {
            BrsDevice.threadId = thread;
            BrsDevice.countNodeCall(NodeCall.Operation);
        }
        const lines = runSgPerf(sharedArray, "report").trimEnd().split("\r\n");
        expect(lines).toHaveLength(SgPerfSlots);
        expect(lines.at(-2)).toContain(`[task ${SgPerfSlots - 2}]`);
        expect(lines.at(-1)).toBe("thread node calls: create     0 + op      3  @   0.0% rendezvous  [other threads]");
    });

    test("an unknown subcommand prints the usage", () => {
        expect(runSgPerf(sharedArray, "bogus")).toBe("usage: sgperf start|clear|report|stop\r\n");
    });
});
