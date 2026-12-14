import { ChildProcessWithoutNullStreams } from "child_process";
/**
 * Shared plumbing behind `DatagramBridge`/`StreamBridge`: both spawn a small persistent `node -e`
 * helper process with its own unblocked event loop (the interpreter's `Wait()` loop is a
 * synchronous busy-spin that can never let a socket's own async callbacks fire — see either
 * bridge's file header for the full rationale), talk to it over newline-JSON `stdin` commands with
 * ack-file busy-poll round trips, and drain unsolicited events via non-blocking size-delta reads of
 * an append-only queue file. This module holds the parts that are identical either way; each bridge
 * still owns its own helper script (the actual `dgram`/`net` socket logic differs completely).
 */
export interface HelperSpawnResult {
    child: ChildProcessWithoutNullStreams;
    queueFile: string;
}
/**
 * Computes a fresh temp queue-file path and spawns a `node -e <script>` helper process bound to
 * it. The whole thing — including `os.tmpdir()`/`crypto.randomUUID()` — must stay inside one
 * try/catch: the browser build's webpack `resolve.fallback` stubs `os`/`crypto`/`child_process` to
 * empty modules, so calling into them throws mid-call rather than the module being simply absent,
 * and this is the only call site that ever touches them. Returns `undefined` if anything in that
 * chain fails (e.g. running on the browser build).
 * @param queueFilePrefix Distinguishes UDP/TCP temp files (e.g. `"brs-udp-queue"`).
 * @param buildScript Builds the helper's source, given the queue file path it must write events to.
 * @param componentName BrightScript component name used in warning-message tags (e.g. `"roStreamSocket"`).
 * @param protocol Human-readable protocol name for the spawn-failure message (e.g. `"TCP"`).
 * @param onError Receives every warning-worthy line (helper stderr, spawn/process failures).
 * @param onProcessError Called if the child process itself errors after spawning (e.g. crashes).
 */
export declare function spawnHelperProcess(queueFilePrefix: string, buildScript: (queueFile: string) => string, componentName: string, protocol: string, onError: ((message: string) => void) | undefined, onProcessError: () => void): HelperSpawnResult | undefined;
/** Writes a command and busy-polls for its ack file, mirroring `XMLHttpRequest.ts`'s sync-XHR trick. */
export declare function requestAck(child: ChildProcessWithoutNullStreams, ackFilePrefix: string, command: Record<string, unknown>, timeoutMs: number): any;
/** Non-blocking size-delta read of an append-only queue file, returning only newly-appended lines. */
export declare function pollQueueFile(file: string, offset: number): {
    lines: string[];
    newOffset: number;
};
