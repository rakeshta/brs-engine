const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { sgRoot, SGNodeFactory, serializeSgNodes } = scenegraph;
const { BrsDevice, BrsString, Float } = core;

function createNode(type, id) {
    const node = SGNodeFactory.createNode(type);
    if (id) {
        node.setValue("id", new BrsString(id), false);
    }
    return node;
}

/** A scene holding a plain Node and a list whose content tree hangs off its `content` field. */
function buildScene() {
    const scene = createNode("Scene");
    const list = createNode("LabelList", "menu");
    const content = createNode("ContentNode");
    for (const title of ["one", "two"]) {
        const item = createNode("ContentNode", "entry");
        item.setValue("title", new BrsString(title));
        content.appendChildToParent(item);
    }
    list.setValue("content", content);
    scene.appendChildToParent(list);
    scene.appendChildToParent(createNode("Node", "data"));
    sgRoot.setScene(scene);
    return { scene, content };
}

describe("ECP query/sgnodes serialization", () => {
    beforeAll(() => {
        // LabelList resolves its font from the common: volume.
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    // Runs first: the other cases leave a scene set.
    test("answers an empty list when no scene is shown", () => {
        expect(serializeSgNodes("all")).toEqual({ xml: "", count: 0 });
    });

    test("all: lists every node under the scene, a list's content nested under it", () => {
        buildScene();
        const { xml, count } = serializeSgNodes("all");
        const lines = xml.split("\n");
        expect(lines[0]).toMatch(/^<Scene children="2" /);
        expect(lines[1]).toMatch(/^\t<LabelList children="\d+" name="menu" /);
        expect(lines[2]).toMatch(/^\t\t<ContentNode children="2" /);
        // As on a device: each ContentNode's metadata comes first, as an uncounted child.
        expect(lines[3]).toBe("\t\t\t<ContentMetaData />");
        expect(lines[4]).toMatch(/^\t\t\t<ContentNode name="entry" [^/]*>$/);
        expect(lines[5]).toBe('\t\t\t\t<ContentMetaData title="one" />');
        expect(xml).toMatch(/\t<Node name="data" /);
        expect(count).toBe(lines.filter((line) => !/^\s*<(\/|ContentMetaData )/.test(line)).length);
    });

    test("roots: lists the scene alone, without children", () => {
        buildScene();
        const { xml, count } = serializeSgNodes("roots");
        expect(count).toBe(1);
        expect(xml).toMatch(/^<Scene [^>]*\/>$/);
    });

    test("nodes:<id>: lists every node with that id, flat", () => {
        buildScene();
        const { xml, count } = serializeSgNodes("nodes:entry");
        expect(count).toBe(2);
        expect(xml.split("\n").every((line) => /^<ContentNode name="entry" .*\/>$/.test(line))).toBe(true);
    });

    test("nodes: with an empty id lists nothing, not every node without an id", () => {
        buildScene();
        expect(serializeSgNodes("nodes:")).toEqual({ xml: "", count: 0 });
    });

    test("reports the node attributes app-ui reports", () => {
        const { scene } = buildScene();
        const label = createNode("Label", "caption");
        label.setValue("opacity", new Float(0.5));
        scene.appendChildToParent(label);
        const { xml } = serializeSgNodes("all");
        expect(xml).toMatch(/<Label [^>]*name="caption" [^>]*opacity="0.5" [^>]*text="" /);
        expect(xml).toMatch(/<LabelList [^>]*count="2" focusItem="-?\d+" /);
    });

    test("does not materialize a ContentNode's untouched metadata fields", () => {
        const { content } = buildScene();
        serializeSgNodes("all");
        const names = content.getElements().map((name) => name.getValue().toLowerCase());
        expect(names).not.toContain("color");
        expect(names).not.toContain("text");
    });
});
