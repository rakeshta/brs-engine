const fs = require("fs");
const path = require("path");
const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory } = scenegraph;
const { BrsDevice, Interpreter, BrsString } = core;

describe("roSGNode.doesExist", () => {
    beforeAll(() => {
        // RowList has font-typed defaults; mount the common: volume once.
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/scenegraph/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
    });

    const doesExist = (node, name) => {
        const interpreter = new Interpreter();
        const method = node.getMethod("doesexist");
        return interpreter.call(method, [new BrsString(name)], node.m, interpreter.location).toBoolean();
    };

    test("matches a field name in any case", () => {
        const rowList = SGNodeFactory.createNode("RowList");
        expect(doesExist(rowList, "rowItemFocused")).toBe(true);
        expect(doesExist(rowList, "ROWITEMFOCUSED")).toBe(true);
        expect(doesExist(rowList, "numRows")).toBe(true);
        expect(doesExist(rowList, "translation")).toBe(true);
        expect(doesExist(rowList, "noSuchField")).toBe(false);
    });
});
