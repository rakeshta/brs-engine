/**
 * Hosts the background worker (`src/core/device/BackgroundWorker.ts`) on the Node host thread: one
 * helper per app run, started on first use, with every interpreter thread (the app and each Task)
 * connected to it through its own `MessageChannel` port, sent before the thread's payload. Node port
 * of `src/api/backgroundHost.ts`.
 *
 * Like the app and Task workers, the helper's output is piped and surfaced as host events, and it's
 * terminated when the app ends: a piped stream that has been written to (e.g. a Node deprecation
 * warning) keeps the host process alive until the worker is gone.
 */
import { Worker } from "node:worker_threads";
/** Receives the helper's console output, like the host's other workers' `stdout`/`stderr` events. */
export type BackgroundOutput = (stream: "stdout" | "stderr", text: string) => void;
/**
 * Connects an interpreter thread to the background worker, starting it on first use; call before
 * posting the thread's payload. Returns the id to release the thread with when it ends.
 */
export declare function connectBackground(worker: Worker, workerEntry: string, output?: BackgroundOutput): number;
/** Drops an ended interpreter thread's jobs on the background worker. */
export declare function releaseBackground(thread: number | undefined): void;
/** Terminates the background worker when the app run ends. */
export declare function stopBackground(): Promise<void>;
