import { BrsValue, ValueKind, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { RoURLEvent } from "../events/RoURLEvent";
import { BrsHttpAgent } from "../interfaces/IfHttpAgent";
export declare class RoURLTransfer extends BrsComponent implements BrsValue, BrsHttpAgent {
    readonly kind = ValueKind.Object;
    private readonly identity;
    private readonly fs;
    private url;
    private host;
    private reqMethod;
    private failureReason;
    private xhr;
    private freshConnection;
    private port?;
    private user?;
    private password?;
    private readonly callbackKey;
    private readonly asyncTransfers;
    private sseTransport?;
    private sseTransfer?;
    private lastSseEventId;
    private lastSseRetry;
    readonly customHeaders: Map<string, string>;
    cookiesEnabled: boolean;
    certificatesFile: string;
    constructor();
    private executeRequest;
    private logTransferError;
    /** Whether the URL is https but the certificates file doesn't exist (transfer fails with -77). */
    private missingCertificates;
    /** The app's headers, plus the device user agent unless the app set its own. */
    private requestHeaders;
    /** The method to send: the one set with `SetRequest()`, or else the transfer's own. */
    private requestMethod;
    getConnection(methodParam: string, typeParam: XMLHttpRequestResponseType): XMLHttpRequest;
    getToStringEvent(): RoURLEvent;
    getToFileEvent(filePath: string): RoURLEvent;
    postFromStringEvent(body: string | Buffer): RoURLEvent;
    postFromFileToFileEvent(inputPath: string, outputPath: string): RoURLEvent;
    saveDownloadedFile(filePath: string, data: any): void;
    requestHead(): RoURLEvent;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    dispose(): void;
    /** Builds the request headers of an SSE transfer, including the automatic `Last-Event-ID`. */
    private getSseHeaders;
    /** Starts an SSE transfer, delivering its events to the message port. */
    private startSse;
    /** Cancels the current SSE transfer, if any, without sending further events. */
    private stopSse;
    /** Polled on every message port iteration: delivers settled asynchronous transfers and SSE events. */
    private getPortEvents;
    /**
     * Starts an asynchronous transfer: on the background worker, so it runs while the app keeps
     * going like on a device, or else queued to run synchronously on the next message port poll.
     */
    private queueTransfer;
    /**
     * Runs a transfer on the background worker. Returns `false` if it can't run there, including
     * when it would fail before reaching the network: the synchronous path reports those.
     */
    private startAsyncTransfer;
    /** Builds the event of a settled asynchronous transfer, saving its response to a file if requested. */
    private asyncTransferEvent;
    /** Stops every running asynchronous transfer. */
    private cancelAsyncTransfers;
    /** Polled on every message port iteration; drains the active SSE transfer, if any. */
    private getSseEvents;
    private applySsePayload;
    private pushServerEvents;
    private newUrlEvent;
    /** Returns a unique number for this object that can be used to identify whether events originated from this object. */
    private readonly getIdentity;
    /** Sets the URL to use for the transfer request. */
    private readonly setUrl;
    /** Returns the current URL. */
    private readonly getUrl;
    /** Changes the request method from the normal GET, HEAD or POST to the value passed as a string. */
    private readonly setRequest;
    /** Returns the current request method. */
    private readonly getRequest;
    /** Connect to the remote service as specified in the URL and return the response body as a string. */
    private readonly getToString;
    /** Connect to the remote URL and write the response body to a file on the filesystem. */
    private readonly getToFile;
    /** Starts a GET request to a server, but does not wait for the transfer to complete. */
    private readonly asyncGetToString;
    /** Like AsyncGetToString, this starts a transfer without waiting for it to complete. */
    /** However, the response body will be written to a file on the device's filesystem */
    /** instead of being returned in a String object. */
    private readonly asyncGetToFile;
    /** Cancel any outstanding async requests on the roUrlEvent object. */
    private readonly asyncCancel;
    /** Synchronously perform an HTTP HEAD request and return an roUrlEvent object. */
    private readonly head;
    /** Begin an HTTP HEAD request without waiting for it to complete.. */
    private readonly asyncHead;
    /** Use the HTTP POST method to send the supplied string to the current URL. */
    private readonly postFromString;
    /** Use the HTTP POST method to send the supplied string to the current URL. When the POST completes, */
    /** an roUrlEvent will be sent to the message port associated with the object. */
    private readonly asyncPostFromString;
    /** Use the HTTP POST method to send the contents of the specified file to the current URL. */
    /** The HTTP response code is returned. */
    private readonly postFromFile;
    /** Use the HTTP POST method to send the contents of the specified file to the current URL. */
    private readonly asyncPostFromFile;
    /** Use the HTTP POST method to send the contents of the specified file to the current URL. */
    private readonly asyncPostFromFileToFile;
    /** If retain is true, return the body of the response even if the HTTP status code indicates that an error occurred. */
    private readonly retainBodyOnError;
    /** Enables HTTP authentication using the specified user name and password. */
    private readonly setUserAndPassword;
    /** Terminates the transfer automatically if the transfer rate drops below the */
    /** specified rate (bytes_per_second) over a specific interval (period_in_seconds). */
    private readonly setMinimumTransferRate;
    /** Returns a description of the failure that occurred. */
    private readonly getFailureReason;
    /** URL encode the specified string per RFC 3986 and return the encoded string. */
    private readonly escape;
    /** URL encode the specified string per RFC 3986 and return the encoded string. */
    private readonly urlEncode;
    /** Decode the specified string per RFC 3986 and return the unencoded string. */
    private readonly unescape;
    /** Specify whether to enable gzip encoding of transfers. */
    private readonly enableEncodings;
    /** Enables automatic resumption of AsyncGetToFile and GetToFile requests. */
    private readonly enableResume;
    /** Verifies that the certificate has a chain of trust up to a valid root certificate. */
    private readonly enablePeerVerification;
    /** Verifies that the certificate belongs to the host. */
    private readonly enableHostVerification;
    /** Specify whether to enable fresh connections. */
    private readonly enableFreshConnection;
    /** An optional function that enables HTTP/2 support. */
    private readonly setHttpVersion;
    /** Returns the user agent of the device, which can then be passed into server-side ad requests. */
    private readonly getUserAgent;
    /** Enables server-sent event handling on the transfer and starts reading the event stream. */
    private readonly asyncGetSSEvents;
    /** Returns the id of the last server-sent event received in the previous SSE transfer. */
    private readonly sseLastEventId;
    /** Returns the reconnection interval (ms) sent by the server in the previous SSE transfer, or 0. */
    private readonly sseRetry;
    /** Clears the last event id, suppressing the automatic `Last-Event-ID` header. */
    private readonly sseClearLastEventId;
}
