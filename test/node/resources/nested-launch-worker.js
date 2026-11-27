// Minimal stand-in for SceneGraph Task workers where one Task starts another: as Task 1, it posts
// the child's RUN TaskData (what Task.checkTaskRun() posts on a Task thread), then stops it as its
// owner; as Task 2, it prints a marker, then idles until terminated.
const { parentPort } = require("worker_threads");

const RUN = 1; // TaskState.RUN
const STOP = 2; // TaskState.STOP

parentPort.postMessage({ workerReady: true });
parentPort.on("message", (data) => {
    const id = data?.taskData?.id;
    if (id === 1) {
        parentPort.postMessage({ id: 2, name: "ChildTask", state: RUN, m: { top: { functionname: "run" } } });
        setTimeout(() => parentPort.postMessage({ id: 2, name: "ChildTask", state: STOP }), 300);
    } else if (id === 2) {
        parentPort.postMessage("print,CHILD_TASK_STARTED");
    }
});
setInterval(() => {}, 1000);
