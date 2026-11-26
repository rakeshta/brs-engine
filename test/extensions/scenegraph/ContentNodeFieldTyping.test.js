const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { ContentNode } = scenegraph;
const { Interpreter, BrsDevice, BrsString, Int32, RoAssociativeArray, RoArray } = core;

/**
 * ContentNode field typing as observed on a Roku Streaming Stick Plus (OS 16.0.4) by
 * test/simulator/probes/agent-parity-probe.
 */
describe("ContentNode field typing matches the device", () => {
    let interpreter;
    let writes;
    let write;
    beforeEach(() => {
        interpreter = new Interpreter();
        interpreter.formatLocation = () => "pkg:/components/ProbeScene.xml(46)";
        writes = [];
        write = BrsDevice.stderr.write;
        BrsDevice.stderr.write = (text) => writes.push(text);
    });
    afterEach(() => {
        BrsDevice.stderr.write = write;
    });

    const aa = (obj) =>
        new RoAssociativeArray(Object.entries(obj).map(([name, value]) => ({ name: new BrsString(name), value })));
    const genre = () => aa({ id: new Int32(1), name: new BrsString("Games") });
    const call = (node, method, ...args) => node.getMethod(method).call(interpreter, ...args);
    const dotSet = (node, field, value) => node.set(new BrsString(field), value, false, "add");

    test("category is not a built-in field", () => {
        const node = new ContentNode();
        expect(node.hasNodeField("category")).toBe(false);
        expect(node.hasNodeField("categories")).toBe(true);
    });

    test("addFields gives an untouched metadata field the value's type", () => {
        const node = new ContentNode();
        call(node, "addFields", aa({ categories: new RoArray([genre()]) }));
        expect(node.getValueJS("categories")).toEqual([{ id: 1, name: "Games" }]);

        const other = new ContentNode();
        call(other, "addFields", aa({ categories: new BrsString("a") }));
        expect(other.getValueJS("categories")).toBe("a");
        expect(writes).toEqual([]);
    });

    test("addFields creates a new field with the value's type", () => {
        const node = new ContentNode();
        call(node, "addFields", aa({ category: genre() }));
        expect(node.getValueJS("category")).toEqual({ id: 1, name: "Games" });

        const other = new ContentNode();
        call(other, "addFields", aa({ category: new Int32(5) }));
        expect(other.getValueJS("category")).toBe(5);
    });

    test("setting a metadata string-array field converts the value silently", () => {
        const viaSetFields = new ContentNode();
        call(viaSetFields, "setFields", aa({ categories: new RoArray([genre()]) }));
        expect(viaSetFields.getValueJS("categories")).toEqual([""]);

        const viaDot = new ContentNode();
        dotSet(viaDot, "categories", new BrsString("a"));
        expect(viaDot.getValueJS("categories")).toEqual(["a"]);
        expect(writes).toEqual([]);
    });

    test("setting a metadata string field to an object stores an empty string silently", () => {
        const node = new ContentNode();
        dotSet(node, "title", genre());
        expect(node.getValueJS("title")).toBe("");
        expect(writes).toEqual([]);
    });

    test("an added field keeps its type: addFields is ignored, a set is a type mismatch", () => {
        const node = new ContentNode();
        call(node, "addFields", aa({ category: genre() }));

        call(node, "addFields", aa({ category: new BrsString("Games") }));
        expect(node.getValueJS("category")).toEqual({ id: 1, name: "Games" });
        expect(writes).toEqual([]);

        node.location = interpreter.formatLocation();
        dotSet(node, "category", new BrsString("Games"));
        expect(node.getValueJS("category")).toEqual({ id: 1, name: "Games" });
        expect(writes).toEqual([
            `warning,BRIGHTSCRIPT: ERROR: roSGNode.AddReplace: "category": Type mismatch: pkg:/components/ProbeScene.xml(46)`,
        ]);
    });

    test("setField on a missing field prints the device's warning block and returns false", () => {
        const node = new ContentNode();
        expect(call(node, "setField", new BrsString("category"), genre()).toBoolean()).toBe(false);
        expect(node.hasNodeField("category")).toBe(false);
        expect(writes).toEqual([
            "warning,=================================================================\n" +
                "Warning occurred while setting a field of an RoSGNode\n" +
                '-- Tried to set nonexistent field "category" of a "ContentNode" node\n' +
                "   at line 46 of file pkg:/components/ProbeScene.xml\n" +
                "=================================================================",
        ]);
    });

    test("setField on an untouched metadata field still works", () => {
        const node = new ContentNode();
        expect(call(node, "setField", new BrsString("title"), new BrsString("Live")).toBoolean()).toBe(true);
        expect(node.getValueJS("title")).toBe("Live");
    });
});
