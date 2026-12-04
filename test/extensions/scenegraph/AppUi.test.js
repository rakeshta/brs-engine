const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { sgRoot, SGNodeFactory, serializeAppUi, getBrsValueFromFieldType, ComponentDefinition } = scenegraph;
const { BrsBoolean, BrsDevice, BrsString, Float, Int32, Interpreter, RoArray } = core;

function createNode(type, id) {
    const node = SGNodeFactory.createNode(type);
    if (id) {
        node.setValue("id", new BrsString(id), false);
    }
    return node;
}

/** Element lines of the serialized scene, with the indentation that encodes nesting kept. */
function elementLines() {
    return serializeAppUi().split("\n");
}

describe("ECP query/app-ui scene serialization", () => {
    beforeAll(() => {
        // Label resolves its font from the common: volume.
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    afterEach(() => {
        sgRoot.setFocused();
    });

    test("lists renderable nodes by subtype, reporting a plain Group as RenderableNode", () => {
        const scene = createNode("Scene");
        const group = createNode("Group", "content");
        const label = createNode("Label", "title");
        label.setValue("text", new BrsString('Say "hi" & <wave>'), false);
        group.appendChildToParent(label);
        scene.appendChildToParent(group);
        // A non-renderable child (a plain Node, as a Task or data holder would be) is left out.
        scene.appendChildToParent(createNode("Node", "data"));
        sgRoot.setScene(scene);

        const lines = elementLines();
        expect(lines[0]).toMatch(/^<Scene children="1" /);
        // As in the device captures, the scene has no index.
        expect(lines[0]).not.toContain("index=");
        expect(lines[1]).toMatch(/^\t<RenderableNode children="1" name="content" /);
        expect(lines[2]).toMatch(/^\t\t<Label name="title" /);
        expect(lines[2]).toContain('text="Say &quot;hi&quot; &amp; &lt;wave&gt;"');
        expect(lines.join("\n")).not.toContain('name="data"');
    });

    test("keeps multi-line text on one line and drops characters XML does not allow", () => {
        const scene = createNode("Scene");
        const label = createNode("Label", "body");
        label.setValue("text", new BrsString("Line one\nLine two\tend\r\u0001\uD83D!"), false);
        scene.appendChildToParent(label);
        sgRoot.setScene(scene);

        const lines = elementLines();
        expect(lines).toHaveLength(3);
        expect(lines[1]).toContain('text="Line one&#10;Line two&#9;end&#13;!"');
    });

    test("marks the focus chain and reports visibility, opacity and translation", () => {
        const scene = createNode("Scene");
        const group = createNode("Group", "menu");
        const button = createNode("Rectangle", "button");
        button.setValue("focusable", BrsBoolean.True, false);
        group.setValue("visible", BrsBoolean.False, false);
        group.setValue("opacity", new Float(0.5), false);
        group.setValue("translation", new RoArray([new Float(48), new Float(108)]), false);
        group.appendChildToParent(button);
        scene.appendChildToParent(group);
        sgRoot.setScene(scene);
        button.setNodeFocus(true);

        const [sceneLine, groupLine, buttonLine] = elementLines();
        expect(sceneLine).toContain('focused="true"');
        expect(groupLine).toContain('focused="true"');
        expect(groupLine).toContain('visible="false"');
        expect(groupLine).toContain('opacity="0.5"');
        expect(groupLine).toContain('translation="{48, 108}"');
        expect(buttonLine).toContain('focused="true" focusable="true"');
    });

    test("reports a Poster's loadStatus as the device's code, after its uri", () => {
        // appui-poster-status-probe: loading 1, failed 2, ready 3, and no attribute while "none".
        const scene = createNode("Scene");
        for (const status of ["none", "loading", "failed", "ready"]) {
            const poster = createNode("Poster", status);
            poster.setValue("width", new Float(10), false);
            poster.setValue("height", new Float(10), false);
            poster.setValue("loadStatus", new BrsString(status), false);
            scene.appendChildToParent(poster);
        }
        sgRoot.setScene(scene);

        const posters = elementLines().filter((line) => line.includes("<Poster"));
        expect(posters.map((line) => line.match(/loadStatus="(\d)"/)?.[1])).toEqual([undefined, "1", "2", "3"]);
    });

    test("reports a built-in text field, not one a component added itself", () => {
        // appui-poster-status-probe: a Poster-based component's own "text" field is not reported.
        const scene = createNode("Scene");
        const poster = createNode("Poster", "like");
        poster.addNodeField("text", "string", false);
        poster.setValue("text", new BrsString("like"), false);
        const label = createNode("Label", "title");
        label.setValue("text", new BrsString("Follow"), false);
        scene.appendChildToParent(poster);
        scene.appendChildToParent(label);
        sgRoot.setScene(scene);

        const lines = elementLines();
        expect(lines.find((line) => line.includes('name="like"'))).not.toContain("text=");
        expect(lines.find((line) => line.includes('name="title"'))).toContain('text="Follow"');
    });

    test("numbers siblings per subtype, as a device does", () => {
        const scene = createNode("Scene");
        for (const type of ["Poster", "Rectangle", "Poster"]) {
            scene.appendChildToParent(createNode(type));
        }
        sgRoot.setScene(scene);

        const [, first, rectangle, second] = elementLines();
        expect(first).toMatch(/^\t<Poster .*index="0"/);
        expect(rectangle).toMatch(/^\t<Rectangle .*index="0"/);
        expect(second).toMatch(/^\t<Poster .*index="1"/);
    });

    describe("RowList", () => {
        beforeEach(() => {
            const def = new ComponentDefinition("pkg:/components/ProbeItem.xml");
            def.name = "ProbeItem";
            def.xmlNode = { attr: { name: "ProbeItem", extends: "Rectangle" } };
            sgRoot.setNodeDefMap(new Map([["probeitem", def]]));
        });

        afterEach(() => {
            sgRoot.setNodeDefMap(new Map());
        });

        /** A content tree of `rows` rows holding `cols` items each. */
        function rowContent(rows, cols) {
            const root = createNode("ContentNode");
            for (let r = 0; r < rows; r++) {
                const row = createNode("ContentNode");
                for (let c = 0; c < cols; c++) {
                    row.appendChildToParent(createNode("ContentNode"));
                }
                root.appendChildToParent(row);
            }
            return root;
        }

        /** A focused two-row RowList of 300x160 items drawn at (96, 300) on an FHD scene. */
        function renderRowList(content) {
            const scene = createNode("Scene");
            scene.setResolution("FHD");
            const list = createNode("RowList", "rows");
            list.setValue("itemComponentName", new BrsString("ProbeItem"));
            list.setValue("numRows", new Int32(2));
            list.setValue("itemSize", getBrsValueFromFieldType("vector2d", "[1728,200]"));
            list.setValue("rowItemSize", getBrsValueFromFieldType("vector2darray", "[[300,160]]"));
            list.setValue("rowItemSpacing", getBrsValueFromFieldType("vector2darray", "[[24,0]]"));
            list.setValue("content", content);
            scene.appendChildToParent(list);
            sgRoot.setScene(scene);
            list.setNodeFocus(true);
            const draw2D = new Proxy({}, { get: () => () => 0 });
            list.renderNode(new Interpreter(), [96, 300], 0, 1, draw2D);
            return list;
        }

        test("places rows within the list and items within their row, as a device does", () => {
            renderRowList(rowContent(2, 3));

            const lines = elementLines();
            expect(lines.find((line) => line.includes("<RowList "))).toContain('count="2" focusItem="0"');
            const rows = lines.filter((line) => line.includes("<RowListItem"));
            expect(rows[0]).toMatch(/name="Row" focusable="true" .*focused="true"/);
            expect(rows[0]).toContain('bounds="{0, 0, 1728, 200}"');
            expect(rows[1]).toContain('bounds="{0, 200, 1728, 200}"');
            expect(lines.find((line) => line.includes("<MarkupGrid"))).toContain('focusItem="0"');
            const items = lines.filter((line) => line.includes("<ProbeItem"));
            expect(items[0]).toMatch(/focusable="true" .*bounds="\{0, 0, 300, 160\}"/);
            expect(items[1]).toContain('bounds="{324, 0, 300, 160}"');
            expect(items[2]).toContain('bounds="{648, 0, 300, 160}"');
        });

        test("marks each row's current item, and keeps the current row marked after focus leaves", () => {
            const list = renderRowList(rowContent(2, 3));
            sgRoot.scene.setNodeFocus(true);

            const lines = elementLines();
            const rows = lines.filter((line) => line.includes("<RowListItem"));
            expect(rows[0]).toContain('focused="true"');
            expect(rows[1]).not.toContain('focused="true"');
            const items = lines.filter((line) => line.includes("<ProbeItem"));
            expect(items.map((line) => line.includes('focused="true"'))).toEqual([
                true,
                false,
                false,
                true,
                false,
                false,
            ]);
            expect(list.isChildrenFocused()).toBe(false);
        });

        test("leaves out the components of items the content no longer has", () => {
            const list = renderRowList(rowContent(2, 3));
            list.setValue("content", rowContent(1, 2));

            const lines = elementLines();
            expect(lines.filter((line) => line.includes("<RowListItem"))).toHaveLength(1);
            expect(lines.filter((line) => line.includes("<ProbeItem"))).toHaveLength(2);

            list.setValue("content", rowContent(1, 0));
            expect(elementLines().join("\n")).not.toContain("<ProbeItem");
        });
    });

    describe("MarkupList", () => {
        beforeEach(() => {
            const def = new ComponentDefinition("pkg:/components/ProbeItem.xml");
            def.name = "ProbeItem";
            def.xmlNode = { attr: { name: "ProbeItem", extends: "Rectangle" } };
            sgRoot.setNodeDefMap(new Map([["probeitem", def]]));
        });

        afterEach(() => {
            sgRoot.setNodeDefMap(new Map());
        });

        test("marks the item at the list's focus, at its content index, whether or not the list has focus", () => {
            const scene = createNode("Scene");
            scene.setResolution("FHD");
            const list = createNode("MarkupList", "rows");
            list.setValue("itemComponentName", new BrsString("ProbeItem"));
            list.setValue("itemSize", getBrsValueFromFieldType("vector2d", "[592,80]"));
            list.setValue("numRows", new Int32(5));
            const content = createNode("ContentNode");
            for (let i = 0; i < 5; i++) {
                content.appendChildToParent(createNode("ContentNode"));
            }
            list.setValue("content", content);
            list.setValue("jumpToItem", new Int32(3));
            scene.appendChildToParent(list);
            sgRoot.setScene(scene);
            list.setNodeFocus(true);
            const draw2D = new Proxy({}, { get: () => () => 0 });
            list.renderNode(new Interpreter(), [0, 0], 0, 1, draw2D);

            expect(elementLines().find((line) => line.includes("<MarkupList"))).toContain('count="5" focusItem="3"');
            const focusedItems = () =>
                elementLines()
                    .filter((line) => line.includes("<ProbeItem"))
                    .map((line) => [line.match(/index="(\d+)"/)[1], line.includes('focused="true"')]);
            expect(focusedItems()).toEqual([
                ["0", false],
                ["1", false],
                ["2", false],
                ["3", true],
                ["4", false],
            ]);
            sgRoot.scene.setNodeFocus(true);
            expect(focusedItems().filter(([, focused]) => focused)).toEqual([["3", true]]);
        });
    });
});
