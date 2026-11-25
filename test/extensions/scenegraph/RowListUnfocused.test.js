const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot, sgClock } = scenegraph;
const { BrsDevice, BrsString, Int32, Float, RoArray, RoMessagePort } = core;

/**
 * A RowList's item focus fields while the list does not have the focus, pinned to a device trace
 * (Roku Express 4K+, OS 16.0, test/simulator/probes/rowlist-unfocused-probe/device-trace-os16.0.txt).
 *
 * Every item reports rowHasFocus=false until the list itself is focused, and again as soon as it loses
 * the focus, rows that are not drawn included. focusPercent and rowFocusPercent keep their values, so an
 * item that gates its focus ring on rowHasFocus shows none while the list is unfocused.
 */
describe("RowList while unfocused", () => {
    const fakeInterpreter = { environment: {}, inSubEnv: () => {} };
    let now;
    let log;

    beforeAll(() => {
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    beforeEach(() => {
        now = 400_000;
        sgClock.setSource({ now: () => now, perfNow: () => now });
        sgRoot.uiTransitionsEnabled = true;
        log = [];
    });

    afterEach(() => {
        sgClock.setSource();
        sgRoot.uiTransitionsEnabled = false;
        sgRoot.setFocused();
        sgRoot.processFocusChange();
    });

    function advance(ms, step = 16) {
        const end = now + ms;
        while (now < end) {
            now = Math.min(end, now + step);
            sgRoot.processTransitions();
        }
    }

    const itemFields = [
        ["focusPercent", "float"],
        ["rowFocusPercent", "float"],
        ["rowHasFocus", "boolean"],
        ["rowListHasFocus", "boolean"],
        ["itemHasFocus", "boolean"],
    ];

    /** 3 rows of 4 items, with stand-in item components (a unit test cannot build XML ones). */
    function makeList() {
        const list = SGNodeFactory.createNode("RowList");
        list.setValue("itemSize", new RoArray([new Float(1120), new Float(120)]));
        list.setValue("numRows", new Int32(2));
        const root = SGNodeFactory.createNode("ContentNode");
        for (let r = 0; r < 3; r++) {
            const row = SGNodeFactory.createNode("ContentNode");
            for (let c = 0; c < 4; c++) {
                row.appendChildToParent(SGNodeFactory.createNode("ContentNode"));
            }
            root.appendChildToParent(row);
        }
        list.setValue("content", root);
        const items = [];
        for (let r = 0; r < 3; r++) {
            list.rowItemComps[r] = [];
            items[r] = [];
            for (let c = 0; c < 4; c++) {
                const item = SGNodeFactory.createNode("Group");
                for (const [name, type] of itemFields) {
                    item.addNodeField(name, type, false);
                }
                list.rowItemComps[r][c] = item;
                items[r][c] = item;
            }
        }
        items[0][0].setValue("focusPercent", new Float(1));
        items[0][0].setValue("rowFocusPercent", new Float(1));
        return { list, items };
    }

    function observe(item, label) {
        const port = new RoMessagePort();
        port.pushMessage = (event) => {
            log.push(`${label}.${event.fieldName.getValue()}=${event.fieldValue.getValue()}`);
        };
        for (const [name] of itemFields) {
            item.addObserver(fakeInterpreter, "unscoped", new BrsString(name), port);
        }
    }

    const values = (items, field) => items.map((row) => row.map((item) => item.getValueJS(field)));

    function focus(node) {
        node.setNodeFocus(true);
        sgRoot.processFocusChange();
    }

    test("no item has rowHasFocus before the list is focused", () => {
        const { items } = makeList();
        focus(SGNodeFactory.createNode("Group"));
        expect(values(items, "rowHasFocus").flat()).not.toContain(true);
        expect(items[0][0].getValueJS("focusPercent")).toBe(1);
    });

    test("gaining the focus flags the focused row, in the device order", () => {
        const { list, items } = makeList();
        focus(SGNodeFactory.createNode("Group"));
        observe(items[0][0], "r0c0");
        observe(items[0][1], "r0c1");
        observe(items[1][0], "r1c0");
        focus(list);
        expect(log).toEqual([
            "r0c0.rowHasFocus=true",
            "r0c1.rowHasFocus=true",
            "r0c0.rowListHasFocus=true",
            "r0c1.rowListHasFocus=true",
            "r1c0.rowListHasFocus=true",
            "r0c0.itemHasFocus=true",
        ]);
        expect(values(items, "rowHasFocus")).toEqual([
            [true, true, true, true],
            [false, false, false, false],
            [false, false, false, false],
        ]);
    });

    test("losing the focus clears every row and keeps the percents", () => {
        const { list, items } = makeList();
        focus(list);
        list.handleKey("down", true);
        list.handleKey("down", false);
        advance(400);
        expect(values(items, "rowHasFocus")[1]).toEqual([true, true, true, true]);
        expect(items[1][0].getValueJS("itemHasFocus")).toBe(true);

        focus(SGNodeFactory.createNode("Group"));
        expect(values(items, "rowHasFocus").flat()).not.toContain(true);
        expect(values(items, "rowListHasFocus").flat()).not.toContain(true);
        expect(values(items, "itemHasFocus").flat()).not.toContain(true);
        expect(items[1][0].getValueJS("focusPercent")).toBe(1);
        expect(items[1][0].getValueJS("rowFocusPercent")).toBe(1);

        focus(list);
        expect(values(items, "rowHasFocus")[1]).toEqual([true, true, true, true]);
        expect(items[1][0].getValueJS("itemHasFocus")).toBe(true);
    });

    test("a focus that passes through the list without settling there is not reported", () => {
        const { list, items } = makeList();
        const button = SGNodeFactory.createNode("Group");
        focus(button);
        observe(items[0][0], "r0c0");
        list.setNodeFocus(true);
        button.setNodeFocus(true);
        sgRoot.processFocusChange();
        expect(log).toEqual([]);
    });
});
