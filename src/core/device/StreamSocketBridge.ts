import { SharedEventQueue } from "../SharedEventQueue";
import { mapBridgeError } from "../brsTypes/interfaces/IfSocket";
import { AcceptedConnection, StreamReceived, StreamTransport } from "./StreamTransport";
import { BrsDevice } from "./BrsDevice";

/**
 * Bridges `roStreamSocket` to real TCP on the browser build. A page cannot open TCP sockets, so the
 * sockets live wherever the host page can reach them — e.g. an Electron main process — behind a
 * provider registered on the main thread (`streamSocketHost.ts`). As with `WebSocketBridge`, the
 * interpreter's `Wait()` busy-spin never lets this worker's event loop turn, so commands flow
 * worker→main over `postMessage` and every event flows back through a `SharedEventQueue` the worker
 * polls with plain memory reads.
 *
 * `Listen()` and `Connect()` must answer synchronously, so those two commands carry a sequence
 * number and the worker spins on the queue until the matching `ack` frame arrives. Every other
 * command is fire-and-forget: a failed send surfaces later as an `error` event, as it would on a
 * non-blocking socket.
 */

const DEFAULT_TIMEOUT_MS = 2000;
const CONNECT_TIMEOUT_MS = 8000;
/** Pauses the ack spin between polls, so it does not contend for the queue lock with the producer. */
const sleepCell = new Int32Array(new SharedArrayBuffer(4));

interface Ack {
    ok: boolean;
    boundPort?: number;
    error?: string;
}

type StreamFrame =
    | ({ type: "ack"; seq: number } & Ack)
    | { type: "accept"; connId: number; host: string; port: number }
    | { type: "data"; connId?: number; dataBase64: string }
    | { type: "end"; connId?: number }
    | { type: "error"; connId?: number; error: string };

export class StreamSocketBridge implements StreamTransport {
    private readonly id = crypto.randomUUID();
    private readonly queue = new SharedEventQueue();
    private readonly acks = new Map<number, Ack>();
    private readonly accepted: AcceptedConnection[] = [];
    private readonly primary: StreamReceived[] = [];
    private readonly connections = new Map<number, StreamReceived[]>();
    private seq = 0;
    private role?: "listener" | "client";
    private closed = false;

    constructor(onError?: (message: string) => void) {
        this.queue.onError = onError;
    }

    listen(host: string | undefined, port: number, backlog: number) {
        const ack = this.request("listen", { host, port, backlog }, DEFAULT_TIMEOUT_MS);
        if (ack.ok) {
            this.role = "listener";
        }
        return { ok: ack.ok, boundPort: ack.boundPort, errorCode: ack.ok ? 0 : mapBridgeError(ack.error) };
    }

    connect(host: string, port: number, timeoutMs = CONNECT_TIMEOUT_MS) {
        // Padded past the provider's own timeout so its real error wins over a generic one here.
        const ack = this.request("connect", { host, port, timeoutMs }, timeoutMs + 1000);
        if (ack.ok) {
            this.role = "client";
        }
        return { ok: ack.ok, errorCode: ack.ok ? 0 : mapBridgeError(ack.error) };
    }

    send(data: Buffer, connId?: number) {
        if (!this.isOpen(connId)) {
            return { bytesSent: 0, errorCode: mapBridgeError("ENOTCONN") };
        }
        this.postCommand("send", { connId, dataBase64: data.toString("base64") });
        return { bytesSent: data.length, errorCode: 0 };
    }

    setNoDelay(enable: boolean, connId?: number) {
        return this.setOption("noDelay", enable, connId);
    }

    setKeepAlive(enable: boolean, connId?: number) {
        return this.setOption("keepAlive", enable, connId);
    }

    pollListener(): AcceptedConnection[] {
        this.drainQueue();
        return this.accepted.splice(0);
    }

    pollConnection(connId?: number): StreamReceived[] {
        this.drainQueue();
        const bucket = connId === undefined ? this.primary : this.connections.get(connId);
        return bucket ? bucket.splice(0) : [];
    }

    close(connId?: number): void {
        if (connId !== undefined) {
            if (this.connections.delete(connId)) {
                this.postCommand("close", { connId });
                if (this.closed && this.connections.size === 0) {
                    this.postCommand("close", {});
                }
            }
            return;
        }
        if (this.closed || !this.role) {
            return;
        }
        this.closed = true;
        // A listener only stops accepting: connections already handed out keep this bridge alive.
        const keepConnections = this.role === "listener" && this.connections.size > 0;
        this.postCommand(keepConnections ? "closeListener" : "close", {});
    }

    /**
     * Whether a socket of this bridge can still be written: an accepted connection outlives its
     * listener's close.
     * @param connId Accepted connection, or undefined for the listening or connected socket.
     * @returns True if it is open.
     */
    private isOpen(connId?: number): boolean {
        if (!this.role) {
            return false;
        }
        return connId === undefined ? !this.closed : this.connections.has(connId);
    }

    private setOption(option: string, value: boolean, connId?: number) {
        if (!this.isOpen(connId)) {
            return { ok: false, errorCode: mapBridgeError("ENOTCONN") };
        }
        this.postCommand("setOption", { connId, option, value });
        return { ok: true, errorCode: 0 };
    }

    /** Sorts every frame the provider has pushed into the ack, accept, and per-connection buckets. */
    private drainQueue(): void {
        for (const frame of this.queue.drain() as StreamFrame[]) {
            switch (frame.type) {
                case "ack":
                    this.acks.set(frame.seq, frame);
                    break;
                case "accept":
                    this.connections.set(frame.connId, []);
                    this.accepted.push({ connId: frame.connId, host: frame.host, port: frame.port });
                    break;
                case "data":
                    this.bucketFor(frame.connId)?.push({ data: Buffer.from(frame.dataBase64, "base64"), ended: false });
                    break;
                case "end":
                    this.bucketFor(frame.connId)?.push({ data: Buffer.alloc(0), ended: true });
                    break;
                case "error":
                    this.bucketFor(frame.connId)?.push({
                        data: Buffer.alloc(0),
                        ended: false,
                        errorCode: mapBridgeError(frame.error),
                    });
                    break;
            }
        }
    }

    /** Undefined for a connection already closed here, whose late frames are dropped. */
    private bucketFor(connId?: number): StreamReceived[] | undefined {
        return connId === undefined ? this.primary : this.connections.get(connId);
    }

    private request(cmd: "listen" | "connect", extra: Record<string, unknown>, timeoutMs: number): Ack {
        if (this.role || this.closed) {
            return { ok: false, error: "EALREADY" };
        }
        const seq = ++this.seq;
        this.postCommand(cmd, { ...extra, seq, realm: BrsDevice.threadId, buffer: this.queue.getBuffer() });
        const deadline = performance.now() + timeoutMs;
        for (;;) {
            this.drainQueue();
            const ack = this.acks.get(seq);
            if (ack) {
                this.acks.delete(seq);
                if (!ack.ok) {
                    // Lets the host page drop what it registered for this socket.
                    this.postCommand("close", {});
                }
                return ack;
            }
            if (performance.now() > deadline) {
                // The provider may still succeed after giving up here; tell it to drop the socket.
                this.postCommand("close", {});
                return { ok: false, error: "ETIMEDOUT" };
            }
            Atomics.wait(sleepCell, 0, 0, 1);
        }
    }

    private postCommand(streamSocketCommand: string, extra: Record<string, unknown>): void {
        postMessage({ streamSocketCommand, id: this.id, ...extra });
    }
}
