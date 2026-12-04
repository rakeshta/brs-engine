import { SharedEventQueue } from "../core/SharedEventQueue";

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

/** Room kept free in a worker's queue for frames that end a connection, so they always fit. */
const TERMINAL_RESERVE = 64 * 1024;
/** How often a backlog retries while its worker is busy between `Wait()` calls. */
const DRAIN_POLL_MS = 10;
/** Bytes a socket may hold back on this thread before its connections are failed with `ENOBUFS`. */
const MAX_BACKLOG_BYTES = 64 * 1024 * 1024;

interface HostSocket {
    queue: SharedEventQueue;
    realm: number;
    /** Encoded frames that did not fit in the queue yet, oldest first. */
    backlog: { frame: Uint8Array; terminal: boolean }[];
    backlogBytes: number;
    flushTimer?: ReturnType<typeof setTimeout>;
    /** Connections failed for overflowing the backlog (`-1` for a client); their later events are dropped. */
    overflowed: Set<number>;
}

let provider: StreamSocketProvider | undefined;
const sockets = new Map<string, HostSocket>();

/** Registers (or, with `undefined`, removes) the function that performs TCP commands for apps. */
export function setStreamSocketProvider(fn: StreamSocketProvider | undefined): void {
    provider = fn;
}

/**
 * Hands one provider event to the worker that owns socket `id`. Events for closed sockets are dropped.
 * TCP data is never dropped from the middle of a stream: frames wait here, in order, while the worker's
 * queue is full, and a connection whose backlog outgrows `MAX_BACKLOG_BYTES` ends with `ENOBUFS`.
 */
export function deliverStreamSocketEvent(
    id: string,
    event: { type?: string; connId?: number; [key: string]: unknown }
): void {
    const socket = sockets.get(id);
    if (!socket) {
        return;
    }
    const connKey = event.connId ?? -1;
    if (socket.overflowed.has(connKey)) {
        return;
    }
    const terminal = event.type !== "data";
    let frame: Uint8Array;
    try {
        frame = SharedEventQueue.encode(event);
    } catch {
        return;
    }
    if (!terminal && socket.backlogBytes + frame.length > MAX_BACKLOG_BYTES) {
        socket.overflowed.add(connKey);
        const failure = { type: "error", connId: event.connId, error: "ENOBUFS" };
        socket.backlog.push({ frame: SharedEventQueue.encode(failure), terminal: true });
        provider?.({ streamSocketCommand: "close", id, connId: event.connId });
    } else {
        socket.backlog.push({ frame, terminal });
        socket.backlogBytes += frame.length;
    }
    flushBacklog(socket);
}

function flushBacklog(socket: HostSocket): void {
    while (socket.backlog.length > 0) {
        const { frame, terminal } = socket.backlog[0];
        if (!socket.queue.tryPush(frame, terminal ? 0 : TERMINAL_RESERVE)) {
            break;
        }
        socket.backlog.shift();
        socket.backlogBytes = Math.max(0, socket.backlogBytes - frame.length);
    }
    if (socket.backlog.length > 0 && socket.flushTimer === undefined) {
        socket.flushTimer = setTimeout(() => {
            socket.flushTimer = undefined;
            flushBacklog(socket);
        }, DRAIN_POLL_MS);
    }
}

function forgetSocket(id: string): void {
    const socket = sockets.get(id);
    if (socket?.flushTimer !== undefined) {
        clearTimeout(socket.flushTimer);
    }
    sockets.delete(id);
}

/** Type guard for the worker→main stream socket command channel. */
export function isStreamSocketCommand(data: any): data is WorkerStreamSocketCommand {
    return (
        data !== null &&
        typeof data === "object" &&
        typeof data.streamSocketCommand === "string" &&
        typeof data.id === "string"
    );
}

/** Dispatches one worker→main stream socket command. */
export function handleStreamSocketCommand(cmd: WorkerStreamSocketCommand): void {
    const { realm, buffer, ...command } = cmd;
    if (buffer) {
        forgetSocket(cmd.id);
        sockets.set(cmd.id, {
            queue: SharedEventQueue.fromBuffer(buffer),
            realm: realm ?? 0,
            backlog: [],
            backlogBytes: 0,
            overflowed: new Set(),
        });
    }
    if (command.streamSocketCommand === "close" && command.connId === undefined) {
        forgetSocket(cmd.id);
    }
    if (!provider) {
        if (command.seq !== undefined) {
            deliverStreamSocketEvent(cmd.id, { type: "ack", seq: command.seq, ok: false, error: "ENOTSUP" });
        }
        return;
    }
    try {
        provider(command);
    } catch (error) {
        if (command.seq !== undefined) {
            const code = (error as { code?: unknown })?.code;
            const failure = typeof code === "string" ? code : "EIO";
            deliverStreamSocketEvent(cmd.id, { type: "ack", seq: command.seq, ok: false, error: failure });
        }
    }
}

/** Closes every socket opened by a worker realm, since a terminated worker cannot close them itself. */
export function disposeStreamSocketsForRealm(realm: number): void {
    for (const [id, entry] of sockets) {
        if (entry.realm === realm) {
            forgetSocket(id);
            provider?.({ streamSocketCommand: "close", id });
        }
    }
}
