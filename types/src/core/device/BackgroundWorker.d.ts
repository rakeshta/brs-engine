/** An HTTP request run by the background worker, mirroring `XMLHttpRequest`'s inputs. */
export interface HttpJobParams {
    method: string;
    /** Final URL (CORS proxy already applied). */
    url: string;
    user?: string;
    password?: string;
    headers: [string, string][];
    withCredentials: boolean;
    responseType: "text" | "arraybuffer";
    /** A binary body is an exact copy (it's transferred), so it's backed by a plain `ArrayBuffer`. */
    body?: string | Uint8Array<ArrayBuffer>;
}
/** Result metadata of an `http` job; the payload is the response body. */
export interface HttpJobResult {
    status: number;
    statusText: string;
    headers: string;
    /** Set when the request failed before an HTTP response (network error). */
    error?: string;
}
/** Result metadata of an `image` job; the payload is `width * height * 4` RGBA8 bytes. */
export interface ImageJobResult {
    width: number;
    height: number;
    /** Set when the download or the decode failed. */
    error?: string;
}
/** Binary inputs (`image`, an `http` body) are transferred to the helper: pass copies nothing else uses. */
export type BackgroundJobParams = {
    kind: "http";
    http: HttpJobParams;
}
/** Decode `image`, or download it first from `http` (a GET that must return 200). */
 | {
    kind: "image";
    image?: Uint8Array;
    http?: HttpJobParams;
};
/**
 * A settled job's result: its metadata and payload (a view on shared memory: copy it before keeping
 * it), or a `failure` when the thread couldn't receive the result (e.g. too large to allocate).
 */
export type BackgroundJobResult<T = any> = {
    meta: T;
    payload: Uint8Array;
    failure?: undefined;
} | {
    failure: string;
    meta?: undefined;
    payload?: undefined;
};
/** The `MessagePort` surface shared by the browser and Node `worker_threads`. */
interface Port {
    postMessage(message: BackgroundMessage, transfer?: any[]): void;
    close(): void;
    onmessage: ((event: MessageEvent) => void) | null;
}
/** A job running on the background worker. */
export declare class BackgroundJob<T = any> {
    readonly id: number;
    private readonly control;
    private buffer?;
    private settled;
    /** The job's result, once settled; `undefined` if it has to run synchronously instead. */
    result?: BackgroundJobResult<T>;
    constructor(id: number, control: Int32Array);
    /** Advances the job without blocking; returns `true` once it's settled. */
    poll(): boolean;
    /** Blocks until the job settles or `timeoutMs` elapses; returns `true` if it settled. */
    wait(timeoutMs: number): boolean;
    /** Stops the job and releases its result on the helper; the caller runs it synchronously if needed. */
    cancel(): void;
    private settle;
    private sendBuffer;
}
/**
 * Whether this thread has jobs in flight. A port callback that blocks while idle (a SceneGraph
 * Task waiting for field updates) must wake regularly while it's true, or nothing polls the jobs.
 */
export declare function backgroundJobsPending(): boolean;
/** Whether jobs can run in the background: the host connected this thread and the helper responds. */
export declare function backgroundAvailable(): boolean;
/** Starts a job, or returns `undefined` if it has to run synchronously instead. */
export declare function startBackgroundJob<T = any>(params: BackgroundJobParams): BackgroundJob<T> | undefined;
type BackgroundMessage = 
/** From the host to the helper: start the heartbeat. */
{
    bg: "init";
    heartbeat: SharedArrayBuffer;
}
/** From the host to the helper: the port of one more interpreter thread. */
 | {
    bg: "port";
    thread: number;
    port: Port;
}
/** From the host to the helper: an interpreter thread ended, drop its jobs. */
 | {
    bg: "release";
    thread: number;
}
/** From the host to an interpreter thread: its port to the helper. */
 | {
    bg: "connect";
    port: Port;
    heartbeat: SharedArrayBuffer;
} | {
    bg: "job";
    id: number;
    control: SharedArrayBuffer;
    params: BackgroundJobParams;
} | {
    bg: "buffer";
    id: number;
    buffer: SharedArrayBuffer;
} | {
    bg: "cancel";
    id: number;
};
export declare function isBackgroundMessage(value: any): value is BackgroundMessage;
/** Handles a background message on the helper (from the host) or an interpreter thread (`connect`). */
export declare function handleBackgroundMessage(message: BackgroundMessage): void;
export {};
