import { Callable, RoAnimatedImage, RoBitmap, RoFont } from "..";
import { BrsComponent } from "../components/BrsComponent";
import { RoCompositor } from "../components/RoCompositor";
import { Canvas, CanvasRenderingContext2D, ImageData as NodeImageData } from "canvas";
export type BrsCanvas = OffscreenCanvas | Canvas;
export type BrsCanvasContext2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
export type BrsImageData = ImageData | NodeImageData;
export type Rect = {
    x: number;
    y: number;
    width: number;
    height: number;
};
export type Circle = {
    x: number;
    y: number;
    r: number;
};
export type MeasuredText = {
    text: string;
    width: number;
    height: number;
    ellipsized: boolean;
};
/**
 * BrightScript Interface ifDraw2D
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifdraw2d.md
 */
export declare class IfDraw2D {
    private readonly component;
    /**
     * Depth of the active clip stack (pushClip/pushRoundedClip and pushScaleFrame entries), so an
     * unbalanced frame can be unwound.
     */
    private clipDepth;
    constructor(component: BrsDraw2D);
    doClearCanvas(rgba: number): void;
    doDrawScaledObject(x: number, y: number, scaleX: number, scaleY: number, object: RoBitmap | RoAnimatedImage, rgba?: number, opacity?: number): boolean;
    doDrawCroppedBitmap(object: RoBitmap | RoAnimatedImage, sourceRect: Rect, destRect: Rect, rgba?: number, opacity?: number): boolean;
    doDrawRotatedBitmap(x: number, y: number, scaleX: number, scaleY: number, rotation: number, object: RoBitmap | RoAnimatedImage, centerX?: number, centerY?: number, rgba?: number, opacity?: number): void;
    doDrawRotatedRect(rect: Rect, rgba: number, rotation: number, center?: number[], opacity?: number, scaleX?: number, scaleY?: number): void;
    /**
     * Composes the same translate/rotate/scale-around-pivot bracket `doDrawRotatedRect` uses onto
     * the canvas's CURRENT transform, so a caller drawing at local `(0, 0)` afterward lands at
     * `rect`'s position, rotated by `rotation` around `center` and scaled around `rect.x/y` — used
     * by `doDrawRotatedRect` itself and by the `Effect` node's rounded clip/border/gradient
     * primitives (`pushRoundedClip`/`strokeRoundedRect`/`strokeEffectGradient`) so a rotated/scaled
     * Rectangle or Poster's effect stays aligned with its rotated/scaled content. Caller owns
     * `ctx.save()`/`ctx.restore()`.
     */
    private composeRotatedScale;
    doDrawClearedRect(rect: Rect): void;
    /**
     * Builds the rounded-rectangle path shared by every `Effect` clip/stroke/fill primitive below.
     * Always in the CURRENT (already-transformed) local frame — callers that need rotation/scale
     * compose it first via `composeRotatedScale`.
     */
    private beginRoundedPath;
    /**
     * Strokes a rounded-rectangle outline — used by the `Effect` node's `borderColor`/`borderWidth`
     * rendering. Corner radii follow `roundRect()`'s own order: [topLeft, topRight, bottomRight,
     * bottomLeft] (`nodes/Effect.ts`'s `normalizeBorderRadius` remaps Roku's clockwise-from-top-right
     * order into this one).
     *
     * `pivotRect` is the CONTENT rect (for the rotate/scale pivot, matching `doDrawRotatedRect`'s
     * own convention) while `localRect` is the actual (typically larger, outset) geometry to
     * stroke, positioned relative to that same pivot — so the border rotates/scales as one rigid
     * unit with the content it surrounds, around the node's own `rotation`/`scale`/`center`.
     */
    strokeRoundedRect(pivotRect: Rect, localRect: Rect, radii: [number, number, number, number], lineWidth: number, rgba: number, opacity: number, rotation: number, center: number[], scaleX: number, scaleY: number): void;
    /**
     * Fills a rounded-rectangle area with a linear/radial gradient — used by the `Effect` node's
     * `gradientFillContent`. Confined to the rounded path via a clip, so it never bleeds past the
     * corners it is meant to respect. Always called from inside an already-transformed frame (the
     * `pushRoundedClip` bracket for the same node), so `rect` is already local — no rotation/scale
     * params here; see `strokeEffectGradient` for the border's self-contained equivalent.
     */
    fillEffectGradient(rect: Rect, radii: [number, number, number, number], style: "linear" | "radial", colors: number[], stops: number[], angleDeg: number, centre: [number, number], radius: [number, number], opacity: number): void;
    /**
     * Strokes a rounded-rectangle outline with a gradient instead of a flat color
     * (`gradientFillBorder`). See `strokeRoundedRect` for the `pivotRect`/`localRect` split.
     */
    strokeEffectGradient(pivotRect: Rect, localRect: Rect, radii: [number, number, number, number], lineWidth: number, style: "linear" | "radial", colors: number[], stops: number[], angleDeg: number, centre: [number, number], radius: [number, number], opacity: number, rotation: number, center: number[], scaleX: number, scaleY: number): void;
    /**
     * Builds the `CanvasGradient` shared by `fillEffectGradient`/`strokeEffectGradient`.
     *
     * Radial: `CanvasGradient`'s radial gradient is a circle, but `Effect.gradientRadius` is a
     * `vector2d` (independent x/y radii). Approximated as a circle sized to the LARGER of the two
     * requested radii, rather than an elliptical transform — a transform-based ellipse needs the
     * fill to overshoot the transformed clip by an amount that depends on the x/y ratio, which is
     * easy to get wrong (under-fill leaves a gap, over-fill wastes a large `fillRect`); a circle
     * sized to the larger radius always fully covers the node and never leaves a gap. Not
     * device-measured — no OS 16.0 device is available to compare against.
     */
    private buildEffectGradient;
    doDrawText(text: string, x: number, y: number, rgba: number, opacity: number, font: RoFont): void;
    doDrawRotatedText(text: string, x: number, y: number, rgba: number, opacity: number, font: RoFont, rotation: number): void;
    /**
     * Saves the current drawing context state and applies a rectangular clipping region.
     * Subsequent drawing operations will be limited to this rectangle.
     * Must be paired with a call to popClip().
     * @param rect The clipping rectangle in the current coordinate system.
     */
    pushClip(rect: Rect): void;
    /**
     * Saves the current drawing context state and applies a rounded-rectangle clipping region —
     * used by the `Effect` node's `borderRadius`. Shares `pushClip()`'s `clipDepth` counter, so
     * `popClip()`/`resetClips()` unwind it identically regardless of which push method built the
     * path. Corner radii follow `roundRect()`'s own order: [topLeft, topRight, bottomRight,
     * bottomLeft] (`nodes/Effect.ts`'s `normalizeBorderRadius` remaps Roku's clockwise-from-top-right
     * order into this one).
     *
     * Composes the same rotate/scale-around-pivot bracket `doDrawRotatedRect` uses (see
     * `composeRotatedScale`) before clipping, so content drawn afterward at local `(0, 0,
     * rect.width, rect.height)` — rather than re-applying its own rotation/scale — stays inside a
     * clip that rotates/scales together with it, keeping a rotated/scaled node's rounded corners
     * aligned with its rotated/scaled content.
     * @param rect The clipping rectangle, in the node's own (pre-rotation/scale) coordinate system.
     * @param radii Corner radii, in `roundRect()` order.
     * @param rotation Radians to rotate around `center`, matching `doDrawRotatedRect`.
     * @param center Rotation pivot (`getScaleRotateCenter()`), relative to `rect.x/y`.
     * @param scaleX Horizontal scale around `rect.x/y`, matching `doDrawRotatedRect`.
     * @param scaleY Vertical scale around `rect.x/y`, matching `doDrawRotatedRect`.
     */
    pushRoundedClip(rect: Rect, radii: [number, number, number, number], rotation: number, center: number[], scaleX: number, scaleY: number): void;
    /**
     * Restores the drawing context state that was saved by the corresponding pushClip() call,
     * effectively removing the last applied clipping region.
     */
    popClip(): void;
    /**
     * Unwinds any clipping regions (and `pushScaleFrame` frames) still active, restoring the context
     * to its unclipped, untransformed state.
     *
     * `pushClip` is `ctx.save()` and `popClip` is `ctx.restore()`, so an unbalanced pair is not a
     * transient glitch: the canvas keeps the stale clip for the rest of its life, and every later
     * frame draws inside it. Render code brackets its own clips with try/finally, but an error
     * escaping from arbitrary BrightScript (an item component's `init()`, a field observer) can
     * still unwind past a bracket that has not been reached yet. Called from a `finally` around the
     * per-frame paint so one bad frame cannot poison the next.
     */
    resetClips(): void;
    /** Depth of the active clip stack. Exposed for the frame-level balance check and tests. */
    getClipDepth(): number;
    /**
     * Applies a division-free scale-around-pivot bracket: translate(pivot) -> scale -> translate(-pivot).
     * `pivotX`/`pivotY` are in the node's local (pre-canvas-origin) coordinate space - the same
     * convention every doDrawRotated* method uses - so this adds `this.component.x/y` internally.
     *
     * Mathematically an exact no-op at scale [1,1] for any pivot, so callers may compute the pivot
     * from whatever origin/scaleRotateCenter is convenient without perturbing the common, unscaled
     * case. Never divides by scale, so scale [0,0] just collapses everything drawn inside the
     * bracket to the pivot point rather than risking a NaN/Infinity translate.
     *
     * Kept independent of the clip stack: this only ever brackets a synchronous, JS-only draw call
     * with a try/finally around it (no BrightScript runs in between), so there's no equivalent of
     * the cross-frame clip leak that `resetClips()` guards against. A scale that brackets code which
     * can push clips or run BrightScript must use `pushScaleFrame` instead.
     *
     * @returns Whether a transform was pushed (false at scale [1,1] - caller can skip popScale()).
     */
    pushScale(pivotX: number, pivotY: number, scaleX: number, scaleY: number): boolean;
    /** Pairs with a `pushScale()` call that returned true. */
    popScale(): void;
    /**
     * Opens a scale-around-pivot frame that stays on the canvas while a whole subtree draws inside
     * it: a SceneGraph `Group`'s `scale` applied to its children. Same transform as `pushScale`, but
     * the code inside runs app BrightScript (item `init()`, observers) and pushes clips of its own,
     * so the frame is an entry on the clip stack: `popScaleFrame` first unwinds any clip left open
     * inside it (otherwise its `ctx.restore()` would pop that clip and leave the scale on the
     * canvas for every later sibling), and `resetClips()` unwinds a frame that never got popped.
     *
     * @returns The depth to hand back to `popScaleFrame`, or -1 when nothing was pushed (scale [1,1]).
     */
    pushScaleFrame(pivotX: number, pivotY: number, scaleX: number, scaleY: number): number;
    /**
     * Opens a frame that draws in the canvas's untransformed (screen) coordinates, discarding every
     * enclosing scale frame: a SceneGraph node with `inheritParentTransform` false. Clips already
     * pushed stay in force, since a canvas clip is fixed in device space when it is set. Same clip-stack
     * entry as `pushScaleFrame`; close it with `popScaleFrame`.
     *
     * @returns The depth to hand back to `popScaleFrame`.
     */
    pushTransformReset(): number;
    /** Records a frame just saved on the context as a clip-stack entry; returns its depth. */
    private enterFrame;
    /**
     * Closes the frame `pushScaleFrame` or `pushTransformReset` returned `depth` for, with every clip
     * still open inside it.
     */
    popScaleFrame(depth: number): void;
    drawNinePatch(bitmap: RoBitmap, rect: Rect, rgba?: number, opacity?: number): void;
    /** Clear the bitmap, and fill with the specified RGBA color */
    readonly clear: Callable;
    /** Draw the source object, where src is an roBitmap or an roRegion object, at position x,y */
    readonly drawObject: Callable;
    /** Draw the source object at position x,y rotated by angle theta degrees. */
    readonly drawRotatedObject: Callable;
    /** Draw the source object, at position x,y, scaled horizontally by scaleX and vertically by scaleY. */
    readonly drawScaledObject: Callable;
    /** Draw the source object, at position x,y, rotated by theta and scaled horizontally by scaleX and vertically by scaleY. */
    readonly drawTransformedObject: Callable;
    /** Draw a line from (xStart, yStart) to (xEnd, yEnd) with RGBA color */
    readonly drawLine: Callable;
    /** Draws a point at (x,y) with the given size and RGBA color */
    readonly drawPoint: Callable;
    /** Fill the specified rectangle from left (x), top (y) to right (x + width), bottom (y + height) with the RGBA color */
    readonly drawRect: Callable;
    /** Draws the text at position (x,y) using the specified RGBA color and roFont font object. */
    readonly drawText: Callable;
    /** Realize the bitmap by finishing all queued draw calls. */
    readonly finish: Callable;
    /** Returns true if alpha blending is enabled */
    readonly getAlphaEnable: Callable;
    /** If enable is true, do alpha blending when this bitmap is the destination */
    readonly setAlphaEnable: Callable;
    /** Return the width of the screen/bitmap/region. */
    readonly getWidth: Callable;
    /** Return the height of the screen/bitmap/region. */
    readonly getHeight: Callable;
    /** Returns an roByteArray representing the RGBA pixel values for the rectangle described by the parameters. */
    readonly getByteArray: Callable;
    /** Returns an roByteArray object containing PNG image data for the specified area of the bitmap. */
    readonly getPng: Callable;
    /** Reads back the RGBA pixel data for a rectangle, offset by the component's origin. */
    private getImageDataRect;
}
export interface BrsDraw2D {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    scaleMode: number;
    clearCanvas(rgba: number): void;
    getContext(): BrsCanvasContext2D;
    getCanvas(): BrsCanvas;
    getRgbaCanvas(rgba: number): BrsCanvas;
    setCanvasAlpha(alphaEnable: boolean): void;
    getCanvasAlpha(): boolean;
    /** Whether Clear()/the draw functions may modify this surface (see `roTextureRequest.SetDrawable`). */
    isDrawable(): boolean;
    /**
     * `alpha` is the blit transparency when it must be carried SEPARATELY from `rgba` — an untinted draw
     * at a reduced opacity has no color to pack an alpha byte into.
     *
     * It is the FINAL blit alpha, not an extra factor: when given, it REPLACES the one `rgba`'s low byte
     * would imply rather than multiplying with it. Callers that have both must fold them together first
     * (that is what `resolveBlitStyle` does), or the color's transparency is silently dropped. Omit it to
     * derive the alpha from `rgba`.
     */
    drawImage(object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number): boolean;
    makeDirty(): void;
    finishDraw(): void;
}
export declare class DrawOffset {
    x: number;
    y: number;
}
export declare function getDrawOffset(object: BrsDraw2D | RoCompositor): DrawOffset;
export declare class Dimensions {
    width: number;
    height: number;
    constructor(width: number, height: number);
}
export declare function getDimensions(object: BrsDraw2D | RoCompositor | BrsCanvas): Dimensions;
export declare function drawObjectToComponent(component: BrsDraw2D | RoCompositor, object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number, scaleMode?: number): boolean;
export declare function drawBitmapOnBitmap(source: RoBitmap, destiny: RoBitmap, scaleMode?: number): void;
export declare function drawImageToContext(ctx: BrsCanvasContext2D, image: BrsCanvas, alphaEnable: boolean, x: number, y: number): boolean;
export declare function drawRotatedObject(component: BrsDraw2D, object: BrsComponent, x: number, y: number, angle: number, rgba?: number): boolean;
export declare function createNewCanvas(width: number, height: number): OffscreenCanvas;
export declare function releaseCanvas(canvas: BrsCanvas): void;
export declare function drawImageAtPos(image: BrsCanvas, ctx: BrsCanvasContext2D, x: number, y: number): void;
export declare function putImageAtPos(imageData: BrsImageData, ctx: BrsCanvasContext2D, x: number, y: number): void;
export declare function rgbaIntToHex(rgba: number, alpha?: boolean): string;
export declare function rgbaToTransparent(rgba: number): number;
export declare function rgbaToOpaque(rgba: number): number;
export declare function RectRect(rect1: Rect, rect2: Rect): boolean;
export declare function RectCircle(rect: Rect, circle: Circle): boolean;
export declare function CircleCircle(circle1: Circle, circle2: Circle): boolean;
/**
 * Blits a scaled sub-region of a source canvas onto a destination context, handling the
 * OffscreenCanvas (browser) vs node `Canvas` type guards in one place so callers in other
 * bundles don't have to duplicate them.
 */
export declare function drawCanvasRegion(ctx: BrsCanvasContext2D, image: BrsCanvas, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): void;
