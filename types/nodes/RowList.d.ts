import { AAMember, Interpreter, BrsType, IfDraw2D, Rect } from "brs-engine";
import { ContentNode } from "./ContentNode";
import { Group } from "./Group";
import type { Node, UiChild } from "./Node";
import { ArrayGrid, FocusMotion, MotionAxis } from "./ArrayGrid";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class RowList extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_grid.9.png";
    protected readonly marginX: number;
    protected readonly marginY: number;
    protected readonly gap: number;
    protected readonly rowItemComps: Group[][];
    protected renderedItemComps(): Node[];
    getHeldNodes(): Node[];
    /**
     * A device lists each rendered row as a `RowListItem`, holding the row's title (its label, or its
     * `rowTitleComponentName` component), the focused row's "N of M" counter, and a `MarkupGrid` with
     * the row's item components at their column index. The list's current row and each row's current
     * item stay marked `focused` while focus is elsewhere (test/simulator/probes/agent-parity-probe).
     */
    protected uiItems(): UiChild[];
    /** Where each row (relative to the list) and each item (relative to its row's grid) last rendered. */
    private readonly uiRowRects;
    private readonly uiItemRects;
    private uiGridOrigin;
    /** The `rowTitleComponentName` instance of each row, by row index. */
    private readonly rowTitleComps;
    /** Set once `rowTitleComponentName` failed to create (logged once); cleared when the name changes. */
    private titleCompFailed;
    protected readonly rowFocus: number[];
    protected readonly rowScrollOffset: number[];
    private parsedContentNode?;
    /** Direction of the vertical key move in progress, published with the move's opening fields. */
    private pendingVertDirection;
    /** An app wrote `jumpToRowItem`: the move publishes no itemUnfocused/itemFocused (DEVICE-MEASURED). */
    private jumpingToRowItem;
    /** `rowItemsFit` per row for the motion in progress (see `rowItemsFit`). */
    private fitCache?;
    /** The indicator's x (from the list's left edge) and size at the last paint, or at rest when a motion opened. */
    private indicatorBox;
    /** A row change's glide of the indicator, from its x and size when the current segment started. */
    private indicatorGlide?;
    /** The row whose items report `rowHasFocus`: it changes only when a motion settles (DEVICE-MEASURED). */
    private flaggedRow;
    /** First column drawn for each row on the last paint (the horizontal scroll a motion starts from). */
    private readonly renderedStartCol;
    /** Where a move along the focused row started: its column and the row's first drawn column. */
    private motionColOrigin;
    private motionScrollFrom;
    private labelFont?;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** Unmeasured against the list focus model: keeps its own (see `ArrayGrid.listFocusModel`). */
    protected listFocusModel(): boolean;
    /** Focus regained mid-motion: unmeasured on a row list, so the settle alone publishes the landing. */
    protected publishMotionRegain(_motion: FocusMotion): void;
    /**
     * A focus gain lands on the row in `rowItemFocused`: an app's jumpToRowItem leaves `itemFocused`
     * stale (DEVICE-MEASURED) but moves the focus.
     */
    protected focusGainIndex(): number;
    protected resetFocusForNewContent(freshContent: boolean): void;
    protected setFocusedItem(rowIndex: number, colIndex?: number): void;
    /** The focused column as published: -1 on a row with no items (DEVICE-MEASURED, rowlist-empty-row-probe). */
    private publishedColumn;
    /** `currFocusColumn` and `rowItemFocused` values for the focus at [row, col], with the published column. */
    private publishedFocus;
    /**
     * Records the focused [row, column] and mirrors it into the inherited ArrayGrid
     * currFocusRow/currFocusColumn fields. Roku keeps those two fields in sync with the focus
     * position as the grid scrolls (see arraygrid.md); apps observe/alias them to track which
     * row and column is focused. Without this mirror they stay pinned at their 0.0 default, so an
     * app driving a focused-item overlay from currFocusRow/currFocusColumn never leaves item [0,0].
     */
    protected setRowItemFocused(rowIndex: number, colIndex: number): void;
    /**
     * A key move along a row with transitions off: one in-transit `currFocusColumn`, half a column short of
     * the new one. A device always animates this move, even with `skipFocusAnimations` (DEVICE-MEASURED,
     * rowlist-motion-rect-probe), and apps read the direction from the fractional values. The rects already
     * report the new column.
     */
    private publishInstantSlide;
    /** Moves the focus cursor and the row's horizontal scroll state to [row, col] — no notifications. */
    private applyRowFocus;
    protected focusMotionEnabled(): boolean;
    protected motionStepMs(_axis: MotionAxis): number;
    protected motionHoldDelayMs(): number;
    protected motionRows(): number;
    /**
     * `skipFocusAnimations` lands only a row change at once; a move along a row still slides
     * (DEVICE-MEASURED, rowlist-motion-rect-probe).
     */
    protected skipsFocusAnimation(): boolean;
    /** A RowList reports vertical moves in `vertFocusDirection`; moves along a row report no direction. */
    protected directionFieldFor(axis: MotionAxis): string;
    /** Key navigation and `animateToItem` animate; an app's `jumpToRowItem`/`jumpToItem` is instant. */
    private rowMotionWanted;
    /** Whether the row wraps its columns (fixedFocusWrap with more items than fit). */
    private rowWrapsColumns;
    private animateRowMove;
    private animateColMove;
    protected canStepPast(target: {
        row: number;
        col: number;
    }): boolean;
    /** In-transit `focusPercent` of [row, col] (see ArrayGrid.motionCellPercentIn). */
    private motionCellPercent;
    /**
     * Opening (DEVICE-MEASURED): `scrollingStatus` true and the old item's `itemHasFocus` false; a row
     * change adds `itemUnfocused` (the stale `itemFocused` value) and then `vertFocusDirection`.
     */
    protected openMotion(target: {
        row: number;
        col: number;
    }): void;
    /** In-transit fields: `currFocusRow`/`currFocusColumn` and the rows' `rowFocusPercent` and cells' `focusPercent`. */
    protected emitMotionFrame(): void;
    /**
     * Settle (DEVICE-MEASURED). A row change: `itemFocused`, the rows' `rowHasFocus` swap, `scrollingStatus`
     * false, `rowItemFocused`, the new item's `itemHasFocus`, `vertFocusDirection` "none". A move along the
     * row: `rowItemFocused`, `itemHasFocus`, then `scrollingStatus` false.
     */
    protected publishMotionSettle(motion: FocusMotion): void;
    /**
     * Where the rows draw while the focus changes rows, relative to the settled window this paint laid
     * out (`currRow` is its absolute top row): every row `shift` rows lower, the indicator at viewport row
     * `focusSlot`. fixedFocus pins the focused row at the top; floatingFocus scrolls only when the focus
     * would leave the window.
     */
    private rowMotionFrame;
    /** Moves `rowHasFocus` from the previously flagged row to `rowIndex`; it stays false while the list is unfocused. */
    private flagFocusedRow;
    /**
     * The list gained or lost the focus. Every item hears it at once, drawn or not, row by row: the
     * flagged row's `rowHasFocus` on each item, then each item's `rowListHasFocus`; last the focused
     * item's `itemHasFocus`. `focusPercent` and `rowFocusPercent` keep their values (DEVICE-MEASURED,
     * rowlist-unfocused-probe).
     */
    liveFocusChanged(): void;
    /** DEVICE-MEASURED: while a held key pauses at a cell, a RowList publishes an interim settle. */
    protected onMotionPaused(): void;
    protected onMotionResumed(): void;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected handleLeftRight(key: string): boolean;
    protected handleOK(press: boolean): boolean;
    /**
     * Outset of the reported rect on every side: 22 at both resolutions, whatever the focus bitmap or
     * `drawFocusFeedback`. DEVICE-MEASURED (OS 16.0, `test/simulator/probes/grid-rect-probe`).
     */
    protected rectMargins(): {
        x: number;
        y: number;
    };
    /**
     * DEVICE-MEASURED (OS 16.0, `grid-rect-probe`, HD and FHD): `itemSize.x` wide, and the first
     * `min(numRows, rows)` rows plus the spacing after each (the last one included) tall, wherever the
     * list has scrolled.
     */
    protected reportedExtent(_numRows: number, itemSize: number[], _firstRow: number): {
        width: number;
        height: number;
    };
    protected subpartSceneRect(_itemNumber: string): Rect | undefined;
    /**
     * DEVICE-MEASURED (OS 16.0, `test/simulator/probes/grid-rect-probe`, HD and FHD), in this list's own
     * space, from the layout:
     *  - `item<r>_<c>` / `focusItem`: the cell's slot (`rowItemSize`), for every row and column, including
     *    rows scrolled off or past `numRows`. A column past the row's end is a zero-size rect at the row's
     *    left edge.
     *  - `item<r>`: row r, `{focusX, itemsY, itemSize.x, rowHeight}`, where `focusX` is the focused item's
     *    x, the same in every row.
     *  - a row past the content is missing.
     * `focusIndicator` is the focused item here; a device reports the focus frame.
     *
     * A motion in flight moves them with the rows, frame by frame: the rows scroll while the focus changes
     * rows, and the sliding row's cells slide along it. `itemsY` takes the focused row's label band for every
     * row, blended between two rows while the focus moves between them, although each row draws its own
     * band (DEVICE-MEASURED, OS 16.0, `test/simulator/probes/rowlist-motion-rect-probe`).
     */
    protected layoutSubpartRect(itemNumber: string): Rect | undefined;
    /**
     * How far above their settled place the rows are drawn while the focus changes rows, 0 otherwise: the
     * height from the settled window's top row down to the row at the top now (see `rowMotionFrame`).
     */
    private motionScrollY;
    /** The height of `rows` rows (fractional, negative upward) from the top of row `from`, as the rows are drawn. */
    private rowsHeight;
    /** Height plus spacing of row `row` (wrapped on a wrapping list), or of an `itemSize` slot past either end. */
    private rowSlotSpan;
    /** The focused row's label band, blended between the two rows the focus is moving between. */
    private focusBandHeight;
    /**
     * The x of column `colIndex` of a row as it is drawn now, from the list's left edge; linear past either
     * end. A row sliding along its items is drawn as `renderRowItems` does: from its fractional visual start
     * column, a fraction of a uniform pitch, then each item's own width.
     */
    private cellX;
    /**
     * The settled top of row `rowIndex`, from the list's origin: rows stack from the window's first row
     * (the focused one in fixedFocus), those above it at negative offsets. A wrapping list stacks every
     * row below it, past the wrap divider.
     */
    private rowTopOffset;
    /** The settled window's top row: the focused one in fixedFocus. */
    private windowTopRow;
    /** Height of row `rowIndex`: `rowHeights`, falling back to `itemSize.y`. */
    private rowHeightOf;
    /** Spacing after row `rowIndex` (see `calculateRowSpacing`). */
    private rowSpacingOf;
    private getRowItemSize;
    private getRowItemWidth;
    /**
     * Width of a single item. Uniform rows use the row's `rowItemSize.x`; a row flagged in
     * `variableWidthItems` instead takes each item's width from the `[SD/HD/FHD]ItemWidth` field of
     * its ContentNode (the resolution matching the manifest `ui_resolutions`), falling back to the
     * row's `rowItemSize.x` when an item does not specify one — per the RowList reference.
     * @param rowIndex Absolute row index.
     * @param colIndex Column (item) index within the row.
     * @param cols The row's content children.
     * @param rowItemWidth The row's uniform width (fallback and non-variable result).
     */
    private getItemWidth;
    private getRowItemSpacing;
    /**
     * Total laid-out width of a row's items plus inter-item spacing. For variable-width rows this sums
     * each item's actual width (`getItemWidth`, which resolves the item's `[res]ItemWidth`) instead of
     * `numCols * rowItemSize.x` — an app can set `rowItemSize.x` to the whole row/bar width (e.g. SGDEX
     * ButtonBar) while the individual buttons are far narrower, so the uniform estimate hugely
     * overshoots and makes the list think its items don't fit. Reduces to the uniform formula for
     * non-variable rows.
     */
    private getTotalRowWidth;
    /**
     * The width a row's items fit in or scroll within: the list's own (`itemSize.x`), not the screen's.
     * DEVICE-MEASURED (OS 16.0, `test/simulator/probes/grid-rect-probe`, cases `x_*`): ten 100px items 20
     * apart in a 600px list scroll so the floating focus stays inside it.
     */
    private listWidth;
    private allItemsFitInRow;
    private handleAllItemsFit;
    private handleFixedFocusWrap;
    private handleFixedFocus;
    private handleFloatingFocus;
    private handleFloatingFocusRight;
    private handleFloatingFocusLeft;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Draws rows `firstRow`..`lastRow - 1`. While moving, a slot with no row (past either end) advances by `pitch`. */
    private renderWindowRows;
    /**
     * The settled window's height: each of its `numRows` slots' row height plus spacing (the last one
     * included), where a device clips the rows (DEVICE-MEASURED, rowlist-clip-probe and
     * rowlist-window-clip-probe). A slot with no row (past the last row of a fixedFocus list) still belongs
     * to the window and takes an `itemSize` slot, so the last row is not cut at its own height.
     */
    private windowLayoutHeight;
    /** Whether the wrap divider is drawn above row `rowIndex` at window slot `slot`: above row 0, when it wraps around. */
    private wrapDividerAbove;
    /** Pixels from the top of settled-window slot `from` down to the fractional slot position `to`. */
    private slotOffset;
    private validateRenderPrerequisites;
    private initializeRenderContext;
    private renderSingleRow;
    /** `rowBandHeight` for a row whose label and counter flags the caller hasn't resolved yet. */
    private rowBandHeightOf;
    /**
     * Height of the label/counter band at the top of a row, 0 when it shows neither. A shown label takes
     * its space even when the row's title is empty, and a hidden one keeps it while the counter shows
     * (DEVICE-MEASURED, rowlist-internals-probe and rowlist-hero-grid-probe).
     */
    private rowBandHeight;
    /**
     * The label's height: the bottom of the row's title component's measured content when it has one (0 when
     * it draws nothing), else the font's line height.
     */
    private rowLabelHeight;
    /**
     * The first column a row draws from and, while a move along it is in flight, the fractional column it
     * visually starts at: wrap mode follows the moving column, scroll mode slides from the start column
     * last drawn.
     */
    private rowColumnWindow;
    /**
     * The in-transit focus indicator: over the focused column of the focused row, at viewport slot
     * `focusSlot` measured from the visual top (`firstRow`/`visualTop` as laid out by renderContent), below
     * the row's label/counter band.
     */
    private motionIndicatorRect;
    /** Whether every item of the row fits on screen, so its focus floats (except with fixedFocus). */
    private rowItemsFit;
    /** The x (from the list's left edge) of column `col` of a row, as the row is drawn now. */
    private indicatorTargetX;
    /**
     * The column of `rowIndex` at the screen slot of the indicator resting on [`fromRow`, `fromCol`],
     * clamped to the row's items.
     */
    private columnAtIndicator;
    /**
     * The indicator's x and size while the focus changes rows: it glides from where it was to the target
     * column's screen slot, crossing empty space when the slots differ, and grows or shrinks from the old
     * row's item size to the new row's, at the pace of the row change (DEVICE-MEASURED,
     * rowlist-short-row-probe, rowlist-hero-grid-probe). Its y follows the target row. Paint-time only.
     */
    private glideIndicator;
    private getRowXOffset;
    private renderRowContent;
    private calculateRowSpacing;
    private calculateActualRowIndex;
    private determineRenderMode;
    private renderRowItems;
    private itemCompFailureLogged;
    /** Writes a single error (not one per slot/frame) when item components cannot be created. */
    private logItemCompFailure;
    protected renderRowItemComponent(interpreter: Interpreter, rowIndex: number, colIndex: number, cols: ContentNode[], itemRect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Renders the "current_item of total_items" counter on the right edge of the row. Per Roku, the
     * counter is only shown for the FOCUSED row, and only when `showRowCounter` is true for that row
     * (an empty array means no counters). `showRowCounterForShortRows` (default true) suppresses it on
     * rows whose items all fit on screen. The counter uses the same font/color as the row label.
     */
    private renderRowCounter;
    /**
     * How far the counter sits below the band top: a title component declaring `rowCounterVertAlign`
     * ("top", "center" or "bottom") aligns the counter to itself; otherwise the counter is at the top.
     */
    private counterAlignOffset;
    private get titleHeight();
    private getLabelFont;
    /**
     * Draws the row's label at the band top: the `rowTitleComponentName` component when there is one,
     * else the row title text. A hidden title component is still measured, as its height sizes the band
     * the counter keeps (DEVICE-MEASURED, rowlist-internals-probe).
     */
    private renderRowTitle;
    /**
     * The row's `rowTitleComponentName` instance, created on first use; `undefined` without one. Its
     * `content` field, when the component declares one, holds the row's own ContentNode.
     */
    private rowTitleComp;
    protected renderRowDivider(title: string, itemRect: Rect, opacity: number, rowIndex: number, draw2D?: IfDraw2D): number;
    protected refreshContent(): void;
}
//# sourceMappingURL=RowList.d.ts.map