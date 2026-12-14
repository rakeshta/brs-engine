import { BrsValue, ValueKind, BrsInvalid, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { BrsCanvas, BrsCanvasContext2D, BrsDraw2D } from "../interfaces/IfDraw2D";
import { AnimatedFrameSource } from "./AnimatedFrameSource";
/** `ifAnimatedImage.GetState()`'s documented vocabulary. */
export type AnimatedImageState = "init" | "first" | "decode" | "stop" | "error";
export declare class RoAnimatedImage extends BrsComponent implements BrsValue, BrsDraw2D {
    readonly kind = ValueKind.Object;
    readonly x: number;
    readonly y: number;
    readonly identity: number;
    width: number;
    height: number;
    scaleMode: number;
    private alphaEnable;
    private readonly canvas;
    private readonly context;
    /** Tinted copies of the current frame, made on the first tinted draw. */
    private tints?;
    private frameSource?;
    /** True once `setFrameSource`/`renderAtElapsed` (the SceneGraph `AnimatedImage` node's entry
     *  points) has been called — see `refreshFrame`'s doc comment. */
    private sgDriven;
    private uri;
    private mimeType;
    private animationStrategy;
    private valid;
    private state;
    private playing;
    /** True for `SetTargetState("play")` (single-shot, stops once the source's duration elapses);
     *  false for `SetTargetState("loop")`. */
    private singleShot;
    private elapsedMs;
    private lastTickTime?;
    private translationX;
    private translationY;
    private port?;
    constructor();
    clearCanvas(rgba: number): BrsInvalid;
    drawImage(object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number): boolean;
    getCanvas(): BrsCanvas;
    getContext(): BrsCanvasContext2D;
    getRgbaCanvas(rgba: number): BrsCanvas;
    setCanvasAlpha(enable: boolean): void;
    getCanvasAlpha(): boolean;
    isDrawable(): boolean;
    makeDirty(): void;
    /** Sizes the canvas to `width`x`height`, which clears it. */
    private resizeCanvas;
    finishDraw(): void;
    /** Used by `IfDraw2D.ts`'s `getPreTranslation` (mirrors `RoRegion.getTransX/Y`). */
    getTransX(): number;
    getTransY(): number;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    dispose(): void;
    /** Renders the current playback frame onto `this.canvas`, if content is loaded and playing.
     *  Skipped once `sgDriven` (the SceneGraph `AnimatedImage` node's entry points own this
     *  instance's elapsed time via `renderAtElapsed`; this wall-clock path would otherwise clobber
     *  it) or while `animationStrategy` is "manual" (playback is driven exclusively by `Update()`
     *  in that mode, per `ifAnimatedImage`). */
    private refreshFrame;
    /** Advances `elapsedMs` by `deltaMs` while playing, and settles the single-shot completion
     *  (holding the last frame, `state` -> "stop") and `state` -> "decode" transitions. Shared by
     *  the automatic wall-clock path (`refreshFrame`) and manual mode's `Update()`. */
    private advancePlayback;
    /**
     * Always re-blits — `AnimatedFrameSource.renderAt()` mutates and returns the SAME canvas
     * object across distinct frames (it only promises to skip its OWN recompute cost when the
     * target frame is unchanged), so a `===` identity check here can never detect a real frame
     * change and would silently freeze on the first frame drawn.
     */
    private applyFrame;
    /**
     * Used only by the SceneGraph `AnimatedImage` node: pushes a frame source decoded by the
     * node's own `uri` loading (mirroring `Poster`'s pattern), bypassing `SetContent`'s
     * BrightScript AA/mimeType parsing. `RoAnimatedImage` is reused here purely as the
     * `BrsDraw2D`-compatible canvas holder that `doDrawScaledObject`/`doDrawRotatedBitmap` already
     * accept, so the node doesn't need a second implementation of that surface.
     */
    setFrameSource(source: AnimatedFrameSource | undefined): void;
    /**
     * Used only by the SceneGraph `AnimatedImage` node, which drives elapsed time itself via
     * `sgClock` — SceneGraph render passes must never read `performance.now()`/`Date.now()`
     * directly (`.claude/docs/scenegraph-invariants.md`), unlike `refreshFrame`'s wall-clock path
     * used by direct BrightScript callers (`GetCanvas`/`DrawObject`/…).
     */
    renderAtElapsed(elapsedMs: number): void;
    private pushReadyEvent;
    /** Loads and decodes `uri`/`mimeType`/`loadWidth`/`loadHeight`/`animationStrategy` off the
     *  content AA. Returns whether it became ready. */
    private loadContent;
    private readonly setContent;
    private readonly getId;
    private readonly isValid;
    /** Sets the desired playback state: "play" (start or resume), "pause", "loop" (play
     *  continuously), or "rewind". Returns whether the requested state was accepted. */
    private readonly setTargetState;
    private readonly getState;
    /** Advances the animation by the elapsed time; applies only when `animationStrategy` is
     *  "manual" (per `ifAnimatedImage`, `Update()` is a no-op in automatic mode). */
    private readonly update;
    /** Sets the pretranslation for DrawObject, DrawRotatedObject and DrawScaledObject. */
    private readonly setPretranslation;
    private readonly getPretranslationX;
    private readonly getPretranslationY;
}
