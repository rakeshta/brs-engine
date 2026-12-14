import { Rect, RoAssociativeArray } from "brs-engine";
import Long from "long";
/**
 * Determines if one rectangle is completely contained within another rectangle.
 * Both rectangles must have finite properties to be considered valid.
 * @param outer The rectangle that is expected to contain the other rectangle
 * @param inner The rectangle that is expected to be contained within the other rectangle
 * @returns "full" if inner is fully contained within outer, "partial" if inner is partially contained, or "none" if inner is not contained at all
 */
export declare function rectContainsRect(outer: Rect, inner: Rect): "none" | "full" | "partial";
/**
 * Calculates the bounding box of a rotated rectangle.
 * Rotates the rectangle around a specified center point.
 * @param rect Rectangle to rotate
 * @param rotation Rotation angle in radians
 * @param center Optional rotation center point [x, y] (defaults to top-left corner)
 * @returns New Rect representing the bounding box of the rotated rectangle
 */
export declare function rotateRect(rect: Rect, rotation: number, center?: number[]): Rect;
/**
 * Axis-aligned map from the coordinates a node draws in to scene (screen) coordinates:
 * `scene = s * v + b` per axis. Ancestor `scale` is applied once, as a canvas transform around each
 * scaled Group's children, so nodes keep drawing in their parent's local units and only their
 * scene-space bounding rects need this map.
 */
export interface SceneMap {
    sx: number;
    sy: number;
    bx: number;
    by: number;
}
export declare const IDENTITY_SCENE_MAP: SceneMap;
/** The default `scale` field value, for code that needs one without reading a field. Never mutated. */
export declare const UNIT_SCALE: number[];
/**
 * The map back from scene coordinates to the ones `map` maps from, or undefined when `map`
 * collapses an axis (scale 0: nothing to map back).
 */
export declare function invertSceneMap(map: SceneMap): SceneMap | undefined;
/** Composes `map` with an inner scale of `[sx, sy]` around the pivot `(px, py)`. */
export declare function composeSceneScale(map: SceneMap, px: number, py: number, sx: number, sy: number): SceneMap;
export declare function sameSceneMap(a: SceneMap, b: SceneMap): boolean;
/** Maps a rect through `map`, keeping a non-negative width/height under a negative scale. */
export declare function mapRectToScene(map: SceneMap, rect: Rect): Rect;
/**
 * Bounding box of a node-local rect placed in the space its node draws in: `anchor + scale * v`,
 * rotated by `rotation` around `anchor + scale * center`. `center` is the node's unscaled
 * `scaleRotateCenter`; `anchor` is its pivot-compensated translation (parent space) or draw
 * translation.
 */
export declare function transformLocalRect(rect: Rect, anchor: number[], scale: number[], rotation: number, center: number[]): Rect;
/**
 * The anchor that puts a node's pivot where an inherited rotation `angle` turns it. A node at draw
 * translation `drawTrans` (its unrotated local origin, `origin + R(angle) * translation`) has its
 * pivot at `drawTrans + R(angle)(scale * center)`. Draws that rotate around
 * `anchor + scale * center` must therefore start at `drawTrans + R(angle)(scale * center) -
 * scale * center`.
 */
export declare function pivotAnchor(drawTrans: number[], angle: number, scale: number[], center: number[]): number[];
/**
 * A rect from a corner and a signed extent: a negative width/height (a mirroring scale) moves x/y
 * to the new left/top edge and is made non-negative, so `unionRect`'s far-edge math keeps working.
 */
export declare function normalizedRect(x: number, y: number, width: number, height: number): Rect;
/**
 * Rotates a translation vector by a given angle.
 * @param translation Translation vector [x, y]
 * @param rotation Rotation angle in radians
 * @returns Rotated translation vector [x, y]
 */
export declare function rotateTranslation(translation: number[], rotation: number): number[];
/**
 * Merges two bounding rectangles into a single bounding box.
 * Returns a copy of valid rect if the other is invalid.
 * @param rectChild Child rectangle to merge
 * @param rectParent Parent rectangle to merge
 * @returns New Rect representing the union of both rectangles
 */
export declare function unionRect(rectChild: Rect, rectParent: Rect): {
    x: number;
    y: number;
    width: number;
    height: number;
};
/**
 * Applies a node's scale factor to a measured extent (width or height), normalizing a mirrored
 * (negative) scale to a non-negative magnitude — callers that assume a non-negative extent
 * (`unionRect`'s `x + width` far-edge math, a `width > 0` gate) need this rather than the raw,
 * possibly-negative product.
 * @param extent The unscaled width or height.
 * @param scale The matching scale component (`scale[0]` for width, `scale[1]` for height).
 * @returns The scaled, non-negative extent.
 */
export declare function scaledExtent(extent: number, scale: number): number;
/**
 * Converts a string representation of a number to a numeric value.
 * @param strNumber String representation of the number
 * @returns Numeric value of the string
 */
export declare function convertNumber(strNumber: string): number;
/**
 * Converts a string representation of a number to a Long value.
 * @param strNumber String representation of the number
 * @returns Long value or undefined if conversion fails
 */
