import { AAMember, Interpreter, BrsType, IfDraw2D, Rect } from "brs-engine";
import { ContentNode } from "./ContentNode";
import { Group } from "./Group";
import type { Node } from "./Node";
import { ArrayGrid, FocusMotion, MotionAxis } from "./ArrayGrid";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class ZoomRowList extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_grid.9.png";
    protected readonly marginX: number;
    protected readonly marginY: number;
    protected readonly gap: number;
    protected readonly rowItemComps: Group[][];
    protected renderedItemComps(): Node[];
    /** The row whose items report `rowHasFocus`: it changes only when a motion settles (DEVICE-MEASURED). */
    private flaggedRow;
    /** Each row drawn in the last frame, from the list's origin. */
    private readonly renderedRowRects;
    /** The in-transit indicator for this paint, recorded while the focused row is drawn. */
    private motionIndicator?;
    private indicatorRowTop;
    /** This paint draws the in-transit indicator under the focused row's items, at the list top `y`. */
    private indicatorUnder?;
    protected readonly rowFocus: number[];
    private readonly defaultAspectRatio;
    private readonly defaultRowHeight;
    private readonly defaultRowZoomHeight;
    private readonly defaultItemSpacing;
    private readonly defaultRowSpacing;
    private readonly defaultItemYOffset;
    private readonly defaultItemZoomYOffset;
    private itemComponentErrorLogged;
    private nodeWidth;
    private rowWidth;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected setFocusedRow(rowIndex: number): void;
    protected setFocusedItem(rowIndex: number, colIndex?: number): void;
    /**
     * Vertical (row-to-row) wrap state. Read live from the `wrap` field so it always reflects the
     * current value regardless of how the field was populated (setValue, config append, or a silent
     * factory path that bypasses the overridden setValue). See the Roku ZoomRowList `wrap` field.
     */
    private isWrapEnabled;
    protected focusMotionEnabled(): boolean;
    /** ~330 ms per step; `animateToRow` runs faster, ~265 ms per row. */
    protected motionStepMs(_axis: MotionAxis): number;
    protected motionHoldDelayMs(): number;
    protected motionRows(): number;
    /** Unmeasured against the list focus model: keeps its own (see `ArrayGrid.listFocusModel`). */
    protected listFocusModel(): boolean;
    /** Focus regained mid-motion: unmeasured on a row list, so the settle alone publishes the landing. */
    protected publishMotionRegain(_motion: FocusMotion): void;
    /** A device ZoomRowList has no vertFocusDirection/horizFocusDirection fields to report. */
    protected directionFieldFor(_axis: MotionAxis): string;
    private zoomMotionWanted;
    private animateZoomRow;
    private animateZoomCol;
    protected canStepPast(target: {
        row: number;
        col: number;
    }): boolean;
    /**
     * Opening (DEVICE-MEASURED): `scrollingStatus` true; a row change then drops the old row's
     * `rowHasFocus`; the old item's `itemHasFocus` goes false; a row change publishes `rowUnfocused`.
     */
    protected openMotion(target: {
        row: number;
        col: number;
    }): void;
    protected emitMotionFrame(): void;
    /**
     * Settle (DEVICE-MEASURED). A row change: `currFocusRow`, `scrollingStatus` false, the new row's
     * `rowHasFocus` and item's `itemHasFocus`, `rowFocused`, `rowItemFocused`. A move along the row:
     * `scrollingStatus` false, `rowItemFocused`, `itemHasFocus`.
     */
    protected publishMotionSettle(motion: FocusMotion): void;
    /** The recorded indicator at its in-transit slot: a row change keeps it at the list top. */
    private motionIndicatorAt;
    /**
     * The indicator `renderRows` recorded. Read through a call because `renderContent` cleared the field
     * before drawing the rows, and TypeScript would otherwise keep it narrowed to `undefined`.
     */
    private recordedMotionIndicator;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected handleLeftRight(key: string): boolean;
    protected handleOK(press: boolean): boolean;
    /** A cell (`item<r>_<c>`, `focusItem`, `focusIndicator`) is its rendered item component's rect. */
    protected subpartSceneRect(itemNumber: string): Rect | undefined;
    /**
     * `item<r>` is row r, `{0, rowTop, rowWidth, rowHeight}` (DEVICE-MEASURED, OS 16.0,
     * `test/simulator/probes/grid-rect-probe` case `zr_base`), for the rows drawn in the last frame.
     */
    protected layoutSubpartRect(itemNumber: string): Rect | undefined;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Draws the rows from `firstRow` down, starting at `currentY`, until they pass the screen bottom. */
    private renderRows;
    private validateRenderPrerequisites;
    protected refreshContent(): void;
    private renderRow;
    /**
     * Lays out the row the motion is on: while it slides, a wrapping row (`wrapCount` items, 0 when it
     * doesn't wrap) moves under the fixed focus, otherwise the indicator glides. Records the in-transit
     * indicator, draws it now when it goes under the cells, and returns the first column to draw.
     */
    private placeMotionRow;
    private getRowContent;
    private canWrapRows;
    private canWrapItems;
    private normalizeRowIndex;
    private clampRowIndex;
    private getRowItemSpacing;
    private refreshRowWidth;
    private getRowMetrics;
    protected renderRowItemComponent(interpreter: Interpreter, itemVector: number[], cols: ContentNode[], itemRect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    private renderRowTitle;
    private renderRowCounter;
    private lerp;
}
//# sourceMappingURL=ZoomRowList.d.ts.map