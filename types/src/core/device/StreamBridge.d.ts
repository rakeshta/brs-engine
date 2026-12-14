import { AcceptedConnection, StreamReceived, StreamTransport } from "./StreamTransport";
export declare class StreamBridge implements StreamTransport {
    private readonly onError?;
    private child?;
    /** For a listener: accept-pending notices only. For a client: that connection's own data. */
    private primaryQueueFile?;
    private primaryOffset;
    /** Populated from accept notices; only used by a listener-role bridge. */
    private readonly connections;
    private closed;
    private listenerClosed;
    /**
     * Set once `listen()`/`connect()` succeeds. Lets `close(undefined)` tell "stop accepting new
     * connections, leave the ones already `Accept()`ed running" (listener) apart from "this is the
     * one and only connection, tear the whole process down" (client) from its own state, instead of
     * the caller having to know which and call a different method.
     */
    private role?;
    constructor(onError?: ((message: string) => void) | undefined);
    /** Puts the socket into the listen state, matching `ifSocketConnection.Listen`. */
    listen(host: string | undefined, port: number, backlog: number): {
        ok: boolean;
        boundPort?: number;
        errorCode: number;
    };
    /** Establishes a connection, matching `ifSocketConnection.Connect`. */
    connect(host: string, port: number, timeoutMs?: number): {
        ok: boolean;
        errorCode: number;
    };
    /** Sends bytes on the primary connection (client/accepted-with-no-connId) or a specific accepted connection. */
    send(data: Buffer, connId?: number): {
        bytesSent: number;
        errorCode: number;
    };
    /** Real pass-through to `net.Socket.setNoDelay()` (TCP_NODELAY). */
    setNoDelay(enable: boolean, connId?: number): {
        ok: boolean;
        errorCode: number;
    };
    /** Real pass-through to `net.Socket.setKeepAlive()`. */
    setKeepAlive(enable: boolean, connId?: number): {
        ok: boolean;
        errorCode: number;
    };
    /**
     * Drains any connections pending `Accept()`. Non-blocking, safe every `Wait()` iteration.
     * Only meaningful on a listener-role bridge.
     */
    pollListener(): AcceptedConnection[];
    /**
     * Drains any data/EOF/error events for the primary connection (`connId` omitted) or a specific
     * accepted connection. Non-blocking, safe every `Wait()` iteration.
     */
    pollConnection(connId?: number): StreamReceived[];
    /**
     * Closes one accepted connection (`connId` given — the listener process and its other
     * connections stay alive), or handles the bridge's own primary reference (`connId` omitted):
     * on a listener that stops it accepting new connections without touching ones already
     * `Accept()`ed (the shared process decides for itself when it's finally safe to exit — see
     * `stopListening`); on a client, the primary connection is the only thing this bridge owns, so
     * the whole process tears down. Safe to call more than once.
     */
    close(connId?: number): void;
    /**
     * Stops accepting new connections without touching already-accepted ones or killing the
     * process — closing a listener must not take down connections other `roStreamSocket` instances
     * still hold through this same shared bridge. The helper process itself decides when it's
     * finally safe to exit (once its server is closed and every connection has been individually
     * closed too), so this is fire-and-forget on the parent side.
     */
    private stopListening;
    /** Lazily spawns the helper process on first real use. Returns false if it can't start. */
    private ensureStarted;
    /** Writes a command and busy-polls for its ack file, mirroring DatagramBridge's sync-XHR-style trick. */
    private request;
}
