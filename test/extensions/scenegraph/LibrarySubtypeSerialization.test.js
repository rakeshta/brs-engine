const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { Node, fromSGNode, toSGNode, getSerializedNodeInfo } = scenegraph;
const { BrsString } = core;

describe("a component library node crossing threads", () => {
    test("keeps its namespaced subtype and fields", () => {
        const node = new Node([], "MyLib:Widget");
        node.setValue("id", new BrsString("widget"));
        const serialized = fromSGNode(node);
        const info = getSerializedNodeInfo(serialized);
        expect(info).toEqual({ type: node.nodeType, subtype: "MyLib:Widget" });
        const copy = toSGNode(serialized, info.type, info.subtype);
        expect(copy.nodeSubtype).toBe("MyLib:Widget");
        expect(copy.getValueJS("id")).toBe("widget");
    });
});
