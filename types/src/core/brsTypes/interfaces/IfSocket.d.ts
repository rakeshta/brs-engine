import { Callable, RoSocketAddress } from "..";
import type * as net from "net";
/** Generic socket failure, used when a host error maps to nothing `ifSocketStatus` recognizes. */
export declare const GENERIC_SOCKET_ERROR = 3474;
/** An 8-digit random id, shared by every socket-like component (`roStreamSocket`, `roDataGramSocket`,
 *  `roWebSocket`) for `GetID()`/`GetSocketId()` and matching their async event's socket id. Not
 *  security-sensitive — purely a same-process correlation id, never used for auth/tokens/secrets —
 *  same reasoning already accepted for the identical pattern in `RoStreamSocket.ts`/`RoDataGramSocket.ts`
 *  (reviewed as safe in SonarCloud). */
export declare function generateUniqueId(): number;
/**
 * Normalizes a host socket error to the numeric code BrightScript reads back.
 *
 * `errorCode` is typed `number` and surfaces through `ifSocket.status()` as an `Int32` and through
 * every `ifSocketStatus` predicate as an equality test. Assigning `err.code` straight through put a
 * *string* there, so `status()` produced garbage and every predicate answered false.
 * @param err Error thrown by, or emitted from, a Node socket.
 * @returns A numeric code, or `GENERIC_SOCKET_ERROR` when the error maps to nothing known.
 */
export declare function socketErrorCode(err: any): number;
/**
 * Maps a host error name reported by a socket bridge (`"ECONNREFUSED"`, …) to a BrightScript code.
 * @param error Host error name, if any.
 * @returns The numeric code, or `GENERIC_SOCKET_ERROR` when there is no name.
 */
export declare function mapBridgeError(error?: string): number;
export interface BrsSocket {
    readonly socket?: net.Socket;
    readonly identity: number;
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
}
/**
 * BrightScript Interface ifSocketStatus
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifsocketstatus.md
 */
export declare class IfSocketStatus {
    private readonly component;
    constructor(value: BrsSocket);
    /** Returns the EAGAIN status */
    readonly eAgain: Callable;
    /** Returns the EALREADY status */
    readonly eAlready: Callable;
    /** Returns the EBADADDR status */
    readonly eBadAddr: Callable;
    /** Returns the EDESTADDRREQ status */
    readonly eDestAddrReq: Callable;
    /** Returns the EHOSTUNREACH status */
    readonly eHostUnreach: Callable;
    /** Returns the EINVALID status */
    readonly eInvalid: Callable;
    /** Returns the EINPROGRESS status */
    readonly eInProgress: Callable;
    /** Returns the EWOULDBLOCK status */
    readonly eWouldBlock: Callable;
    /** Checks whether there are no errors (the error number is 0). */
    readonly eSuccess: Callable;
    /** Checks whether there is no hard error, but possibly one of the following async conditions: EAGAIN, EALREADY, EINPROGRESS, EWOULDBLOCK. */
    readonly eOK: Callable;
}
/**
 * BrightScript Interface ifSocketOption
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifsocketoption.md
 */
export declare class IfSocketOption {
    private readonly component;
    constructor(value: BrsSocket);
    /** Returns the TTL (Time To Live) value for all IP packets on the socket. */
    readonly getTTL: Callable;
    /** Enables broadcast messages to be sent or received. */
    readonly setTTL: Callable;
    /** Checks whether an address that has been previously assigned can be immediately reassigned. */
    readonly getReuseAddr: Callable;
    /** Enables a previously assigned address to be immediately reassigned. */
    readonly setReuseAddr: Callable;
    /** Checks whether Out Of Bounds (OOB) data is read inline with regular data. */
    readonly getOOBInline: Callable;
    /** Enables Out Of Bounds (OOB) data to be read inline with regular data. */
    readonly setOOBInline: Callable;
    /** Returns the current send buffer size. */
    readonly getSendBuf: Callable;
    /** A flag indicating whether the send buffer size was successfully set. */
    readonly setSendBuf: Callable;
    /** Returns the current receive buffer size. */
    readonly getRcvBuf: Callable;
    /** A flag indicating whether the receive buffer size was successfully set. */
    readonly setRcvBuf: Callable;
    /** Returns the current send timeout. */
    readonly getSendTimeout: Callable;
    /** A flag indicating whether the send timeout was successfully set. */
    readonly setSendTimeout: Callable;
    /** Returns the current receive timeout. */
    readonly getReceiveTimeout: Callable;
    /** A flag indicating whether the receive timeout was successfully set. */
    readonly setReceiveTimeout: Callable;
}
