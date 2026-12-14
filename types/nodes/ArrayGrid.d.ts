import { AAMember, Interpreter, BrsType, IfDraw2D, Rect, RoBitmap } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { Node, UiChild } from "./Node";
import type { RoSGNode, SubRectSpace } from "../components/RoSGNode";
import { Field } from "./Field";
import { ContentNode } from "./ContentNode";
import { TransitionTick, UITransition } from "../SGTransition";
export declare enum FocusStyle {
    FixedFocusWrap = "fixedFocusWrap",
    FloatingFocus = "floatingFocus",
    FixedFocus = "fixedFocus"
}
/**
 * Resolves a raw focus-animation-style string (either axis: `vertFocusAnimationStyle` or
 * `horizFocusAnimationStyle`) to a canonical {@link FocusStyle}, or `undefined` when the value is
 * not recognized. Matching is case-insensitive.
 *
 * The abbreviated value `"fixed"` is accepted as an alias for `fixedFocus`: real apps set
 * `vertFocusAnimationStyle="fixed"` to mean non-wrapping fixed focus, and a device honors that
 * intent rather than keeping the field's previous (possibly `fixedFocusWrap`) value. Without this,
 * a grid whose default is `fixedFocusWrap` (MarkupGrid/PosterGrid) would keep wrapping and never let
 * an Up press at the top row bubble to a parent that moves focus elsewhere. `fixedFocus` is likewise
 * honored for the horizontal axis even though the reference's option table omits it — a real device
 * accepts it and pins the focused column at the grid's left edge.
 */
