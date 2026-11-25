const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { Node, RoRenderThreadQueue, getRenderThreadQueue, sgRoot } = scenegraph;
const { Callable, Interpreter, RoAssociativeArray, StdlibArgument, Stmt, ValueKind } = core;

describe("roRenderThreadQueue", () => {
    test("constructs as a roRenderThreadQueue component", () => {
        const queue = new RoRenderThreadQueue();
        expect(queue.getComponentName()).toBe("roRenderThreadQueue");
    });

    test("getRenderThreadQueue returns the per-thread singleton", () => {
        expect(getRenderThreadQueue()).toBe(getRenderThreadQueue());
    });

    test("enqueue then drain reports pending work and clears the queue", () => {
        const queue = new RoRenderThreadQueue();
        queue.enqueue("evt", { foo: "bar" });

        // No handler registered for "evt": drain reports it had pending work but invokes nothing,
        // so the interpreter argument is never touched.
        expect(queue.drain({})).toBe(true);
        // Pending was cleared, so a second drain has nothing to do.
        expect(queue.drain({})).toBe(false);
    });

    test("sgRoot routes a posted message to the registered render-thread queue", () => {
        const queue = new RoRenderThreadQueue();
        sgRoot.registerRenderQueue(queue);

        sgRoot.enqueueRenderQueueMessage("evt", { a: 1 });
        expect(queue.drain({})).toBe(true);
        expect(queue.drain({})).toBe(false);
    });

    test("a bare `return` in a handler ends only that handler", () => {
        const interpreter = new Interpreter();
        const queue = new RoRenderThreadQueue();
        const host = new Node();
        host.m = new RoAssociativeArray([]);
        const seen = [];
        // What a BrightScript `sub onDelta(data, info) : return : end sub` throws on its `return`.
        const onDelta = new Callable("onDelta", {
            signature: {
                args: [new StdlibArgument("data", ValueKind.Dynamic), new StdlibArgument("info", ValueKind.Dynamic)],
                returns: ValueKind.Void,
            },
            impl: (_interpreter, data) => {
                seen.push(data.getValue());
                throw new Stmt.ReturnValue(Interpreter.InternalLocation);
            },
        });
        queue.handlers.set("evt", [
            { handler: "onDelta", observer: onDelta, environment: interpreter.environment, hostNode: host },
        ]);
        queue.enqueue("evt", "stale");
        queue.enqueue("evt", "fresh");
        expect(queue.drain(interpreter)).toBe(true);
        expect(seen).toEqual(["stale", "fresh"]);
    });
});
