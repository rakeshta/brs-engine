/**
 * Hosts the background worker (`src/core/device/BackgroundWorker.ts`) on the page's main thread:
 * one helper for the page, started on first use, with every interpreter thread (the app and each
 * Task) connected to it through its own `MessageChannel` port, sent before the thread's payload.
 * Mirrored for Node by `src/node/backgroundHost.ts`.
 */
/**
 * Connects an interpreter thread to the background worker; call before posting its payload.
 * Returns the id to release it with when the thread ends, or `undefined` if it'll run synchronously.
 */
export declare function connectBackground(worker: Worker, workerUrl: string): number | undefined;
/** Drops an ended interpreter thread's jobs on the background worker. */
export declare function releaseBackground(thread: number | undefined): void;
