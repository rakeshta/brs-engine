const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot, getBrsValueFromFieldType, ComponentDefinition } = scenegraph;
const { BrsDevice, BrsString, Int32, Interpreter } = core;

/**
 * A row is cut at the right edge of the screen: an item that starts exactly on the edge is wholly
 * off-screen and is not drawn. Drawing it is visible whenever its component paints left of its own
 * origin (a hero card whose poster bleeds into the gap between cards), which showed the next card's
 * image over the right edge of the current one.
 */
describe("RowList right-edge cull", () => {
    let interpreter;

    beforeAll(() => {
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    beforeEach(() => {
        interpreter = new Interpreter();
        const def = new ComponentDefinition("pkg:/components/EdgeItem.xml");
        def.name = "EdgeItem";
        def.xmlNode = { attr: { name: "EdgeItem", extends: "Rectangle" } };
        sgRoot.setNodeDefMap(new Map([["edgeitem", def]]));
    });

    afterEach(() => {
        sgRoot.setFocused();
        sgRoot.setNodeDefMap(new Map());
    });

    /** Renders one row of `count` items, each `itemWidth` wide with `gap` between, on a 1920 wide screen. */
    function renderRow(count, itemWidth, gap) {
        const previousScene = sgRoot.scene;
        const scene = SGNodeFactory.createNode("Scene");
        sgRoot.setScene(scene);
        scene.setResolution("FHD");
        try {
            const grid = SGNodeFactory.createNode("RowList");
            grid.setValue("itemComponentName", new BrsString("EdgeItem"));
            grid.setValue("numRows", new Int32(1));
            grid.setValue("itemSize", getBrsValueFromFieldType("vector2d", "[1920,200]"));
            grid.setValue("rowItemSize", getBrsValueFromFieldType("vector2darray", `[[${itemWidth},200]]`));
            grid.setValue("rowItemSpacing", getBrsValueFromFieldType("vector2darray", `[[${gap},0]]`));
            const root = SGNodeFactory.createNode("ContentNode");
            const row = SGNodeFactory.createNode("ContentNode");
            for (let c = 0; c < count; c++) {
                row.appendChildToParent(SGNodeFactory.createNode("ContentNode"));
            }
            root.appendChildToParent(row);
            grid.setValue("content", root);
            grid.setNodeFocus(true);
            const draw2D = new Proxy({}, { get: () => () => 0 });
            grid.renderNode(interpreter, [0, 0], 0, 1, draw2D); // creates the item components
            const spies = grid.rowItemComps[0].map((comp) => vi.spyOn(comp, "renderNode"));
            grid.renderNode(interpreter, [0, 0], 0, 1, draw2D);
            // An item the row never reached has no component at all.
            return Array.from({ length: count }, (_, c) => (spies[c]?.mock.calls.length ?? 0) > 0);
        } finally {
            sgRoot.setScene(previousScene ?? SGNodeFactory.createNode("Scene"));
        }
    }

    test("an item starting exactly on the right edge is not drawn", () => {
        // 960 wide, no gap: items start at 0, 960 and 1920 (the screen edge).
        expect(renderRow(3, 960, 0)).toEqual([true, true, false]);
    });

    test("the gap before an item that starts on the edge does not get it drawn either", () => {
        // 912 wide with a 48 gap: items start at 0, 960 and 1920.
        expect(renderRow(3, 912, 48)).toEqual([true, true, false]);
    });

    test("an item that starts before the edge is still drawn, clipped", () => {
        // 900 wide, no gap: items start at 0, 900 and 1800 (120 px visible).
        expect(renderRow(4, 900, 0)).toEqual([true, true, true, false]);
    });
});
