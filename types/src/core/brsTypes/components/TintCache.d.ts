import { BrsCanvas, BrsCanvasContext2D } from "../interfaces/IfDraw2D";
/**
 * Advances the cache clock and, once `IDLE_MS` has passed since the last sweep, releases idle copies.
 * Runs on every message-loop pass (`RoMessagePort`), so copies an app stopped drawing with are freed
 * even when nothing is drawn.
 */
export declare function sweepIdleTints(now?: number): void;
/**
 * Tinted copies of one surface (an `roBitmap` or `roAnimatedImage` canvas), keyed by the blend color's RGB.
 * The alpha byte is not part of the key: it is the blit's transparency, applied when the copy is drawn.
 *
 * Every surface may keep one copy, so a surface always drawn with the same tint never re-tints. Further
 * copies are made only for a tint used a second time, stay within the per-surface and global budgets, and
 * are released after `IDLE_MS` without use. A tint that gets no copy is painted into a scratch canvas, which
 * becomes the tint's copy when it is drawn again before another tint takes it.
 * The surface's pixels are kept between tints only while it is painted with two tints between changes.
 */
export declare class TintCache {
    private readonly surface;
    private readonly context;
    private readonly entries;
    private readonly misses;
    private scratch?;
    /** The tint the scratch canvas holds, and the epoch it was painted in. */
    private scratchKey;
    private scratchEpoch;
    private scratchUsed;
    /** The surface's pixels, kept for a surface tinted several ways so each tint skips the read-back. */
    private source?;
    private epoch;
    /** Set by `markStale` when the surface changed; the next `get` moves to a new epoch. */
    private stale;
    /** Tints painted from the surface's pixels since it last changed. */
    private paints;
    /** Whether the surface was painted with two tints before it last changed; keeps `source` if so. */
    private multiTint;
    private lastUsed;
    /** This cache's share of `heldPixels`. */
    private held;
    constructor(surface: BrsCanvas, context: BrsCanvasContext2D);
    /** Returns the surface multiplied by `rgba`'s RGB. */
    get(rgba: number): BrsCanvas;
    /** Marks every copy stale: the surface's pixels or size changed. */
    markStale(): void;
    /** Releases every canvas the cache holds. */
    release(): void;
    /** Releases copies, the scratch canvas and the kept pixels unused for `IDLE_MS`, keeping the latest copy. */
    trim(now: number): void;
    private get pixels();
    private get capacity();
    /** Returns the scratch canvas, already painted with `key`, keeping it as that tint's copy if one fits. */
    private reuseScratch;
    /** Moves to a new epoch, so every copy repaints before it is used again. */
    private refresh;
    /**
     * Picks the canvas for a tint that has no copy: the first copy, a stale copy, a new copy while the
     * budgets allow and the tint was missed before, an idle copy, the scratch canvas while the global
     * budget allows it, or else the least recently used copy.
     */
    private claim;
    private blank;
    private add;
    private rekey;
    /** The key of the least recently used entry that matches, if any. */
    private oldest;
    /** Records a miss for `key`, reporting whether it had one already. */
    private missedBefore;
    /** Updates this cache's share of `heldPixels` and its place in the sweep. */
    private account;
    private paint;
    /**
     * The surface's pixels and the image to write the tint into: the same image, read back, or the kept
     * pixels and a new image. Reading back is the expensive part on a GPU-backed canvas, so a surface
     * tinted several ways keeps its pixels until it changes.
     */
    private pixelsToTint;
}
