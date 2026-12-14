import { AcceptedConnection, StreamReceived, StreamTransport } from "./StreamTransport";
export declare class StreamSocketBridge implements StreamTransport {
    private readonly id;
    private readonly queue;
    private readonly acks;
    private readonly accepted;
    private readonly primary;
    private readonly connections;
    private seq;
    private role?;
    private closed;
    constructor(onError?: (message: string) => void);
    listen(host: string | undefined, port: number, backlog: number): {
        ok: boolean;
        boundPort: number | undefined;
        errorCode: number;
    };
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
    pollListener(): AcceptedConnection[];
    pollConnection(connId?: number): StreamReceived[];
    close(connId?: number): void;
    /**
     * Whether a socket of this bridge can still be written: an accepted connection outlives its
     * listener's close.
     * @param connId Accepted connection, or undefined for the listening or connected socket.
     * @returns True if it is open.
     */
    private isOpen;
    private setOption;
    /** Sorts every frame the provider has pushed into the ack, accept, and per-connection buckets. */
    private drainQueue;
    /** Undefined for a connection already closed here, whose late frames are dropped. */
    private bucketFor;
    private request;
    private postCommand;
}
