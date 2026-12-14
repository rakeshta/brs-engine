import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
/**
 * SceneGraph node for Roku's `AnimatedImage` (animated WebP / Lottie playback). Field
 * names/types/defaults for `width`, `height`, `loadWidth`, `loadHeight`, `loadDisplayMode`, `uri`,
 * `mimeType`, `control`, `state`, `error`, `mediaWidth`, `mediaHeight` match the published spec.
 * `loadingBitmapUri`, `loadingBitmapOpacity`, `failedBitmapUri`, `failedBitmapOpacity`,
 * `audioGuideText` aren't part of that spec but are kept (shaped like `Poster`'s equivalents);
 * their placeholder-swap behavior isn't implemented.
 *
 * `mimeType` is a hint, not an authoritative format switch (Roku's own `"video/webp"` value is
 * non-standard). `decodeAnimatedContent` auto-detects the format when it's omitted and validates
 * it against the real content when given — a mismatch or unrecognized value fails to play rather
 * than guessing.
 *
 * `state` vocabulary: no `uri` -> `"stop"`; loading -> `"downloading"`; load complete -> `"init"`;
 * loaded, not playing -> `"first"`; playing -> `"decode"`; halted after having played -> `"stop"`;
 * load failure -> `"error"`. `control` vocabulary: `"loop"|"pause"|"play"|"rewind"` — `"play"` is
 * the single-shot counterpart to `"loop"`.
 *
 * This engine's load is fully synchronous, so `uri`/`control` set as XML attributes finish loading
 * before the owning component's `init()` gets a chance to `observeField("state", ...)` — on a real
 * (asynchronous) device the observer is already registered by then. `stateWrites` compensates: while
 * construction is in progress and `state` has no observer yet, transitions are queued instead of
 * dispatched, then replayed as separate writes once construction unwinds, reproducing the sequence
 * of observer callbacks a device would deliver.
 */
export declare class AnimatedImage extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /** Reused purely as the `BrsDraw2D`-compatible current-frame canvas holder that
     *  `doDrawScaledObject`/`doDrawRotatedBitmap`/`doDrawCroppedBitmap` already accept. */
    private readonly drawable;
    private frameSource?;
    private playing;
    /** True for control="play" (single-shot, stops once the duration elapses); false for
     *  control="loop". */
    private singleShot;
    private elapsedMs;
    private lastTickTime?;
    private readonly stateWrites;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Attempts a (re)load whenever `uri` or `mimeType` changes, as soon as `uri` is non-empty —
     * `mimeType` is not required (real WebP content never sets it). Safe regardless of field write
     * order: a `uri` write before `mimeType` decodes once, then re-decodes if `mimeType` commits
     * moments later and changes the outcome.
     */
    private maybeLoad;
    private clearContent;
    /** Loads and decodes synchronously (mirrors `Poster.loadUri`'s local/remote pattern), then
     *  commits `mediaWidth`/`mediaHeight`/`state`/`error`. `"downloading"` is written directly
     *  (unbuffered — it happens in the same instant as the `uri` write, so no observer could exist
     *  for it either way); every later transition goes through `stateWrites`. */
    private loadContent;
    private handleControl;
    private contentRect;
    /** Aspect-preserving letterbox/pillarbox fit within `rect`, mirroring `Poster.scaleToFit`. */
    private scaleToFit;
    /** Aspect-preserving crop-to-fill source rect within `rect`, mirroring `Poster.scaleToZoom`. */
    private scaleToZoom;
    /** Aspect-preserving fit within `rect` that never upscales, mirroring `Poster`'s `limitsize`
     *  (`clampLoadSize`) behavior: "Only scale down, if needed. Does not scale up." */
    private limitSize;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=AnimatedImage.d.ts.map