export declare function convertLong(strNumber: string): Long | undefined;
/**
 * Converts a rect to the associative array BrightScript reads (bounding rects, `rect2D` fields): a
 * device stores every member as a Float, even a whole number.
 * @param rect Rect to convert
 * @returns Associative array with Float `x`, `y`, `width` and `height`
 */
export declare function rectToFloatAA(rect: Rect): RoAssociativeArray;
/**
 * Converts a hex color string to a number.
 * Handles various formats: #RRGGBB, 0xRRGGBB, &hRRGGBB.
 * Automatically adds FF alpha channel if not provided.
 * @param strColor Hex color string to convert
 * @returns Color as 32-bit integer (RRGGBBAA) or -1 if invalid
 */
export declare function convertHexColor(strColor: string): number;
/**
 * Resolves a SceneGraph blend-color field to a tint, or `undefined` for "no color blending".
 *
 * The `0xFFFFFFFF` these fields default to means exactly that per the reference (arraygrid.md,
 * poster.md: "If set to the default, 0xFFFFFFFF, no color blending will occur"). Multiplying by white
 * is a mathematical identity, so skipping it is spec-correct AND avoids `RoBitmap.getRgbaCanvas`'s
 * canvas allocation and full-surface pass per (bitmap, color) pair.
 *
 * A color field is not a clean channel, so every spelling the value can arrive in has to be accepted:
 *   `undefined`        - field unset, or `getValueJS` on an absent field
 *   `-1`               - what `convertHexColor("0xFFFFFFFF")` stores, because of its `| 0`. This is
 *                        the spelling that actually reaches production; it doubles as that function's
 *                        parse-failure sentinel and as `NodeFactory`'s "no declared default", and all
 *                        three want the same answer here.
 *   `0xffffffff`       - an unsigned read (`>>> 0`) or a hand-written literal
 *   `NaN` / non-number - a non-numeric value assigned to a `type: "color"` field
 *
 * NOT treated as the default: `0x7fffffff`, which is what `new Int32(0xFFFFFFFF)` clamps to. It is also a
 * legitimate opaque light-cyan (R=0x7F, G=0xFF, B=0xFF, A=0xFF), and no engine path produces the clamp —
 * `convertHexColor` and `Int32.fromString("&hFFFFFFFF")` both yield `-1`, so only an app passing the
 * decimal literal `4294967295` could hit it. Swallowing a real color to catch that is the wrong trade.
 *
 * Applied in the extension rather than in `IfDraw2D` because "the default means no blending" is a
 * SceneGraph *field* rule, not an ifDraw2D one — the BrightScript Callables map `BrsInvalid` to
 * `undefined`, so core already has a clean two-state world and no sentinel to resolve. Note the saving is
 * now purely cost, not pixels: `getRgbaCanvas` short-circuits an all-white tint to a copy, so
 * `drawObject(x, y, bmp, -1)` and an untinted draw are byte-identical (verified at source alpha 1 and
 * 0.5). What normalizing avoids is a white tinted copy in the bitmap's `TintCache`, which is shared by every
 * node drawing that bitmap.
 */
export declare function normalizeBlendColor(rgba: unknown): number | undefined;
/** A row-based grid's ifSGNodeBoundingRect sub part: the focused item, a row, or one cell. */
export type RowSubpart = {
    kind: "focus";
} | {
    kind: "row";
    row: number;
} | {
    kind: "cell";
    row: number;
    col: number;
};
/**
 * Parses a row-based grid's (RowList, ZoomRowList) sub-part id: `focusItem` / `focusIndicator`, `item<row>`
 * (the row) and `item<row>_<col>` (one cell, split on `_` before parsing). Undefined for any other id.
 */
export declare function parseRowSubpart(itemNumber: string): RowSubpart | undefined;
/**
 * Maps a row-based grid's cell sub part (`focusItem` / `focusIndicator` or `item<row>_<col>`) to its
 * rendered item component in `rowItemComps[row][col]`. Generic over the element type to avoid a
 * Group/Node import here (SGUtil is dependency-free). Undefined for a row, an out-of-range or a
 * not-yet-rendered cell.
 * @param itemNumber The sub-part identifier.
 * @param rowItemComps The grid's per-row component arrays.
 * @param focusIndex The focused row index.
 * @param rowFocus Per-row focused column indices.
 */
export declare function resolveRowItemSubpart<T>(itemNumber: string, rowItemComps: T[][], focusIndex: number, rowFocus: number[]): T | undefined;
/**
 * Maps a normalized fraction (clamped to 0..1) through a Roku Animation `easeFunction` curve. Unknown
 * names are linear. `piecewise` depends on per-node percentages, so `Animation` handles it itself.
 */
export declare function applyEase(t: number, ease: string): number;
/**
 * Modulo that never goes negative: wraps `value` into `[0, count)`, for an index or a fractional position.
 * @param value Value to wrap (may be negative or fractional).
 * @param count Size of the range; must be positive.
 */
export declare function positiveMod(value: number, count: number): number;
//# sourceMappingURL=SGUtil.d.ts.map