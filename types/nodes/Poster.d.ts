import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, Interpreter, BrsType, RoBitmap, IfDraw2D } from "brs-engine";
import { Group } from "./Group";
export declare class Poster extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected uri: string;
    protected bitmap?: RoBitmap;
    /** The resolved `uri` while it loads in the background (see `startBackgroundLoad`). */
    private pendingUri?;
    noScaling: boolean;
    /** Commits `loadStatus`, queuing it instead when construction is in progress and no observer
     *  exists yet (e.g. `uri` set as an XML attribute, loaded before the owning component's
     *  `init()` can `observeField`) — see `DeferredFieldWrites`. An observer registered before the
     *  write (e.g. the "preload and swap" pattern) still dispatches synchronously. Mirrors
     *  `AnimatedImage.setState`. The `"loading"` write (`setValue`'s `uri` branch) is never
     *  deferred this way — it happens in the same instant as the `uri` write itself. */
    private readonly loadStatusWrites;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Resolves the size `rect` draws `bitmap` at for display `mode`, before the effect clip is pushed from
     * it. `size` is the Poster's own width and height (0 when unset).
     */
    private resolveDrawSize;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private scaleToResolution;
    /**
     * Starts loading a remote `uri` in the background on the render thread, as a device does, so
     * the render thread keeps painting and answering Tasks while it downloads; the scene pass
     * collects it with {@link checkBackgroundLoad}. `loadSync`, a Task thread, or no background
     * worker keep the load synchronous.
     * @returns True if the image is loading in the background.
     */
    private startBackgroundLoad;
    /**
     * Applies the background load started by {@link startBackgroundLoad} once it settles.
     * @returns True once there is nothing left to wait for.
     */
    checkBackgroundLoad(): boolean;
    /** Commits a finished load's `loadStatus`, showing `failedBitmapUri` if it didn't load. */
    private settleLoad;
    private loadUri;
    private applyBitmap;
    private clampLoadSize;
    /** Loads `bitmap` into a `width` x `height` texture that it fills, cropping its centre to keep its aspect ratio. */
    private zoomTexture;
    private scaleToFit;
    private scaleToZoom;
}
//# sourceMappingURL=Poster.d.ts.map