import { ValueKind, BrsBoolean, BrsType, BrsValue, RoSocketAddress } from "..";
import { BrsComponent } from "./BrsComponent";
import { BrsSocket } from "../interfaces/IfSocket";
import { StreamTransport } from "../../device/StreamTransport";
import type * as net from "net";
interface AcceptedInit {
    bridge: StreamTransport;
    connId: number;
    peerHost: string;
    peerPort: number;
}
export declare class RoStreamSocket extends BrsComponent implements BrsValue, BrsSocket {
    readonly kind = ValueKind.Object;
    /** Unused on Node — kept only to satisfy the shared `BrsSocket` shape used by `IfSocketStatus`/`IfSocketOption`. */
    readonly socket?: net.Socket;
    readonly identity: number;
    private readonly callbackKey;
    private readonly port?;
    private role;
    private bridge?;
    private readonly connId?;
    private recvBuffer;
    private peerClosed;
    private listening;
    private readonly pendingAccepts;
    /**
     * Set when the socket is still readable after the app read from it (connections still queued,
     * bytes left after a partial Receive(), EOF not read yet) or when a read pulled in data no event
     * reported, so the next poll raises an event, as a device's select loop does.
     */
    private readableRemains;
    private notifyReadableEnabled;
    address?: RoSocketAddress;
    sendToAddress?: RoSocketAddress;
    ttl: number;
    reuseAddr: boolean;
    inline: boolean;
    sendBufferSize: number;
    recvBufferSize: number;
    sendTimeout: number;
    recvTimeout: number;
    errorCode: number;
    connected: boolean;
    keepAlive: boolean;
    linger: number;
    maxSeg: number;
    noDelay: boolean;
    /** Only used by `Accept()` to wrap a connection born inside the listener's own helper process. */
    constructor(accepted?: AcceptedInit);
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    dispose(): void;
    /** Lazily creates this socket's bridge, shared by `listen()`/`connect()`. */
    private ensureBridge;
    /** Guards `listen()`/`connect()`: each socket supports exactly one bind-or-connect attempt. */
    private requireUnbound;
    /** Polled once per `Wait()`/message-port iteration; only produces events once NotifyReadable(true). */
    private getNewEvents;
    /**
     * Pulls what the bridge received into this socket's accept queue and receive buffer. Reads and
     * readiness checks pump too, so a socket without a message port still receives.
     * @returns True if anything arrived.
     */
    private pump;
    /** Whether a read or accept would still return something (including an EOF). */
    private hasUnread;
    /** Pumps outside a port poll; what arrived is reported by the next poll's event. */
    private pumpForRead;
    /** Puts the socket into the listen state. */
    private readonly listen;
    /** Checks whether the listen() method has been successfully called on this socket. */
    private readonly isListening;
    /** Establishes a connection to the peer set via SetSendToAddress(). */
    private readonly connect;
    /** Accepts an incoming connection, returning a new roStreamSocket or invalid if none is pending. */
    private readonly accept;
    /** Checks if the socket is connected */
    private readonly isConnected;
    /** Sends up to length bytes of data to the socket. */
    private readonly send;
    /** Sends the whole string to the socket, if possible. */
    private readonly sendStr;
    private sendBytes;
    /** Reads up to length bytes from the stream buffer. */
    private readonly receive;
    /** Reads up to length bytes from the stream buffer and stores the result in a string. */
    private readonly receiveStr;
    /** Drains up to maxLength bytes off the front of the stream buffer, leaving the remainder queued
     *  (TCP is a byte stream, unlike UDP's one-datagram-per-receive). */
    private popBytes;
    /** Closes the socket. After a close, most operations return invalid. */
    private readonly close;
    /** Sets the local address to bind to on Listen(). */
    private readonly setAddress;
    /** Returns the roSocketAddress bound to this socket. */
    private readonly getAddress;
    /** Sets the remote address for Connect(). */
    private readonly setSendToAddress;
    /** Gets the remote address for Connect(), or the peer address on an accepted connection. */
    private readonly getSendToAddress;
    /** Returns the roSocketAddress for the connected peer (TCP has a single peer per connection). */
    private readonly getReceivedFromAddress;
    /** Bytes currently queued and waiting to be Receive()d. */
    private readonly getCountRcvBuf;
    /** Not tracked — sends are handed to the OS/helper synchronously. */
    private readonly getCountSendBuf;
    /** Indicates whether the last operation was successful (0) or an error number if it failed. */
    private readonly status;
    /** True when a listener has a pending connection, or a connection has buffered/EOF data. */
    private readonly isReadable;
    /** True once the connection has completed, until it is closed or reset (a peer's FIN only ends its sends). */
    private readonly isWritable;
    /** Out-of-band data is not modeled. */
    private readonly isException;
    /** Enables/disables roSocketEvent delivery when a connection is pending or data/EOF arrives. */
    private readonly notifyReadable;
    /** Not implemented — writable-notification isn't modeled. */
    private readonly notifyWritable;
    /** Not implemented — out-of-band data isn't modeled. */
    private readonly notifyException;
    /** Returns a unique identifier matched against roSocketEvent.GetSocketID(). */
    private readonly getID;
    /** Returns the ECONNABORTED status */
    private readonly eConnAborted;
    /** Returns the ECONNREFUSED status */
    private readonly eConnRefused;
    /** Returns the ECONNRESET status */
    private readonly eConnReset;
    /** Checks whether the socket is currently connected. */
    private readonly eIsConn;
    /** Checks whether the socket is currently not connected. */
    private readonly eNotConn;
    /** Checks whether periodic keep-alive packets are enabled. */
    private readonly getKeepAlive;
    /** Real pass-through to net.Socket.setKeepAlive(). */
    private readonly setKeepAlive;
    /** Returns the number of seconds Close() blocks trying to flush pending data (sync mode). */
    private readonly getLinger;
    /** Sets the number of seconds Close() blocks trying to flush pending data. Stored, not enforced
     *  — Node's `net` module exposes no public SO_LINGER hook. */
    private readonly setLinger;
    /** Returns the maximum TCP segment size. */
    private readonly getMaxSeg;
    /** Sets the maximum TCP segment size. Stored, not enforced — Node's `net` module exposes no
     *  public TCP_MAXSEG hook. */
    private readonly setMaxSeg;
    /** Checks whether TCP_NODELAY (immediate send, no Nagle batching) is enabled. */
    private readonly getNoDelay;
    /** Real pass-through to net.Socket.setNoDelay() (TCP_NODELAY). */
    private readonly setNoDelay;
}
export {};
