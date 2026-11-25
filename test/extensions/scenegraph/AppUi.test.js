const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { sgRoot, SGNodeFactory, serializeAppUi } = scenegraph;
const { BrsBoolean, BrsDevice, BrsString, Float, RoArray } = core;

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
        expect(lines[1]).toMatch(/^\t<RenderableNode children="1" name="content" /);
        expect(lines[2]).toMatch(/^\t\t<Label name="title" /);
        expect(lines[2]).toContain('text="Say &quot;hi&quot; &amp; &lt;wave&gt;"');
        expect(lines.join("\n")).not.toContain('name="data"');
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
});
