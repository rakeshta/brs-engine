import { BrsType, BrsValue, ValueKind, BrsBoolean } from "..";
import { BrsComponent } from "./BrsComponent";
import { BrsHttpAgent } from "../interfaces/IfHttpAgent";
/**
 * Establishes and manages a WebSocket connection (RFC 6455), delivering asynchronous
 * `roWebSocketEvent`s via a message port, same as `roUrlTransfer`'s HTTP handshake methods.
 * https://developer.roku.com/docs/references/brightscript/components/rowebsocket.md
 *
 * Real I/O is delegated to a platform transport (`WebSocketTransport`) because the interpreter's
 * `Wait()` loop is a synchronous busy-spin that can never let a same-thread WebSocket's own
 * callbacks fire — see `WebSocketNodeBridge.ts` (Node/CLI, a helper process) and
 * `WebSocketBridge.ts` (browser, the main thread) for the two platform implementations and
 * their respective fidelity gaps (Node: full protocol including Ping/Pong; browser: no custom
 * headers/auth/cert verification and no script-visible Ping/Pong, all platform limitations).
 */
export declare class RoWebSocket extends BrsComponent implements BrsValue, BrsHttpAgent {
    readonly kind = ValueKind.Object;
    private readonly identity;
    private readonly callbackKey;
    private readonly port?;
    private url;
    private socketData?;
    private user?;
    private password?;
    private protocols;
    private selectedProtocol;
    private peerVerification;
    private hostVerification;
    private autoPingReply;
    private fragmentSize;
    private errorCode;
    private connected;
    private openInfo?;
    private transport?;
    /** From `open()` until the transport reports the connection closed. */
    private opened;
    private pendingEvents;
    private readonly timers;
    readonly customHeaders: Map<string, string>;
    cookiesEnabled: boolean;
    certificatesFile: string;
    constructor();
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    dispose(): void;
    /** Lazily creates this socket's transport, shared by `Open()`. */
    private ensureTransport;
    /** Drains the transport and any due timers, turning results into pending `roWebSocketEvent`s. */
    private tick;
    /** Polled once per `Wait()`/message-port iteration. */
    private getNewEvents;
    private applyPayload;
    private checkTimers;
    private pushEvent;
    /** Returns a unique identifier for this WebSocket instance. */
    private readonly getSocketId;
    /** Sets the WebSocket server URL to connect to. */
    private readonly setUrl;
    /** Returns the WebSocket server URL currently set. */
    private readonly getUrl;
    /** Stores an arbitrary "socket data" object, delivered with every event. */
    private readonly setData;
    /** Returns the socket data previously set with `SetData()`. */
    private readonly getData;
    /** Sets the credentials used for HTTP basic authentication during the opening handshake.
     *  Node/CLI only — browsers give script no way to set handshake credentials. */
    private readonly setUserAndPassword;
    /** Enables/disables verification of the server's TLS certificate chain.
     *  Node/CLI only — browsers always enforce full certificate verification. */
    private readonly enablePeerVerification;
    /** Enables/disables verification that the server's TLS certificate matches the host name.
     *  Node/CLI only — browsers always enforce host name verification. */
    private readonly enableHostVerification;
    /** Initiates the WebSocket opening handshake, optionally blocking for it to complete. */
    private readonly open;
    /** Returns information about the open connection (Protocol, TargetIPAddr, EffectiveUrl). */
    private readonly getOpenInfo;
    /** Closes the WebSocket connection. */
    private readonly close;
    /** Sets the list of WebSocket subprotocols to request during the opening handshake. */
    private readonly setProtocols;
    /** Returns the subprotocol that the server selected during the opening handshake. */
    private readonly getSelectedProtocol;
    /** Sends a text or binary message to the server. */
    private readonly send;
    /** Sends a WebSocket Ping control frame. Node/CLI only — browsers expose no script API for it. */
    private readonly sendPing;
    /** Sends a WebSocket Pong control frame. Node/CLI only — browsers expose no script API for it. */
    private readonly sendPong;
    /** Bytes queued for sending but not yet sent. Not modeled — sends are handed off immediately. */
    private readonly getBuffered;
    /** Sends a Ping frame and waits for the matching Pong reply. Node/CLI only. */
    private readonly pingTest;
    /** Schedules a timer that fires a Timer event after the specified interval. */
    private readonly setTimer;
    /** Sets whether the WebSocket automatically replies to incoming Ping frames with a Pong.
     *  Browsers always auto-reply regardless of this setting — see `WebSocketBridge.ts`. */
    private readonly setAutoPingReply;
    /** Returns whether automatic Pong replies to incoming Ping frames are enabled. */
    private readonly getAutoPingReply;
    /** Sets the maximum size of an outgoing message fragment. Stored, not enforced — neither
     *  platform's transport exposes manual WebSocket frame fragmentation. */
    private readonly setFragmentSize;
    /** Returns the current maximum outgoing fragment size, in bytes. */
    private readonly getFragmentSize;
    /** Returns the size of the send message buffer, in bytes. Not tracked — a fixed value. */
    private readonly getMsgSendBufferSize;
    /** Returns the size of the receive message buffer, in bytes. Not tracked — a fixed value. */
    private readonly getMsgRecvBufferSize;
}
