/**
 * Main-thread half of the browser `roStreamSocket` bridge (worker half: `StreamSocketBridge.ts`).
 * A page has no TCP API, so the engine cannot own these sockets itself: the host page registers a
 * provider with `setStreamSocketProvider()` that performs each command wherever real sockets are
 * available (e.g. Electron's main process over IPC), and reports what happens through
 * `deliverStreamSocketEvent()`. Without a provider, `Listen()`/`Connect()` fail with a status error.
 *
 * Provider contract — commands are plain JSON, keyed by `id` (one listener or client per id):
 * - `listen` (`host?`, `port`, `backlog`) / `connect` (`host`, `port`, `timeoutMs`): answer with
 *   `{ type: "ack", seq, ok, boundPort?, error? }`, echoing the command's `seq`.
 * - `send` (`connId?`, `dataBase64`), `setOption` (`connId?`, `option`, `value`): no answer.
 * - `close` with `connId`: end that accepted connection, after flushing data already sent.
 * - `closeListener`: stop accepting; connections already accepted stay open.
 * - `close` without `connId`: end the listener or client and every connection it owns.
 *
 * Events: `{ type: "accept", connId, host, port }`, `{ type: "data", connId?, dataBase64 }`,
 * `{ type: "end", connId? }`, `{ type: "error", connId?, error }` where `error` is a Node-style code
 * such as `"ECONNRESET"`. `connId` is omitted for a client connection.
 */
export interface StreamSocketCommand {
    streamSocketCommand: "listen" | "connect" | "send" | "setOption" | "close" | "closeListener";
    id: string;
    seq?: number;
    host?: string;
    port?: number;
    backlog?: number;
    timeoutMs?: number;
    connId?: number;
    dataBase64?: string;
    option?: string;
    value?: boolean;
}
interface WorkerStreamSocketCommand extends StreamSocketCommand {
    /** Owning worker's thread id (0 = app/render thread, >0 = a Task); sent with listen/connect. */
    realm?: number;
    /** The worker's event queue; sent with listen/connect. */
    buffer?: SharedArrayBuffer;
}
export type StreamSocketProvider = (command: StreamSocketCommand) => void;
/** Registers (or, with `undefined`, removes) the function that performs TCP commands for apps. */
export declare function setStreamSocketProvider(fn: StreamSocketProvider | undefined): void;
/**
 * Hands one provider event to the worker that owns socket `id`. Events for closed sockets are dropped.
 * TCP data is never dropped from the middle of a stream: frames wait here, in order, while the worker's
 * queue is full, and a connection whose backlog outgrows `MAX_BACKLOG_BYTES` ends with `ENOBUFS`.
 */
export declare function deliverStreamSocketEvent(id: string, event: {
    type?: string;
    connId?: number;
    [key: string]: unknown;
}): void;
/** Type guard for the worker→main stream socket command channel. */
export declare function isStreamSocketCommand(data: any): data is WorkerStreamSocketCommand;
/** Dispatches one worker→main stream socket command. */
export declare function handleStreamSocketCommand(cmd: WorkerStreamSocketCommand): void;
/** Closes every socket opened by a worker realm, since a terminated worker cannot close them itself. */
export declare function disposeStreamSocketsForRealm(realm: number): void;
export {};
