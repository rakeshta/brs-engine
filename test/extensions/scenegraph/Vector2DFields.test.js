const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory } = scenegraph;
const { RoArray, Int32, Float, ValueKind } = core.types;

const kinds = (node, name) => node.getValue(name).elements.map((element) => element.unbox().kind);

describe("SceneGraph vector2d fields", () => {
    test("store integer coordinates as Floats, as a device does", () => {
        const group = SGNodeFactory.createNode("Group");
        group.setValue("translation", new RoArray([new Int32(24), new Int32(10)]));
        group.setValue("scale", new RoArray([new Int32(2), new Float(1.5)]));

        expect(kinds(group, "translation")).toEqual([ValueKind.Float, ValueKind.Float]);
        expect(group.getValueJS("translation")).toEqual([24, 10]);
        expect(kinds(group, "scale")).toEqual([ValueKind.Float, ValueKind.Float]);
    });

    test("store a copy, so later changes to the assigned array do not reach the field", () => {
        const node = SGNodeFactory.createNode("Node");
        node.addNodeField("offset", "vector2d", false);
        const source = new RoArray([new Int32(1), new Int32(2)]);
        node.setValue("offset", source);
        source.elements[0] = new Int32(9);

        expect(node.getValueJS("offset")).toEqual([1, 2]);
        expect(kinds(node, "offset")).toEqual([ValueKind.Float, ValueKind.Float]);
    });
});
