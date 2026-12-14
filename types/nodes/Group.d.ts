import { AAMember, Interpreter, BrsType, RoAnimatedImage, RoBitmap, RoFont, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import type { Label } from "./Label";
import type { Poster } from "./Poster";
import type { Rectangle } from "./Rectangle";
import type { ScrollingLabel } from "./ScrollingLabel";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
import { SceneMap } from "../SGUtil";
export declare class Group extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly sceneRect: Rect;
    protected resolution: string;
    private cachedLines;
    private cachedHeight;
    private _isDirty;
    /**
     * The (origin, angle, opacity, scene map) context of this node's last completed layout pass. A
     * pruned refresh may skip the subtree only when the incoming context matches EXACTLY (float
     * equality): a moved/rotated/scaled/faded ancestor changes the context of every descendant,
     * which re-renders them even though their own fields never changed.
     */
    private lastLayoutContext?;
    /**
     * `sgRoot.sceneMap` as of this node's last render: the ancestors' scale, which maps the
     * coordinates this node draws in (its parent's local units) to `rectToScene`.
     */
    protected sceneMap: SceneMap;
    /**
     * The rotation inherited from the ancestors (`renderNode`'s `angle`) as of this node's last
     * render. The node's own rotation is `rotation - inheritedAngle` for whatever `rotation` it
     * draws at, and it places its pivot through this angle (`pivotAnchor`).
     */
    private inheritedAngle;
    /**
     * True while this node renders children (or grid items, which are parented to it) whose rects it
     * re-derives its own `rectToParent`/`rectToScene` over right after (`updateContainerBounds`,
     * `updateBoundingRects`), so a child's `updateParentRects` only needs to union into `rectLocal`.
     * Reset by the `renderNode` template.
     */
    protected rederivesBounds: boolean;
    /**
     * The translation, scale, own rotation and pivot `placeLocalRect` last placed this node with,
     * from then until its next render starts: a child's `updateParentRects` takes its rect into this
     * node's parent space with them instead of reading the fields again for every child.
     */
    private placedTrans?;
    private placedScale;
    private placedRotation;
    private placedCenter;
    /** Where `placeLocalRect` anchored this node in its scene units; current while `placedTrans` is. */
    private placedAnchor;
    /** `isTransformDetached()` as of this node's current render, read once by the `renderNode` template. */
    private detached;
    /** The origin, angle and scene map a detached node would have drawn under, from its last render. */
    private detachedFrom;
    /** @internal Number of non-skipped render passes this node has run; exposed for pruning tests. */
    layoutPassCount: number;
    get isDirty(): boolean;
    /**
     * Dirtying a node also marks its subtree stale for the pruned layout refresh: ~65 sites set
     * `isDirty = true` directly (bypassing `makeDirty`), and each represents render-relevant state
     * the next layout pass must see. Routing the stale mark through this setter keeps the pruning
     * invariant without auditing every site. Clearing (`false`) leaves the stale mark alone —
     * `subtreeStale` is cleared only at the start of the node's own layout pass.
     */
    set isDirty(value: boolean);
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    setValueSilent(fieldName: string, value: BrsType): void;
    getDimensions(): {
        width: number;
        height: number;
    };
    isVisible(): boolean;
    protected addPoster(uri: string, translation: number[], width?: number, height?: number, noScaling?: boolean): Poster;
    protected addLabel(colorField: string, translation: number[], width?: number, height?: number, fontSize?: number, vertAlign?: string, horizAlign?: string, wrap?: boolean): Label;
    protected addScrollingLabel(colorField: string, translation: number[], maxWidth?: number, height?: number, systemFont?: string, vertAlign?: string, horizAlign?: string, speed?: number, repeat?: number): ScrollingLabel;
    protected addRectangle(colorField: string, translation: number[], width?: number, height?: number): Rectangle;
    /**
     * @param scale This node's own scale field, if the caller already fetched it (avoids a second
     * `getValueJS` lookup on this hot render-path method, e.g. a caller that also needs `scale` for
     * `withScale`); fetched here when omitted.
     */
    protected getTranslation(scale?: number[]): number[];
    setTranslation(translation: number[]): void;
    setTranslationOffset(x?: number, y?: number): void;
    setTranslationX(x: number): void;
    setTranslationY(y: number): void;
    protected getRotation(): number;
    protected getScaleRotateCenter(): number[];
    protected getOpacity(): number;
    /**
     * The scale this node's own draw helpers (`drawImage`, `drawText`, `drawTextWrap`) apply when the
     * caller passes none: the node's `scale` field. A node that draws its content inside a scale
     * frame (`withScaleFrame`, the ArrayGrid family) overrides this with `[1, 1]` so the scale is not
     * applied twice.
     */
    protected contentScale(): number[];
    /**
     * The screen (`sceneRect`) in the coordinates this node draws in right now. Under a scale frame
     * (`withScaleFrame`: an ancestor's scale, or a grid's own) the screen spans more or fewer local
     * units, so a node that stops placing items at the screen edge must test against this.
     */
    protected visibleSceneRect(): Rect;
    /**
     * The rect to hand a draw that turns around `x + scale * scaleRotateCenter` (`doDrawRotatedRect`,
     * `doDrawRotatedBitmap`, the Effect clip), given `rect` at the draw translation: moved to the
     * pivot anchor (`SGUtil.pivotAnchor`) under an inherited rotation `angle`, and a copy whenever a
     * scaled `drawImage` would write its drawn size back into it. `rect` itself stays the box for
     * `updateBoundingRects`. A node that places its content from `drawTrans` instead (text, grid
     * items) needs neither.
     */
    protected getPivotDrawRect(rect: Rect, angle: number, scale: number[], center?: number[]): Rect;
    /**
     * Brackets `draw` with `IfDraw2D.pushScale`/`popScale` around the pivot `(x, y)` when `scale`
     * isn't the default `[1,1]` — the shared shape behind `drawText`'s single draw call and
     * `drawTextWrap`'s per-line loop (pushed once for the whole block, not per line). Takes raw
     * coordinates rather than a `Rect` since only the pivot position is ever needed: a caller whose
     * own rect gets mutated before drawing (SimpleLabel's horizOrigin/vertOrigin alignment) can pass
     * its captured pivot directly instead of packaging a throwaway `Rect` around it.
     */
    protected withScale(draw2D: IfDraw2D | undefined, x: number, y: number, scale: number[], draw: () => void): void;
    protected drawText(fullText: string, font: BrsType, color: number, opacity: number, rect: Rect, horizAlign: string, vertAlign: string, rotation: number, draw2D?: IfDraw2D, ellipsis?: string, index?: number, scale?: number[]): MeasuredText;
    protected drawTextWrap(text: string, font: BrsType, color: number, opacity: number, rect: Rect, horizAlign: string, vertAlign: string, rotation: number, ellipsis?: string, numLines?: number, maxLines?: number, lineSpacing?: number, displayPartialLines?: boolean, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
    private refreshLines;
    private checkEllipsis;
    protected breakTextIntoLines(text: string, font: RoFont, width: number): MeasuredText[];
    protected breakLongWord(word: string, font: RoFont, width: number): string[];
    protected ellipsizeLine(line: string, font: RoFont, width: number, ellipsis: string): string;
    /**
     * Draws `bitmap` stretched to `rect` (its natural size on a 0 extent), scaled by `scale` and
     * turned by `rotation` around `rect + scale * scaleRotateCenter`. A rotated node must pass a
     * rect at its pivot anchor (`getPivotDrawRect`). Writes the drawn (scaled) size back into `rect`.
     * @param scale The scale to draw at; `contentScale()` when omitted.
     * @param smooth Whether a stretched draw is filtered; off keeps a small 9-patch's 1px edges from
     * blending into its stretched center.
     */
    protected drawImage(bitmap: RoBitmap | RoAnimatedImage, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, rgba?: number, scale?: number[], smooth?: boolean): Rect;
    /**
     * Records a measured size in all three coordinate-space rects, not just rectLocal.
     * Used by label getMeasured() implementations: a component sizing itself from a detached
     * label's boundingRect() (parent space) can query before any render pass reaches the label,
     * and mid-render getBoundingRect's measuring fallback is skipped when rectLocal is already
     * non-zero — so the measure must land in every space rather than leave a stale zero
     * rectToParent/rectToScene. Width/height are translation-invariant; the true origins are
     * recomputed when a render pass reaches the node in renderNode.
     */
    protected setMeasuredBoundingRects(width: number, height: number): void;
    /**
     * Sets the node's three rects from `drawRect`, the box the node covers in its own UNSCALED units,
     * placed at its draw translation (`getDrawTranslation`, plus any outset such as a grid's focus
     * margins). `rectLocal` is that box relative to the node's origin; `rectToParent` and
     * `rectToScene` take it through the node's own translation, scale and rotation around
     * `scaleRotateCenter` (and the ancestors' transform, for the scene).
     *
     * DEVICE-MEASURED (Roku OS 15.3, probe `test/simulator/probes/group-scale-probe` R2/R3): a
     * 200x200 Rectangle or Poster scaled 0.5 reports localBoundingRect {0,0,200,200} and a 100x100
     * boundingRect, with or without a child that covers it; a LabelList scaled 0.5 at x=500 with a
     * -36 focus outset reports boundingRect x=482.
     *
     * @param rotation The rotation the node draws at: the inherited angle plus its own, or the
     * inherited one alone for a node type that ignores its own.
     * @param scale See `getTranslation`'s `scale` param — threaded through to avoid a re-fetch.
     */
    protected updateBoundingRects(drawRect: Rect, origin: number[], rotation: number, scale?: number[]): void;
    /**
     * Derives `rectToParent`/`rectToScene` from `rectLocal`: through the node's translation, scale
     * and own rotation for the parent, and its draw translation, scale and full `rotation` for the
     * scene, both turning around `scaleRotateCenter`.
     */
    private placeLocalRect;
    /**
     * Unions this node's rects into its parent's. `rectToParent` is in the parent's local space,
     * so it reaches the parent's own parent through the parent's translation, scale and rotation;
     * `rectToScene` is already in scene space.
     */
    protected updateParentRects(origin: number[], angle: number): void;
    /**
     * DEVICE-MEASURED (Roku OS 16, probe `test/simulator/probes/group-scale-probe` page 3): a node
     * with `inheritParentTransform` false reports its local rect as its parent and scene rects,
     * whatever its own translation, scale or rotation; and a node under such an ancestor reports its
     * scene rect as if no ancestor were detached. The rects the node is drawn with stay in
     * `rectToParent`/`rectToScene`, which layout and `renderTracking` keep using.
     */
    getBoundingRect(type: string, interpreter?: Interpreter): Rect;
    /**
     * This node's drawn scene rect taken through the context each detached ancestor was entered with,
     * innermost first; `undefined` without a detached ancestor, as `rectToScene` already holds that.
     */
    private sceneRectThroughDetachedAncestors;
    /** The rect a detached node reports and its parent unions: its local rect, empty at its origin if unset. */
    private detachedRect;
    handleKey(key: string, press: boolean): boolean;
    /**
     * Render entry point for every node. This is a TEMPLATE METHOD and should not be overridden —
     * node types implement `renderNodeContent` instead, and this wrapper applies the node's own
     * `clippingRect` around it.
     *
     * The clip lives here rather than inside each node's body because `clippingRect` is declared on
     * `Group` and inherited by every renderable node, and per the SceneGraph reference it limits
     * "all drawing by this node AND its children" — so it has to bracket the node's own geometry,
     * not just the child traversal. Doing it in the parent's `renderChildren` instead would miss the
     * eight call sites that render a child directly (PanelSet's ordered panels, the grid/list item
     * renderers, TargetGroup) and both `RoSGScreen` entry points (Scene and Dialog are painted via
     * `paintNode`, with no parent traversal above them).
     *
     * Measurement/layout passes stay unclipped: `pushClippingRect` no-ops without a `draw2D`.
     */
    renderNode(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Whether `inheritParentTransform` is false. DEVICE-MEASURED (Roku OS 16, probe
     * `test/simulator/probes/group-scale-probe` S7 and page 3): the node then draws in scene space
     * with only its own translation, scale, rotation and `clippingRect`, and its children draw
     * relative to it. An ancestor's `clippingRect` still applies, and opacity is still inherited.
     */
    protected isTransformDetached(): boolean;
    /** Renders this node as if it were the root of the scene: no inherited translation, angle or scale. */
    private renderDetached;
    /** The body of the `renderNode` template, under the transform context the node draws in. */
    private renderInContext;
    /**
     * Runs before the node's draw translation is computed, for node types that must settle their own
     * position first. Default is a no-op; `StandardDialog` overrides it because its layout assigns
     * its OWN translation, which the clip position then has to be derived from.
     */
    protected prepareRender(draw2D?: IfDraw2D): void;
    /**
     * `rect`, in this node's own coordinates, in its parent's: through its translation, scale and
     * rotation around `scaleRotateCenter`. A detached node reports its own coordinates as its parent's.
     */
    protected localRectToParent(rect: Rect): Rect;
    /** Rotation is ignored, as the sub part rects are re-expressed by translation only. */
    protected sceneUnitsTo(local: boolean): [number, number];
    /**
     * This node's draw translation: its own translation composed with the parent-space `origin`,
     * rotated by any inherited angle.
     *
     * Every node must position its own drawing through this method, so the clip `renderNode` pushes
     * can never drift from where the node actually paints.
     *
     * DEVICE-MEASURED (Streaming Stick, Roku OS 15.2; probe `test/simulator/probes/layout-measure-probe`, case `R`):
     * an inherited rotation rotates a child's own translation vector for EVERY node type. Two
     * identical hosts rotated 90° with a child translated [100, 0] put the child at the same rotated
     * position whether that child was a `Group` or a `Rectangle`. The engine used to rotate for 18
     * renderable types but not for `Group` or the keyboard/text-entry containers — a split that
     * looked accidental (#1133 preserved it pending exactly this measurement) and placed a container's
     * children 100px off under a rotated ancestor.
     *
     * The result is the node's unrotated local origin, which is where content placed from it (text,
     * grid items) belongs as long as the node has no rotation of its own. DEVICE-MEASURED (Roku OS
     * 15.3, probe `test/simulator/probes/group-scale-probe` R1): a 200x40 Label, Rectangle or Group
     * with `scaleRotateCenter` [100,20] inside a Group rotated 90° all cover the same
     * {T.x, T.y - 200, 40, 200}: without its own rotation or scale, the pivot does not move a node.
     * A draw that turns around `x + scale * center` starts from `getPivotDrawRect` instead.
     *
     * @param scale See `getTranslation`'s `scale` param — threaded through to avoid a re-fetch.
     */
    protected getDrawTranslation(origin: number[], angle: number, scale?: number[]): number[];
    /**
     * Renders the children in this node's local coordinate system. `origin` is this node's draw
     * translation and `angle` the rotation it draws at. The children start at the node's local
     * origin: `origin` turned around the pivot by the node's own rotation. The node's own `scale` is
     * applied there once, as a scale frame (`withScaleFrame`), so descendants keep drawing in local
     * units (sizes, layout spacing, text) and only their scene rects go through `sgRoot.sceneMap`.
     *
     * DEVICE-MEASURED (Roku OS 16, probe `test/simulator/probes/group-scale-probe`): a child of a
     * Group scaled 0.5 keeps localBoundingRect/boundingRect in unscaled local units ({0,0,64,64} /
     * {20,10,64,64}) while its sceneBoundingRect is halved; a LayoutGroup under that Group spaces its
     * items 60 apart, as when unscaled; a 20x20 child of a Rectangle rotated 45° around [50,50]
     * inside a Group rotated 90° covers {1436,92,28,28}. A non-uniform scale under a rotation is
     * approximated (scale applied after rotation).
     *
     * Node types that place their children themselves override `renderChildNodes`, never this, so
     * the frame still applies (PanelSet, PosterGridItem).
     *
     * @param scale See `getTranslation`'s `scale` param — threaded through to avoid a re-fetch.
     */
    renderChildren(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): void;
    /** Renders the children at `origin` (their local origin), inside the frame `renderChildren` opened. */
    protected renderChildNodes(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Runs `draw` with `scale` applied around `pivot` to everything it draws: as a canvas transform
     * (`IfDraw2D.pushScaleFrame`) and as the scene map that bounding rects go through. Runs it
     * directly at scale [1,1]. Used for a node's children and for node types that draw their own
     * items at `pivot`-relative positions (ArrayGrid family, TargetGroup).
     */
    protected withScaleFrame(pivot: number[], scale: number[], draw2D: IfDraw2D | undefined, draw: () => void): void;
    /**
     * The node's actual rendering. Override this (never `renderNode`) in a derived node type.
     */
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Applies this node's `clippingRect`, limiting where the node and its children may draw. Pushed
     * by the `renderNode` template so it brackets the node's OWN geometry as well as its children,
     * per the reference ("all drawing by this node and its children").
     * The rect is in the node's local coordinate system (per the SceneGraph reference), so it is
     * placed by the node's draw translation, own scale and rotation (as its axis-aligned bounding
     * box) before being pushed; ancestor scale is already on the canvas. An
     * empty rect (width or height ≤ 0, the default `[0,0,0,0]`) disables clipping. Clipping is only
     * applied on a real draw pass (`draw2D` present); a measurement/layout pass (no draw target)
     * must remain unclipped so hidden-UI bounding rects still compute. The canvas clip intersects
     * any already-active clip, so nested/ancestor `clippingRect`s compose and stay bounded by the
     * screen. Returns whether a clip was pushed (caller must `popClip()` when true).
     */
    protected pushClippingRect(origin: number[], angle: number, draw2D?: IfDraw2D): boolean;
    /**
     * A container's parent and scene rects are its local union (children's `boundingRect`s) taken
     * through its own scale and rotation. DEVICE-MEASURED (Roku OS 16, probe
     * `test/simulator/probes/group-scale-probe`): a Group at [100,100] scaled 0.5 around a child at
     * [20,10] reports localBoundingRect {20,10,64,64} and boundingRect {110,105,32,32}; a Group
     * rotated 90° reports the bounding box of its rotated local rect.
     */
    private updateContainerBounds;
    protected nodeRenderingDone(origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Whether a pruned layout refresh may skip this settled subtree (docs/scenegraph-layout-passes.md).
     * Active only during `refreshLayoutFromRoot`'s pruned pass (`sgRoot.pruneLayout`), never on
     * paint. A subtree is skippable when nothing in it was written since its last layout pass
     * (`subtreeStale` false — sound because layout passes are pure) AND the incoming
     * origin/angle/opacity match the context that pass ran under. A skipped child must still hand
     * its cached rect up: `updateBoundingRects` resets the parent's rects at the start of the
     * parent's pass and rebuilds them from child unions, so skipping without contributing would
     * make every ancestor's bounds come out short (a vertical LayoutGroup reporting one child's
     * height instead of the stack's — MidRenderParentMeasure).
     */
    private skipSettledLayout;
    /**
     * Whether renderNode must skip this node. Invisible nodes are skipped during frame draws
     * (draw2D present). A layout/measurement pass (no draw target — e.g. getBoundingRect's
     * refresh render) still traverses invisible plain containers so that nodes inside a hidden
     * ancestor get their bounding rects computed: on Roku, layout and bounding rects are
     * independent of visibility, and apps commonly measure UI before showing it (a component
     * built while an ancestor screen group is still hidden, then centered via boundingRect()).
     * Renderable/complex nodes (Poster, Label, ArrayGrid, …) keep their own hard skip when
     * invisible so hidden UI does not load textures or create item components.
     */
    protected skipRender(draw2D?: IfDraw2D): boolean;
    /**
     * Runs on layout passes too (not gated on `isPaintPass`): tracking is a deterministic
     * function of layout state (rects + visibility), the write only fires on a genuine change,
     * and HiddenMeasure pins that a bounding-rect refresh reports "none" for UI measured under a
     * hidden ancestor. That keeps layout passes idempotent without freezing tracking between
     * frames.
     */
    protected updateRenderTracking(invisible: boolean): void;
}
//# sourceMappingURL=Group.d.ts.map