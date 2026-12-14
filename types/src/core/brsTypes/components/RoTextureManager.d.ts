import { ValueKind, BrsBoolean, BrsType, BrsValue, RoTextureRequest, RoBitmap } from "..";
import { BrsComponent } from "./BrsComponent";
import { BrsHttpAgent } from "../interfaces/IfHttpAgent";
export declare class RoTextureManager extends BrsComponent implements BrsValue, BrsHttpAgent {
    readonly kind = ValueKind.Object;
    private readonly textures;
    private readonly failedLocalUris;
    private readonly brsFS;
    readonly requests: Map<number, RoTextureRequest>;
    /** Images loading in the background, each shared by every request for its URI. */
    private readonly jobs;
    /**
     * When each remote image that failed in the background did, so the other callers polling the
     * same job learn it failed instead of each downloading it again synchronously.
     */
    private readonly failedJobs;
    private port?;
    readonly customHeaders: Map<string, string>;
    cookiesEnabled: boolean;
    certificatesFile: string;
    constructor();
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    count(): number;
    dispose(): void;
    /**
     * Called on every message port poll. Asynchronous requests whose image is still loading in the
     * background stay queued, so the app keeps running meanwhile, like on a device; the rest are
     * delivered in request order.
     */
    private getNewEvents;
    /**
     * Caches a settled job's bitmap and returns it. Returns `null` if the download or decode
     * failed, and `undefined` if the job was lost with its worker (load the image synchronously).
     */
    private applyJobResult;
    /**
     * Starts loading an asynchronous request's image in the background: downloading it (remote
     * URIs) and decoding it. Does nothing if it's cached or already loading; if it can't run in the
     * background, the image is loaded synchronously when the request is delivered. Without a
     * message port nothing would ever collect the result, so no job is started.
     */
    private startJob;
    private downloadParams;
    /** Builds a request's event with its loaded image (`null` or `undefined` if it failed to load). */
    private createEvent;
    private volumeUnmounted;
    loadTexture(uri: string, headers?: Map<string, string>): RoBitmap | undefined;
    /**
     * Starts downloading and decoding a remote image in the background, for a caller that polls it
     * with {@link pollTextureLoad} instead of blocking its thread on the download.
     * @param uri Remote image URI.
     * @param headers Request headers, the caller's own (e.g. a Poster's ifHttpAgent).
     * @returns True if the image is cached or loading in the background; false if it has to be loaded
     * synchronously with {@link loadTexture}.
     */
    startTextureLoad(uri: string, headers: Map<string, string>): boolean;
    /**
     * Collects an image started with {@link startTextureLoad}.
     * @param uri Remote image URI.
     * @param headers The request headers it was started with.
     * @returns The bitmap, `null` if it failed to load, or `undefined` while it is still loading.
     */
    pollTextureLoad(uri: string, headers: Map<string, string>): RoBitmap | null | undefined;
    /**
     * Whether an image is cached, so loading it does no I/O.
     * @param uri Image URI.
     */
    hasTexture(uri: string): boolean;
    /** Stops loading an image in the background once no request is waiting for it. */
    private cancelUnusedJob;
    private cacheTexture;
    private loadData;
    resizeTexture(bitmap: RoBitmap, width: number, height: number): RoBitmap;
    private loadLocalFile;
    /** Makes a request for an roBitmap with the attributes specified by the roTextureRequest. */
    private readonly requestTexture;
    /** Cancels the request specified by req, which should be an roTextureRequest previously passed to the RequestTexture() method. */
    private readonly cancelRequest;
    /** Removes a bitmap from the roTextureManager with the specified URL. */
    private readonly unloadBitmap;
    /** Removes all bitmaps from the roTextureManager. */
    private readonly cleanup;
}
export declare function getTextureManager(): RoTextureManager;
