// Exercises the browser Task host (`src/api/task.ts`) from source: the `packages/node/bin` bundle
// uses the Node host (`src/node/task.ts`) instead. Workers are stubbed; nothing runs in them.
import { initTaskModule, handleTaskData, resetTasks } from "../../src/api/task.ts";
import { setStreamSocketProvider, handleStreamSocketCommand } from "../../src/api/streamSocketHost.ts";
import { SharedEventQueue } from "../../src/core/SharedEventQueue.ts";
import { TaskState } from "../../src/core/common.ts";

class StubWorker {
    addEventListener() {}
    removeEventListener() {}
    postMessage() {}
    terminate() {}
}

describe("browser Task host", () => {
    let commands;

    beforeEach(() => {
        commands = [];
        globalThis.Worker = StubWorker;
        globalThis.crossOriginIsolated = false;
        setStreamSocketProvider((command) => commands.push(command));
        initTaskModule(new SharedArrayBuffer(64), "brs.worker.js");
    });

    afterEach(() => {
        resetTasks();
        setStreamSocketProvider(undefined);
        delete globalThis.Worker;
        delete globalThis.crossOriginIsolated;
    });

    it("closes the sockets a Task opened when the app is reset", () => {
        // A Task's listener left open would make the next launch's Listen() on that port fail.
        const taskData = { id: 3, name: "ServerTask", state: TaskState.RUN, m: { top: { functionname: "run" } } };
        handleTaskData(taskData, { device: {}, manifest: new Map() });
        handleStreamSocketCommand({
            streamSocketCommand: "listen",
            id: "listener-1",
            seq: 1,
            port: 8062,
            realm: 3,
            buffer: new SharedEventQueue().getBuffer(),
        });

        resetTasks();

        expect(commands).toContainEqual({ streamSocketCommand: "close", id: "listener-1" });
    });
});
