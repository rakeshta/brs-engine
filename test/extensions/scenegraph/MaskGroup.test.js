const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory } = scenegraph;
const { BrsDevice, BrsString, Float, Int32, IfDraw2D, Interpreter, RoArray, RoAssociativeArray, RoBitmap } = core;

const fakeInterpreter = { environment: {}, inSubEnv: () => {} };

function bitmap(width, height) {
    return new RoBitmap(
        new RoAssociativeArray([
            { name: new BrsString("width"), value: new Int32(width) },
            { name: new BrsString("height"), value: new Int32(height) },
            { name: new BrsString("alphaEnable"), value: core.BrsBoolean.True },
        ])
    );
}

function maskedSquare(x, y, size, color) {
    const square = SGNodeFactory.createNode("Rectangle");
    square.setValue("width", new Float(size));
    square.setValue("height", new Float(size));
    square.setValue("color", new BrsString(color));
    const masked = SGNodeFactory.createNode("MaskGroup");
    masked.setValue("translation", new RoArray([new Float(x), new Float(y)]));
    masked.setValue("maskUri", new BrsString("tmp:/opaque.png"));
    masked.appendChildToParent(square);
    return masked;
}

function render(node) {
    const target = bitmap(1280, 720);
    node.renderNode(fakeInterpreter, [0, 0], 0, 1, new IfDraw2D(target));
    return (x, y) => Array.from(target.getContext().getImageData(x, y, 1, 1).data);
}

describe("MaskGroup rendering", () => {
    beforeAll(() => {
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
        // A fully opaque mask, so the masked result is the content itself.
        const mask = bitmap(8, 8);
        mask.getContext().fillStyle = "#ffffff";
        mask.getContext().fillRect(0, 0, 8, 8);
        const png = new Interpreter().call(
            mask.getMethod("getpng"),
            [new Int32(0), new Int32(0), new Int32(8), new Int32(8)],
            mask,
            undefined
        );
        BrsDevice.fileSystem.writeFileSync("tmp:/opaque.png", Buffer.from(png.getByteArray()));
    });

    test("draws its children where they are and nothing elsewhere", () => {
        const pixel = render(maskedSquare(100, 100, 64, "0xFF0000FF"));
        expect(pixel(132, 132)).toEqual([255, 0, 0, 255]);
        expect(pixel(300, 300)).toEqual([0, 0, 0, 0]);
    });

    test("does not show what an earlier MaskGroup drew", () => {
        render(maskedSquare(100, 100, 64, "0xFF0000FF"));
        // Inside the red square drawn before, and just past this smaller one.
        const pixel = render(maskedSquare(100, 100, 32, "0x00FF00FF"));
        expect(pixel(116, 116)).toEqual([0, 255, 0, 255]);
        expect(pixel(133, 133)).toEqual([0, 0, 0, 0]);
    });

    test("renders a MaskGroup nested in another", () => {
        const outer = maskedSquare(100, 100, 64, "0xFF0000FF");
        outer.appendChildToParent(maskedSquare(10, 10, 20, "0x0000FFFF"));
        const pixel = render(outer);
        expect(pixel(150, 150)).toEqual([255, 0, 0, 255]);
        expect(pixel(120, 120)).toEqual([0, 0, 255, 255]);
    });

    /** A square whose draw also paints past its reported bounds, as a list's rows and focus ring do. */
    function overdrawingSquare() {
        const masked = maskedSquare(100, 100, 64, "0xFF0000FF");
        const square = masked.getNodeChildren()[0];
        const renderNode = square.renderNode.bind(square);
        square.renderNode = (interpreter, origin, angle, opacity, draw2D) => {
            renderNode(interpreter, origin, angle, opacity, draw2D);
            draw2D?.doDrawRotatedRect({ x: 500, y: 100, width: 20, height: 20 }, 0x00ff00ff, 0);
        };
        return masked;
    }

    test("composites only the children's bounds when nothing draws past them", () => {
        const pixel = render(overdrawingSquare());
        expect(pixel(132, 132)).toEqual([255, 0, 0, 255]);
        expect(pixel(510, 110)).toEqual([0, 0, 0, 0]);
    });

    test("keeps what a list inside it draws past its reported bounds", () => {
        const masked = overdrawingSquare();
        masked.appendChildToParent(SGNodeFactory.createNode("LabelList"));
        const pixel = render(masked);
        expect(pixel(132, 132)).toEqual([255, 0, 0, 255]);
        expect(pixel(510, 110)).toEqual([0, 255, 0, 255]);
    });
});
