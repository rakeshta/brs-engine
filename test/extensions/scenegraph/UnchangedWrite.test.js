const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot } = scenegraph;
const { BrsString, Float } = core;

/**
 * Grids and layouts rewrite their item components' fields on every pass. A write that leaves the
 * value as it was must not mark the scene dirty, or a static screen is repainted on every frame.
 */
describe("writing a field's current value", () => {
    afterEach(() => {
        sgRoot.clearDirty();
    });

    test("does not mark the scene dirty", () => {
        const rect = SGNodeFactory.createNode("Rectangle");
        rect.setValue("width", new Float(120));
        rect.setValue("color", new BrsString("0xFF0000FF"));
        sgRoot.clearDirty();

        rect.setValue("width", new Float(120));
        rect.setValueSilent("width", new Float(120));
        expect(sgRoot.isDirty).toBe(false);
    });

    test("a new value still marks the scene dirty", () => {
        const rect = SGNodeFactory.createNode("Rectangle");
        rect.setValue("width", new Float(120));
        sgRoot.clearDirty();

        rect.setValue("width", new Float(121));
        expect(sgRoot.isDirty).toBe(true);
    });

    test("reassigning a node that changed since still marks the scene dirty", () => {
        const holder = SGNodeFactory.createNode("Node");
        const content = SGNodeFactory.createNode("ContentNode");
        holder.addNodeField("content", "node", false);
        holder.setValue("content", content);
        content.setValue("title", new BrsString("first"));
        sgRoot.clearDirty();

        holder.setValue("content", content);
        expect(sgRoot.isDirty).toBe(true);
    });
});
