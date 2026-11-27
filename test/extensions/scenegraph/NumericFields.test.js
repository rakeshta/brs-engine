const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory } = scenegraph;
const { BrsDevice } = core;
const { RoArray, RoAssociativeArray, BrsString, Int32, Float, Double, ValueKind } = core.types;

const aa = (members) =>
    new RoAssociativeArray(Object.entries(members).map(([name, value]) => ({ name: new BrsString(name), value })));
const kinds = (array) => array.elements.map((element) => (element.unbox ? element.unbox() : element).kind);

describe("SceneGraph numeric field conversions", () => {
    beforeAll(() => {
        // MultiStyleLabel styles create Font nodes, which need the common: fonts.
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    test("rect2d stores whole numbers as Floats", () => {
        const group = SGNodeFactory.createNode("Group");
        group.setValue("clippingRect", new RoArray([new Int32(0), new Int32(0), new Int32(1920), new Int32(1080)]));

        const rect = group.getValue("clippingRect");
        expect(rect.getValues().map((value) => value.kind)).toEqual(Array(4).fill(ValueKind.Float));
        expect(group.getValueJS("clippingRect")).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
    });

    test("boundingRect() returns whole numbers as Floats", () => {
        const rect = SGNodeFactory.createNode("Rectangle");
        rect.setValue("width", new Int32(300));
        rect.setValue("height", new Int32(100));

        const bounds = rect.getMethod("boundingRect").call(new core.Interpreter());
        expect(bounds.getValues().map((value) => value.kind)).toEqual(Array(4).fill(ValueKind.Float));
        expect(bounds.get(new BrsString("width"))).toEqual(new Float(300));
    });

    test("number arrays store each element as the field's element type", () => {
        const node = SGNodeFactory.createNode("Node");
        node.addNodeField("offsets", "floatarray", false);
        node.addNodeField("counts", "intarray", false);
        node.addNodeField("times", "timearray", false);
        node.setValue("offsets", new RoArray([new Int32(48), new Float(1.5)]));
        node.setValue("counts", new RoArray([new Float(2), new Int32(3)]));
        node.setValue("times", new RoArray([new Int32(5)]));

        expect(kinds(node.getValue("offsets"))).toEqual([ValueKind.Float, ValueKind.Float]);
        expect(node.getValueJS("offsets")).toEqual([48, 1.5]);
        expect(kinds(node.getValue("counts"))).toEqual([ValueKind.Int32, ValueKind.Int32]);
        expect(kinds(node.getValue("times"))).toEqual([ValueKind.Double]);
        expect(node.getValue("times").elements[0].unbox()).toEqual(new Double(5));
    });

    test("MultiStyleLabel stores a style's hex color string as an integer", () => {
        const label = SGNodeFactory.createNode("MultiStyleLabel");
        const style = aa({ fontSize: new Int32(24), color: new BrsString("#ff0000ff") });
        const named = aa({ color: new BrsString("red") });
        label.setValue("drawingStyles", aa({ default: style, named }));

        const styles = label.getValue("drawingStyles");
        expect(styles.get(new BrsString("default")).get(new BrsString("color"))).toEqual(new Int32(0xff0000ff | 0));
        expect(styles.get(new BrsString("named")).get(new BrsString("color"))).toEqual(new BrsString("red"));
        expect(style.get(new BrsString("color"))).toEqual(new BrsString("#ff0000ff"));
    });
});