export declare function resolveFocusStyle(raw: string | undefined): FocusStyle | undefined;
export declare namespace ArrayGrid {
    type Metadata = {
        index: number;
        divider: boolean;
        sectionTitle: string;
    };
}
export declare const GridStepMs = 330;
export declare const GridWrapRowStepMs = 315;
export declare const GridHoldDelayMs = 530;
export type MotionAxis = "row" | "col";
type MotionCurve = "out" | "linear" | "rampIn";
/** One axis of a focus motion: rows are unwrapped (a wrap continues past the end), columns never wrap. */
type MotionSegment = {
    from: number;
    to: number;
    start: number;
    duration: number;
    curve: MotionCurve;
};
/** A list's or grid's in-flight focus motion. */
export type FocusMotion = {
    row: MotionSegment;
    col: MotionSegment;
    /** One key press received mid-step: the next step's target. */
    queued?: {
        row: number;
        col: number;
    };
    /** Both axes reached their target; the settle goes out on a later frame. */
    arrived: boolean;
    /** Floating focus: the visual top row when the motion began. */
    topFrom: number;
    /** Data-model index published as `itemFocused` when the motion settles. */
    contentIndex: number;
    /** Axes whose direction field still reads a direction (reset to "none" as each one finishes). */
    vertOpen: boolean;
    horizOpen: boolean;
    /** Axes that moved at all during this motion. */
    rowMoved: boolean;
    colMoved: boolean;
    /** A held key's motion is waiting at a cell for the repeat to start (see `onMotionPaused`). */
    paused: boolean;
    /** Focus came back mid-motion: the target item already has focus (see `publishMotionRegain`). */
    regained?: boolean;
};
export declare class ArrayGrid extends Group implements UITransition {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly dividerUri = "common:/images/dividerHorizontal.9.png";
    /**
     * The built-in footprint a list (LabelList, MarkupList) draws on its focused item while it doesn't
     * have the focus. Grids and row lists have none: unless the app sets `focusFootprintBitmapUri`, they
     * draw nothing there (DEVICE-MEASURED, focus-footprint-layer-probe). Subclasses seed it themselves.
     */
    protected static readonly builtinFootprintUri = "common:/images/focus_footprint.9.png";
    protected readonly content: ContentNode[];
    protected readonly metadata: ArrayGrid.Metadata[];
    protected readonly itemComps: Group[];
    protected readonly marginX: number;
    protected readonly marginY: number;
    protected readonly gap: number;
    protected readonly lineHeight: number;
    protected focusIndex: number;
    protected numRows: number;
    protected numCols: number;
    protected currRow: number;
    protected topRow: number;
    protected focusLayoutDirty: boolean;
    protected wrap: boolean;
    protected lastPressHandled: string;
    /**
     * A navigation key is being handled and `scrollingStatus` may still need its rising edge. Armed
     * by `armScrollPulse`, consumed by the first `emitScrollPulse` (see `armScrollPulse`).
     */
    protected scrollPulseArmed: boolean;
    /** The rising edge has been emitted and the falling edge is still owed. */
    protected scrollPulseActive: boolean;
    protected hasNinePatch: boolean;
    protected focusField: string;
    protected vertFocusAnimationStyleName: string;
    protected horizFocusAnimationStyleName: string;
    itemFocusCallback?: (index: number) => void;
    /** Focus motion (see `focusMotionEnabled`). */
    protected motion?: FocusMotion;
    /** The visual focus row: unwrapped while moving, the focused row when idle. */
    protected motionPos: number;
    /** The visual focus column. */
    protected motionCol: number;
    /** Items holding a fractional `focusPercent` from the last motion frame. */
    private readonly motionPercentItems;
    /**
     * The navigation key being handled (`navDirection`, `navAxis`) and an `animateToItem` being applied
     * (`animateRequested`). Each holds only at the observer depth it was set at: an observer those
     * moves raise runs app code, and a `jumpToItem` it writes is an app write, not part of the move.
     */
    private navState;
    private animateState;
    /** Set while `animateToItem` (app write or key navigation) is being applied. */
    protected get animateRequested(): boolean;
    protected set animateRequested(requested: boolean);
    /** Direction (+1 down/right, -1 up/left) of the navigation key being handled; 0 otherwise. */
    protected get navDirection(): number;
    protected set navDirection(direction: number);
    /** Axis of the navigation key being handled; "" otherwise. */
    protected get navAxis(): MotionAxis | "";
    protected set navAxis(axis: MotionAxis | "");
    /** The navigation key still held down, and when it was pressed. */
    private heldKey;
    private heldSince;
    private holdRepeating;
    /** Repeats of the held key so far (the first one accelerates from rest). */
    private holdRepeats;
    /** The app wrote `drawFocusFeedbackOnTop` (XML or BrightScript); see `focusFeedbackOnTop`. */
    private focusOnTopWritten;
    /** While a settle publishes: the motions its observers started, begun once the settle is complete. */
    private settleFollowUps;
    /** A motion that settled outside the focus chain: the item a focus gain lands on (see `focusGainIndex`). */
    private unfocusedSettleIndex;
    /** New content reset the focus to item 0; its `itemFocused` goes out later (see `resetFocusForNewContent`). */
    private pendingContentFocus;
    /** The content node's children changed in place since the internal content view was last rebuilt. */
    private contentDirty;
    /** `setNodeFocus` is re-applying the focus on a gain (see `setFocusedItem`). */
    private gainingFocus;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** An app's `jumpToItem` write: the focus lands at once. */
    private jumpToItem;
    /** An app's `animateToItem` write: the focus moves like a key press. */
    private animateToItem;
    /**
     * Applies a field whose value this grid caches or validates before it is stored. Returns false when
     * the write is rejected and the field keeps its current value.
     */
    private acceptFieldValue;
    /** Refreshes the state derived from a field after it is stored. */
    private afterFieldSet;
    setNodeFocus(focusOn: boolean): boolean;
    /**
     * The item a focus gain lands on: the last `itemFocused`, or -1 when none was focused yet. A motion that
     * settled while the focus was elsewhere leaves `itemFocused` on the item it left (DEVICE-MEASURED,
     * focus-motion-edge-probe A), but the gain lands on the motion's target.
     */
    protected focusGainIndex(): number;
    /**
     * Lists and grids follow the device-measured focus model (list-focus-dispatch-probe): a gain publishes
     * no `itemUnfocused`, an unfocused `jumpToItem` publishes `itemUnfocused` -1, and new content
     * publishes its reset lazily. Row lists and TimeGrid keep their own model until measured.
     */
    protected listFocusModel(): boolean;
    /**
     * Publishes the focus that new content left pending (the reset to item 0, or the current item after an
     * in-place change), when the list is in the focus chain. A running focus motion publishes its own
     * settle instead.
     */
    protected flushContentFocus(): void;
    /**
     * Children added to, removed from or replaced in the content node (DEVICE-MEASURED,
     * focus-populate-buttons-probe A1-A6): nothing is published at the write. A list that had no item to
     * focus takes item 0 at once, silently, and once the current handler returns a list in the focus chain
     * publishes `itemFocused` again for the item it is on, as new content does. Render thread only: a Task's
     * copy of the list follows the render thread's.
     */
    contentChildrenChanged(field: Field): void;
    /**
     * Rebuilds the internal content view when its children changed in place (`contentChildrenChanged`) or the
     * content node reports a change, and clears both marks.
     * @returns Whether it rebuilt the view.
     */
    private refreshContentIfChanged;
    /** The item the focus is on in the current content, or the last one left; -1 when there is none. */
    private currentItemPosition;
    /**
     * The last content position at or before `position` that holds an item (sections pad their last row with
     * placeholders), or -1 when there is none.
     */
    private lastItemPosition;
    /** Moves the focus cursor to content `position`, and gives that item its focus. */
    private placeFocusCursor;
    /**
     * Publishes `currFocusRow`/`currFocusColumn` for content `position`. They must already reflect it before
     * `itemFocused` fires: apps read them synchronously from an `itemFocused` observer (see
     * RowList.setFocusedItem for the same ordering requirement).
     */
    private publishFocusPosition;
    /**
     * Focus regained mid-motion (DEVICE-MEASURED, focus-motion-edge-probe B): the target item's
     * `itemHasFocus`, then `itemFocused`, while the motion runs on; its settle publishes `itemFocused` again.
     */
    protected publishMotionRegain(motion: FocusMotion): void;
    /**
     * Reconciles the focus cursor after the content view changes (a fresh `content` assignment, or
     * an in-place populate/mutation detected during render).
     *
     * On a real device `itemFocused` only changes when focus moves onto an item — loading content
     * into a list that is not in the focus chain does NOT fire it (verified on hardware). So:
     * - If the grid currently has focus and content is non-empty, focus item 0 now (emitting
     *   `itemFocused`) so a focused list reflects the newly loaded content, matching Roku.
     * - If the grid is not focused, stay silent: reset the internal cursor and, for a fresh content
     *   assignment, clear `itemFocused` back to the "never focused" sentinel so a later focus-gain
     *   (`setNodeFocus`) fires `itemFocused = 0`. A non-fresh in-place change on an unfocused grid
     *   leaves any established value untouched.
     *
     * @param freshContent True when a brand-new `content` node was assigned (vs. an in-place
     *   populate/mutation of the existing tree). A fresh assignment resets the cursor to item 0.
     */
    protected resetFocusForNewContent(freshContent: boolean): void;
    /**
     * Moves the focus cursor to `index`, emitting the focus-move fields (`itemUnfocused`,
     * `itemFocused`) ONLY when the grid is actually in the focus chain.
     *
     * On a real device `itemFocused` changes only when an item gains the key focus — writing
     * `jumpToItem`/`animateToItem`, assigning `content`, or populating content on a grid that is
     * NOT in the focus chain does not fire it (verified on hardware). So when the grid is unfocused
     * this records the target index SILENTLY (no observer notification): the internal cursor and the
     * `itemFocused` value are updated so the position is remembered, and `setNodeFocus` re-emits
     * `itemFocused` when focus later lands on the grid. This prevents list-driven side effects (e.g.
     * an app starting a preview video off an `itemFocused` observer) from triggering while focus is
     * still elsewhere.
     */
    protected setFocusedItem(index: number): void;
    /**
     * Whether this node animates its focus moves (`animateToItem` and key navigation). Each list, grid and
     * row list opts in; the base stays instant.
     */
    protected focusMotionEnabled(): boolean;
    /** Duration of one step along `axis` (DEVICE-MEASURED): lists 200 ms; grids override. */
    protected motionStepMs(_axis: MotionAxis): number;
    /** How long a key must be held before it starts repeating (DEVICE-MEASURED): lists 400 ms. */
    protected motionHoldDelayMs(): number;
    private motionColumns;
    protected motionRows(): number;
    /**
     * Starts or extends the focus motion toward `newFocus`. DEVICE-MEASURED field timing: the motion
     * opens with `scrollingStatus` true, the old item's `itemHasFocus` false, `itemUnfocused` and the
     * direction fields; `currFocusRow`/`currFocusColumn` and the neighboring items' `focusPercent` then
     * follow the motion frame by frame, and `itemFocused` only goes out when it settles (see
     * `settleMotion`). The focus cursor itself moves now, so further keys navigate from the target.
     */
    protected moveFocusAnimated(index: number, newFocus: number): void;
    /**
     * Steps from the motion position `base` to slot `index` among `count` slots. A wrapping axis scrolls
     * the way the key points (`backward`); a programmatic move always scrolls forward.
     */
    protected motionDelta(index: number, base: number, count: number, wraps: boolean, backward: boolean): number;
    /** Whether an Up key is driving the move (a wrapping row axis then scrolls backward). */
    protected rowKeyBackward(): boolean;
    /**
     * Starts or extends a focus motion toward `target` (unwrapped rows/columns). `base` is where an idle
     * focus starts from; `apply` moves the logical focus cursor, which happens now so further keys
     * navigate from the target. A key press along the axis of the step in flight eases on from where the
     * focus is to the new target over one step (DEVICE-MEASURED, list-focus-queue-probe); one across it
     * is queued (one at most). A held key's repeat or a programmatic move retargets from where the
     * focus is.
     */
    protected startFocusMotion(contentIndex: number, base: {
        row: number;
        col: number;
    }, target: {
        row: number;
        col: number;
    }, apply: () => void): void;
    private startOrExtendMotion;
    /** Whether `skipFocusAnimations` lands this motion at once: every motion of a flat grid. */
    protected skipsFocusAnimation(): boolean;
    /**
     * Opens a motion from rest. Returns false when an observer of the opening fields superseded it (an
     * app's `jumpToItem` lands the motion at once): the move is dropped and the app's write stands.
     */
    private beginMotion;
    /**
     * Publishes the opening of a motion (DEVICE-MEASURED): `scrollingStatus` true, the old item's
     * `itemHasFocus` false, then `itemUnfocused`. The direction fields follow from `startMotionSegments`.
     */
    protected openMotion(_target: {
        row: number;
        col: number;
    }): void;
    /** The direction field an axis reports, or "" when the node has none for it. */
    protected directionFieldFor(axis: MotionAxis): string;
    /** A held key's motion paused at a cell before repeating; nodes that publish an interim settle override. */
    protected onMotionPaused(): void;
    /** The held key's repeat left the cell it paused at. */
    protected onMotionResumed(): void;
    /** Whether a press toward `target` runs along the step in flight: the other axis is at rest and stays. */
    private pressAlongMotion;
    /**
     * Starts the next step on both axes from where the focus is now. A key step eases out over the
     * measured step time per cell, and a press mid-step over one step whatever the distance left
     * (`pressRetarget`); a held key's repeats run at that same pace, the first one accelerating from
     * rest. An axis that starts moving publishes its direction (horizontal first).
     */
    private startMotionSegments;
    /**
     * Whether the held key could move on past `target`. A repeat that can't — the last cell of a
     * non-wrapping row or column — eases out from rest like a single step (DEVICE-MEASURED).
     */
    protected canStepPast(target: {
        row: number;
        col: number;
    }): boolean;
    /** The axis position at `now` along its curve. */
    private segmentValue;
    private segmentDone;
    private directionName;
    /** One press already waits behind the step in flight. */
    private motionQueueFull;
    /**
     * `focusPercent` while moving: along each axis the cell being left holds `1 - fraction` and the next
     * one `fraction`; on a grid the two axes multiply. (Approximation: a device moving diagonally — only
     * `animateToItem` does — appears to follow the row axis alone.)
     */
    protected motionFocusPercent(index: number): number;
    /** An in-transit percent as published: 0 below the device's floor, rounded to 3 decimals. */
    protected publishedPercent(percent: number): number;
    /** Publishes the in-transit fields: `currFocusRow` (wrapping), `currFocusColumn`, and the cells' `focusPercent`. */
    protected emitMotionFrame(): void;
    /** Rows and cells holding an in-transit row percent / `focusPercent` from the last motion frame. */
    private readonly motionRowSet;
    private readonly motionCellSet;
    /**
     * Whether a row or column loop can stop at `itemRect`, the next item's slot. At rest that is any slot
     * off the screen. Mid-motion rows scrolled off the top are followed by visible ones, so only a slot at
     * or past the bottom or right edge ends the loop: nothing after it can show, and drawing it would
     * create its item component for nothing.
     */
    protected pastVisibleArea(screen: Rect, itemRect: Rect, moving: boolean): boolean;
    /**
     * Top row of a floating-focus window mid-motion: it stays where the motion found it until the focus
     * reaches an edge, then follows it, within the content.
     */
    protected floatingVisualTop(motion: FocusMotion, displayRows: number): number;
    /** The row's item count (at least 1), read without building its content list: it runs per cell per frame. */
    protected rowColumnCount(rowIndex: number): number;
    /** The row's item count, 0 for a row with no items. */
    protected rowItemCount(rowIndex: number): number;
    /**
     * `canStepPast` for a row list: a held key runs on along a row that wraps its columns (`colsWrap`) or
     * has a further item, and across rows when they wrap (`rowsWrap`) or there is a further row.
     */
    protected rowListCanStepPast(target: {
        row: number;
        col: number;
    }, colsWrap: (row: number) => boolean, rowsWrap: boolean): boolean;
    /** Weight of row `rowIndex` in the vertical motion: the row being left `1 - f`, the next one `f`. */
    protected motionRowWeight(rowIndex: number): number;
    /**
     * Row lists: the row the motion's step in flight is on (its row segment's target), `focusIndex` at
     * rest. A press queued behind the step moves `focusIndex` at once, so code that draws or publishes the
     * motion reads this instead: the new row must not take the old row's in-transit column, nor its place.
     */
    protected stepRow(): number;
    /** Row lists: the row sliding along its items while the column segment is in flight, -1 otherwise. */
    protected slidingRow(): number;
    /**
     * Row lists: the column the in-transit indicator points at on `rowIndex`. The moving column while that
     * row slides, and on a row that doesn't wrap (a row change keeps the indicator's column slot); a
     * wrapping row at rest holds its focus at the fixed slot, `focusedCol`.
     */
    protected motionIndicatorCol(rowIndex: number, focusedCol: number, wraps: boolean): number;
    /**
     * In-transit `focusPercent` of [row, col] in a row list: the row's weight times the column's weight
     * within the moving row (`focusedCol` is the column a non-moving row holds).
     */
    protected motionCellPercentIn(rowIndex: number, colIndex: number, focusedCol: number, numCols: number): number;
    /** Starts tracking the cells a row-list motion writes in-transit percents to. */
    protected beginRowMotionTracking(oldRow: number, oldCol: number): void;
    /** Writes the row percents (`rowFields`) and cells' `focusPercent` for this motion frame. */
    protected emitRowMotionFrame(comps: (Group | undefined)[][], rowFocus: number[], numColsOf: (row: number) => number, rowFields: string[]): void;
    /** Lands the row percents and `focusPercent` on [row, col] when a row-list motion settles. */
    protected settleRowMotionPercents(comps: (Group | undefined)[][], row: number, col: number, rowFields: string[]): void;
    /** Writes one percent to each of `rowFields` on every item component of a row. */
    private setRowPercent;
    /** Advances the focus motion one frame. */
    tickTransition(now: number): TransitionTick;
    /** Steps once more in the held key's direction; false at the end of a non-wrapping row or column. */
    private repeatHeldKey;
    /** On release, the held key's step in flight eases out to its cell (DEVICE-MEASURED). */
    private releaseHeldKey;
    /**
     * Lands the focus. DEVICE-MEASURED order: the new item's `itemHasFocus`, `itemFocused`, then
     * `scrollingStatus` false and the direction fields back to "none" — the same order the instant path
     * uses (see `armScrollPulse`).
     */
    protected settleMotion(): void;
    /**
     * Publishes the settle (DEVICE-MEASURED order): the new item's `itemHasFocus`, `itemFocused`, then
     * `scrollingStatus` false and the direction fields back to "none".
     */
    protected publishMotionSettle(motion: FocusMotion): void;
    protected closeMotionDirections(motion: FocusMotion): void;
    /** Forgets the held navigation key and its repeat count. */
    private clearHeldKey;
    /**
     * Ends the motion in flight without publishing anything: clears it, the held key and its transition.
     * @returns The motion that was running, for the caller to settle or abort; undefined when there was none.
     */
    private dropMotion;
    /** Drops a motion whose content went away, without publishing a settle. */
    private abortMotion;
    /**
     * Where a list or grid draws while its focus moves, relative to the settled layout `renderContent`
     * just computed (`currRow` for the target): every row is drawn `shift` rows further down than its
     * settled row, and the focus indicator sits at viewport row `focusSlot` and (absolute) column
     * `focusCol`. Fixed-focus styles keep the indicator's row still and scroll the rows; floating focus
     * glides the indicator and scrolls only when the focus would leave the window. Paint-time only:
     * bounding rects keep the settled layout, as a device reports them.
     */
    protected listMotionFrame(displayRows: number): {
        shift: number;
        focusSlot: number;
        focusCol: number;
        visualIndex: number;
    } | undefined;
    /** First data index of the row drawn at viewport row `r` (which may be outside the window while scrolling), or -1. */
    protected motionRowIndex(r: number): number;
    /**
     * Whether the focus indicator is drawn over the items, at rest and while moving (DEVICE-MEASURED,
     * `focus-opaque-layer-probe`). A written `drawFocusFeedbackOnTop` (XML attribute or BrightScript) is
     * honored as is. Left unwritten, the field reads false, but a grid or row list still draws the
     * indicator over its items, while a list (`focusOnTopByDefault` false) draws it under.
     */
    protected focusFeedbackOnTop(): boolean;
    /** A clone keeps whether `drawFocusFeedbackOnTop` was written, which the copied field alone can't tell. */
    protected cloneNode(isDeepCopy: boolean, interpreter?: Interpreter, visitedNodes?: WeakMap<RoSGNode, RoSGNode>): BrsType;
    /** Where the indicator goes while `drawFocusFeedbackOnTop` was never written: over the items on a grid. */
    protected focusOnTopByDefault(): boolean;
    /**
     * Draws the focus indicator at its in-transit rect (per-item focus frames are suppressed while moving).
     * Callers draw it before their items, or after them when `focusFeedbackOnTop()`.
     */
    protected renderMotionFocus(focusRect: Rect, index: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * The in-transit indicator rect of a grid: at viewport y `slotY`, interpolated between the columns
     * either side of `focusCol` (absolute column), laid out from `firstCol` with each column's width and
     * the gap after it.
     */
    protected gridMotionFocusRect(rect: Rect, slotY: number, height: number, focusCol: number, firstCol: number, widthOf: (col: number) => number, gapAfter: (col: number) => number): Rect;
    /**
     * A list's or grid's rows and indicator while its focus moves, in pixels from the viewport top
     * (DEVICE-MEASURED, `markupgrid-focus-resize-probe`). Each row keeps its own height and spacing: `spanOf(r)` is the
     * height plus the gap after the row drawn at viewport row `r` of the settled layout, `heightOf(r)`
     * its height alone. A fraction of a row scrolls that fraction of the row's span, and the indicator
     * takes the same fraction between the rects of the two rows it is between, so it grows or shrinks to
     * the size of the item it goes to. Returns the rows to draw (`firstRow` at `firstY`, up to but not
     * including `lastRow`), the indicator's y and height, and the settled window's height.
     */
    protected motionRowLayout(frame: {
        shift: number;
        focusSlot: number;
    }, displayRows: number, spanOf: (r: number) => number, heightOf: (r: number) => number): {
        firstRow: number;
        lastRow: number;
        firstY: number;
        focusY: number;
        focusHeight: number;
        viewportHeight: number;
    };
    /**
     * The space the wrap or section divider drawn above motion slot `r` takes, 0 when there is none, so a
     * node's `spanOf(r - 1)` can include it and `motionRowLayout` places the rows below it where they are
     * drawn. A wrapping list draws a wrap divider where the content wraps and, with sections, one ahead of
     * each section's first row; `gap` is the spacing the node adds after it.
     */
    protected motionDividerSpace(r: number, gap: number): number;
    /** A list's in-transit indicator rect: the list's width, at the y and height `motionRowLayout` gave. */
    protected listMotionFocusRect(rect: Rect, rows: {
        focusY: number;
        focusHeight: number;
    }, width: number): Rect;
    /** Clips scrolling rows to the viewport (horizontally unbounded). */
    protected pushMotionClip(rect: Rect, viewportHeight: number, draw2D?: IfDraw2D, cutTop?: boolean): void;
    /**
     * Draws the focus ring in the first item slot of focused row `rowIndex` when it has no items, as a
     * device does (DEVICE-MEASURED, rowlist-empty-row-probe, zoomrowlist-empty-row-probe).
     */
    protected renderEmptyRowFocus(rowIndex: number, slot: Rect, opacity: number, draw2D?: IfDraw2D): void;
    protected findContentIndex(index: number): number;
    /**
     * Returns the bounding rect of an identified sub part (`itemX`, `itemX_Y`, `focusItem`,
     * `focusIndicator`), resolved by `resolveSubpart`.
     *
     * DEVICE-MEASURED (OS 16.0, `test/simulator/probes/subrect-space-probe`), for every grid type:
     *  - `toScene`: the sub part in scene coordinates.
     *  - `toParent`: the sub part in THIS grid's coordinate system, measured from its translation
     *    origin (item 1 of a grid with 20px spacing is `{120,0}` wherever the grid sits), in unscaled
     *    units. Despite the spec's wording it is not the grid's parent space.
     *  - `local`: the sub part in its own coordinate system, `{0,0,w,h}`.
     *  - A missing sub part is a zero-size rect at the grid's translation origin: exactly `{0,0,0,0}`
     *    in parent/local space, and the origin's position in scene space (not the grid's own rect).
     * `ancestor` is the sub part in the grid's parent space.
     *
     * A sub part with an item component (`subpartSceneRect`) reports its cached scene rect from the last
     * frame; any other comes from the grid's layout (`layoutSubpartRect`).
     */
    getSubBoundingRect(type: SubRectSpace, itemNumber: string, interpreter?: Interpreter): Rect;
    /** The zero-size rect at the grid's translation origin reported for a missing sub part. */
    private missingSubpartRect;
    /** The scene rect of the item component drawn for a sub part, if it has one. */
    protected subpartSceneRect(itemNumber: string): Rect | undefined;
    /**
     * The sub part's rect in this grid's own space (from its translation origin, unscaled), computed from
     * its layout; undefined for a sub part it does not have. Used when `subpartSceneRect` has none.
     */
    protected layoutSubpartRect(_itemNumber: string): Rect | undefined;
    /**
     * A scene rect in this grid's own space. `rectLocal` and `rectToScene` carry the grid's own outset
     * identically, so it cancels out of the offset.
     */
    protected sceneRectToOwn(scene: Rect): Rect;
    /** A rect in this grid's own space, in scene space. Rotation is ignored, as in `sceneUnitsTo`. */
    private ownRectToScene;
    /**
     * Resolves an ifSGNodeBoundingRect sub part identifier to the matching item component:
     * `itemX` (data-model index X), `itemX_Y` (row X — list nodes hold one component per row),
     * `focusItem` and `focusIndicator` (both the focused item). Item components are created lazily
     * during rendering, so an off-screen item resolves to undefined.
     */
    protected resolveSubpart(itemNumber: string): Node | undefined;
    protected updateItemFocus(index: number, focus: boolean, nodeFocus: boolean): void;
    /**
     * Arms a `scrollingStatus` pulse for a navigation key, without emitting anything yet.
     *
     * `scrollingStatus` reports that the list is scrolling the focus (see zoomrowlist.md — the field
     * is documented under ZoomRowList but exists on every ArrayGrid-derived node on a device, and
     * apps alias it from a plain RowList). It was declared here but never emitted, so an observer on
     * it never fired.
     *
     * DEVICE-MEASURED order of a move (RowList OS 15.3, `list-refocus-settle-probe`; LabelList and
     * MarkupList OS 16.0, `list-focus-motion-probe`): `scrollingStatus` true, `itemUnfocused`, the
     * in-transit `currFocusRow` values, then `currFocusRow`, `itemFocused`, `scrollingStatus` false and
     * finally `rowItemFocused`. Apps rely on the tail: the falling edge is where they tear transient
     * scroll state down (hiding a shared overlay/preview player that belongs to the outgoing item),
     * and the `rowItemFocused` settle is what rebuilds it at the new position. When the move is
     * instant both edges land in one frame and that ORDER is the whole contract — `openScrollPulse`
     * goes out first and `closeScrollPulse` right after `itemFocused`.
     *
     * Hence "armed" rather than "open": the pulse is only *emitted* by the focus-settle paths. A key
     * that scrolls nothing — a boundary press on a non-wrapping list, or any key while the grid is
     * outside the focus chain (both of which publish no focus fields at all) — must emit NOTHING,
     * exactly as a device does. Pulsing there would hand an app a teardown edge with no settle behind
     * it to rebuild from.
     */
    protected armScrollPulse(): void;
    /**
     * Rising edge of a key-driven scroll: emitted once per press, ahead of the first focus field the
     * move publishes (`itemUnfocused`). A no-op unless `armScrollPulse` armed it, so a key that moves
     * nothing emits nothing.
     */
    protected openScrollPulse(): void;
    /**
     * Falling edge: DEVICE-MEASURED after `itemFocused` and before `rowItemFocused` (RowList, OS 15.3,
     * `list-refocus-settle-probe`; LabelList/MarkupList, OS 16.0, `list-focus-motion-probe`). Idempotent.
     */
    protected closeScrollPulse(): void;
    /**
     * Both edges back to back, ahead of the settle. Used by TimeGrid, whose channel/program settle order
     * has not been measured on a device yet, and by ZoomRowList's instant move along a row.
     */
    protected emitScrollPulse(): void;
    /**
     * Disarms at the end of a key press, and closes the pulse if an exception unwound between the
     * two edges — the field must never be left stranded at `true`, which would suppress every later
     * notification (it is not `alwaysNotify`, so a same-value write is silent).
     */
    protected endScrollPulse(): void;
    handleKey(key: string, press: boolean): boolean;
    /**
     * Hook invoked by setFocusedItem after the focus cursor moves, so grid types that keep a
     * horizontal column-scroll window (MarkupGrid) can update it for every focus path — key
     * navigation, jumpToItem/animateToItem, and focus-gain. No-op for other node types.
     */
    protected updateHorizScroll(_index: number): void;
    protected handleUpDown(_key: string): boolean;
    protected handleLeftRight(_key: string): boolean;
    protected handlePageUpDown(_key: string): boolean;
    /**
     * OK pressed while the focus moves lands the motion first (DEVICE-MEASURED, grid-ok-midmotion-probe):
     * the settle publishes `itemFocused` and `scrollingStatus` false at once, then `itemFocused` goes out
     * again ahead of `itemSelected`, so an app reading its focused item on `itemFocused` selects the item
     * the motion was heading to. At rest, OK publishes only `itemSelected`.
     */
    private landMotionForSelect;
    protected handleOK(press: boolean): boolean;
    protected getContentItem(index: number): ContentNode;
    /**
     * Children of a content row/section, tolerating a missing node. Callers index into `this.content`
     * (`this.content[row]`), which is empty while the app has not assigned `content` yet or assigned an
     * empty tree — the focus cursor can still point at row 0, so the lookup yields `undefined`. A real
     * device simply has nothing to navigate there; returning an empty list lets the caller report the
     * key as unhandled (so it bubbles to the parent) instead of throwing.
     */
    protected getContentChildren(content?: ContentNode): ContentNode[];
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /** The grid's own scale is applied as a frame around its whole content (`renderNodeContent`). */
    protected contentScale(): number[];
    protected renderContent(_interpreter: Interpreter, _rect: Rect, _rotation: number, _opacity: number, _draw2D?: IfDraw2D): void;
    /**
     * Refreshes this grid's bounding rects while it is invisible, for a measurement pass (no draw
     * target). On Roku, layout and bounding rects are independent of visibility — apps size sibling
     * UI (e.g. a background poster) from a hidden grid's boundingRect() before revealing it. The
     * hard skip in renderNode must stay for real draws (a hidden grid must not create item
     * components or load textures), so the extent is derived arithmetically from the content length,
     * itemSize and spacing via updateRect — no item components are instantiated. renderNode still
     * returns before nodeRenderingDone, so the hidden grid does not union into its parent's bounds.
     */
    protected measureHiddenExtent(origin: number[], angle: number): void;
    protected renderItemComponent(interpreter: Interpreter, index: number, itemRect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Renders an item component clipped to its cell (`itemRect`, i.e. the grid's `itemSize`), matching
     * Roku: content an item draws beyond its own width/height is not shown. Apps rely on this to collapse
     * item content by shrinking `itemSize` — e.g. a vertical button bar whose label is parked just past the
     * item's right edge so only the icon shows until the bar expands. Clipping only happens on a real draw
     * pass; a measurement pass (no `draw2D`) must stay unclipped so hidden-UI bounding rects still compute.
     * The focus feedback is drawn by the caller outside this clip so its indicator can outset the item.
     */
    protected renderItemClipped(interpreter: Interpreter, itemComp: Group, itemOrigin: number[], itemRect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Draws the focus frame (or, when the grid itself is unfocused, the footprint) around an item.
     *
     * TEMPLATE METHOD — override `focusFrameRect`, never this. Everything here is shared contract: the
     * uri and blend field the focus state selects, the validity guard, the `hasNinePatch` write that
     * `rectMargins()` reads, and the draw itself — via `focusFeedbackPoster` (Roku OS 16.0), the Poster
     * node this grid uses to draw its focus indicator, so an app-assigned `effect` on it (rounded/
     * asymmetric corners matching a custom item shape) is honored through `Poster.renderNodeContent`'s
     * own `applyNodeEffect` call.
     */
    protected renderFocus(itemRect: Rect, opacity: number, nodeFocus: boolean, draw2D?: IfDraw2D, index?: number): void;
    /**
     * The rect the focus frame is DRAWN in, given the item's cell rect and the resolved frame bitmap.
     * Override this to specialize a grid's focus geometry.
     *
     * `index` is the content index of the focused item, or -1 when the caller has none: the
     * `renderItemComponent` call sites know it, `LabelList.renderFocused` and `TimeGrid` do not.
     * `PosterGrid` needs it to find that cell's laid-out poster rect.
     *
     * ALIASING: the non-9-patch branch returns `itemRect` ITSELF, not a copy. `Group.drawImage` writes
     * `rect.width`/`rect.height` for a plain bitmap, and `renderItemComponent` then positions and clips
     * the item against the same object — so the scaled size the draw computes is what the item is laid
     * out against. Pre-existing and load-bearing; an override returning a fresh object severs that link,
     * which is what every override wants, but do it deliberately.
     */
    protected focusFrameRect(itemRect: Rect, bmp: RoBitmap, index: number): Rect;
    /**
     * Per-side outset (in pixels) applied to the item rect before drawing the focus 9-patch frame.
     * Grids honor the 9-patch's own content-margin markers so the frame hugs large items, falling
     * back to the grid's marginX/marginY for frames that don't declare content margins. List nodes
     * (short rows) override this to keep the tighter marginX/marginY outset — the 9-patch's 19px
     * margins would otherwise make the frame overflow into the neighbouring rows.
     */
    protected focusMargins(bmp: RoBitmap): {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
    protected renderSectionDivider(title: string, itemRect: Rect, opacity: number, textLine: number, draw2D?: IfDraw2D): number;
    protected renderWrapDivider(itemRect: Rect, opacity: number, draw2D?: IfDraw2D): number;
    protected refreshContent(): void;
    protected processSection(section: ContentNode, itemIndex: number): number;
    getUiChildren(): UiChild[];
    /** A device reports how many items a list holds and which one has its focus (agent-parity-probe). */
    getUiAttrs(): Record<string, string>;
    getHeldNodes(): Node[];
    /**
     * What `query/app-ui` lists for the list's items: the item components rendered so far, each at its
     * content index. A device reports the item at the list's focus as focused, whether or not the list has
     * focus (agent-parity-probe).
     */
    protected uiItems(): UiChild[];
    /** The item components created so far, which are the ones a render has reached. */
    protected renderedItemComps(): Node[];
    /**
     * Creates the item component for `content`. `position`, when given, sets the documented `index` /
     * `rowIndex` item fields, which (like a device) are in place before the first `itemContent` change.
     */
    protected createItemComponent(interpreter: Interpreter, itemRect: Rect, content: ContentNode, position?: {
        index: number;
        rowIndex?: number;
    }): import("brs-engine").BrsInvalid | Node | Group;
    /**
     * The item at content position `position`'s index in the data, counted across sections
     * (DEVICE-MEASURED, markupgrid-item-index-probe; MarkupList sets it too although it does not document it).
     */
    protected dataIndexAt(position: number): number;
    /** Sets the item's `index` / `rowIndex`, each only when the component declares it (as a device does). */
    protected setItemIndexes(itemComp: Group, position: {
        index: number;
        rowIndex?: number;
    }): void;
    protected isFixedFocusMode(): boolean;
    /**
     * Derives the cached `vertFocusAnimationStyleName` and `wrap` flag from the current
     * `vertFocusAnimationStyle` field, resolving aliases (e.g. `"fixed"` → `fixedFocus`) and falling
     * back to `floatingFocus` for unrecognized values. Called from the constructors so the cached
     * state stays consistent with whatever value XML/initialized fields stored on the node.
     */
    protected applyVertFocusStyle(): void;
    /**
     * Derives the cached `horizFocusAnimationStyleName` from the current `horizFocusAnimationStyle`
     * field, resolving aliases (e.g. `"fixed"` → `fixedFocus`) and falling back to `floatingFocus`
     * for unrecognized values. Called from the constructors so the cached state stays consistent
     * with whatever value XML/initialized fields stored on the node.
     */
    protected applyHorizFocusStyle(): void;
    protected getRenderRowIndex(rowPosition: number): number;
    protected updateCurrRow(): number;
    protected updateListCurrRow(): number;
    protected clampTopRow(): void;
    /**
     * Per-axis outset the reported bounding rect adds around the item extent when the focus
     * bitmap is a 9-patch. This affects ONLY the rects reported by boundingRect() and friends,
     * never the drawn focus frame (see focusMargins).
     */
    protected rectMargins(): {
        x: number;
        y: number;
    };
    /**
     * What a grid's reported rect adds below its last row on top of its top outset: 36 HD / 54 FHD
     * (DEVICE-MEASURED on PosterGrid and MarkupGrid). See `isHorizontalStrip`.
     */
    protected gridBottomAllowance(): number;
    /**
     * Whether the grid is a horizontal strip, which has no bottom allowance: `numRows` 1 with more than
     * one column. The DECLARED `numRows`: a 3-row grid holding one row of content keeps the allowance
     * (DEVICE-MEASURED, `grid-rect-probe` cases `pg_3rows_1content` and `mg_3rows_1content`).
     */
    protected isHorizontalStrip(): boolean;
    /**
     * Whether this node lays its columns out from `columnWidths`/`columnSpacings`. Per the ArrayGrid
     * reference those fields are "not used by lists", so only grids opt in.
     */
    protected usesColumnWidths(): boolean;
    /**
     * Resolves a per-row/per-column override array against its uniform fallback. Per the ArrayGrid
     * reference the arrays are indexed by ABSOLUTE row/column, top to bottom, and any index past the
     * end of the array falls back to the `itemSize`/`itemSpacing` value — it does NOT repeat the last
     * entry (unlike `LayoutGroup.itemSpacings`, which is device-confirmed to repeat).
     */
    protected resolveTrackValue(values: unknown, index: number, fallback: number): number;
    /**
     * Sizes the reported bounding rect to the laid-out extent.
     *
     * Inter-item spacing is part of that extent: the render loop advances by `itemSize + itemSpacing`
     * per row/column, so N uniform rows span `N*itemH + (N-1)*spacing`. `boundingRect` reported only
     * `N*itemH` before, omitting the gaps — an app centering a vertical menu via
     * `(screenH - boundingRect().height)/2` then placed it too low by the total gap height.
     *
     * Rows and columns are not necessarily uniform, though: `rowHeights`/`rowSpacings` (and
     * `columnWidths`/`columnSpacings` on grids) override `itemSize`/`itemSpacing` per track, and the
     * render loops honor them. Measuring uniformly made every variable-height list report a rect that
     * disagreed with what it drew.
     *
     * @param layout.firstRow Absolute index of the first RENDERED row — a scrolled list starts its
     *   window at `topRow`, not 0, so the per-row overrides have to be indexed from there.
     * @param layout.width/height An extent the caller already accumulated while laying out, which
     *   wins over `reportedExtent`. PosterGrid needs this: its rows grow by a caption zone that cannot
     *   be re-derived there without duplicating the measurement.
     */
    protected updateRect(rect: Rect, numRows: number, itemSize: number[], layout?: {
        firstRow?: number;
        width?: number;
        height?: number;
    }): void;
    /**
     * How many `itemWidth` items, `spacing` apart, fit in `width` (the screen's when unset): only whole
     * ones, at least one, or with `partial` also the one cut off at the edge.
     */
    protected itemsInWidth(width: number, itemWidth: number, spacing: number, partial?: boolean): number;
    /**
     * The height of `numRows` laid-out rows from `firstRow`, each with the spacing after it (the last one
     * included), from `rowHeights`/`rowSpacings`. A wrapping grid's window resumes at the top of its
     * `totalRows`.
     */
    protected rowsWithSpacingHeight(numRows: number, itemSize: number[], firstRow: number, totalRows: number): number;
    /**
     * The reported rect's size for `numRows` laid-out rows from `firstRow`, outsets included:
     * `rectMargins` on both sides of every row and column.
     */
    protected reportedExtent(numRows: number, itemSize: number[], firstRow: number): {
        width: number;
        height: number;
    };
    protected getIndex(offset?: number, currIndex?: number): number;
    protected resolveBoolean(values: any, index: number, fallback: boolean): boolean;
    protected resolveVector(values: any, index: number, fallback: number[]): number[];
    protected resolveNumber(values: any, index: number, fallback: number): number;
    protected resolveColor(values: any, index: number, fallback: number): number;
}
export declare class ArrayGridItem extends Group {
    readonly defaultFields: FieldModel[];
    private readonly MissingImageUri;
    private readonly poster;
    constructor();
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    private getPosterUri;
}
export {};
//# sourceMappingURL=ArrayGrid.d.ts.map