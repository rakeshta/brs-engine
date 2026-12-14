/**
 * Platform-agnostic shape shared by `RoStreamSocket`'s two transports: `StreamBridge` (Node/CLI, a
 * helper process owning real `net` sockets) and `StreamSocketBridge` (browser, sockets owned by a
 * provider the host page registers on the main thread). A transport serves either one listener,
 * multiplexing every connection it accepts by `connId`, or one outbound client connection, which
 * calls omit `connId` for.
 */
export interface AcceptedConnection {
    connId: number;
    host: string;
    port: number;
}
export interface StreamReceived {
    data: Buffer;
    ended: boolean;
    errorCode?: number;
}
export interface StreamTransport {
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
    send(data: Buffer, connId?: number): {
        bytesSent: number;
        errorCode: number;
    };
    setNoDelay(enable: boolean, connId?: number): {
        ok: boolean;
        errorCode: number;
    };
    setKeepAlive(enable: boolean, connId?: number): {
        ok: boolean;
        errorCode: number;
    };
    /** Drains any connections pending `Accept()`. Never blocks. */
    pollListener(): AcceptedConnection[];
    /** Drains data/EOF/error events for the client connection or one accepted connection. Never blocks. */
    pollConnection(connId?: number): StreamReceived[];
    /** Closes one accepted connection, stops a listener accepting, or tears down a client. Safe to repeat. */
    close(connId?: number): void;
}
