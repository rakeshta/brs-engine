const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot, Task } = scenegraph;
const { BrsString, BrsBoolean, Float } = core;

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

describe("writing a field's current value across threads", () => {
    afterEach(() => {
        sgRoot.setCurrentThread(0);
        sgRoot.clearDirty();
        vi.restoreAllMocks();
    });

    /** A Task as its own thread sees it, registered as the current thread's Task. */
    function currentThreadTask() {
        const task = new Task([], "Task");
        task.threadId = 1;
        task.inThread = true;
        task.active = true;
        sgRoot.setThread(1, task.getAddress(), task);
        sgRoot.setCurrentThread(1);
        return task;
    }

    test("an alwaysNotify field still fans the write out to observing Tasks", () => {
        const node = SGNodeFactory.createNode("Node");
        node.addNodeField("ping", "string", true);
        node.addNodeField("quiet", "string", false);
        node.setValue("ping", new BrsString("a"));
        node.setValue("quiet", new BrsString("a"));
        node.changed = false;
        const fanOut = vi.spyOn(node, "fanOutFieldToObservingTasks");

        node.setValue("ping", new BrsString("a"));
        node.setValue("quiet", new BrsString("a"));
        expect(fanOut.mock.calls.map(([field]) => field)).toEqual(["ping"]);
    });

    test("a Task's write to a node it doesn't own reaches the owner even if its mirror holds the value", () => {
        const node = SGNodeFactory.createNode("Node");
        node.addNodeField("loading", "boolean", false);
        const task = currentThreadTask();
        const sync = vi.spyOn(task, "syncRemoteField").mockImplementation(() => {});

        node.setValue("loading", BrsBoolean.True);
        node.setValue("loading", BrsBoolean.True);
        expect(sync).toHaveBeenCalledTimes(2);
    });

    test("a Task thread's write to its own field reaches render even if the value is unchanged", () => {
        const task = currentThreadTask();
        task.addNodeField("status", "string", false);
        const sync = vi.spyOn(task, "syncRemoteField").mockImplementation(() => {});

        task.setValue("status", new BrsString("progress"));
        task.setValue("status", new BrsString("progress"));
        expect(sync).toHaveBeenCalledTimes(2);
    });
});
