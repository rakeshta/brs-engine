import { FieldModel } from "../SGTypes";
import { AAMember, Interpreter, IfDraw2D, Rect } from "brs-engine";
import { ArrayGrid } from "./ArrayGrid";
export declare class MarkupGrid extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_grid.9.png";
    protected readonly marginX: number;
    protected readonly marginY: number;
    protected readonly gap: number;
    protected scrollCol: number;
    private itemComponentErrorLogged;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Outset of the reported rect on the left, right and top: 22 at both resolutions, whatever the focus
     * bitmap or `drawFocusFeedback`, and also while hidden. The bottom one is in `reportedExtent`.
     * DEVICE-MEASURED (OS 16.0, `test/simulator/probes/grid-rect-probe`). The drawn focus frame uses
     * `marginX`/`marginY` (focusMargins) instead.
     */
    protected rectMargins(): {
        x: number;
        y: number;
    };
    /**
     * DEVICE-MEASURED (OS 16.0, `grid-rect-probe`, HD and FHD):
     *  - width: every column plus the spacing after it, except a single column's.
     *  - height: every laid-out row plus the spacing after it, the last one included.
     *  - the bottom outset is PosterGrid's: the top one plus `gridBottomAllowance`, unless the grid is a
     *    horizontal strip (`isHorizontalStrip`).
     */
    protected reportedExtent(numRows: number, itemSize: number[], firstRow: number): {
        width: number;
        height: number;
    };
    /** A grid lays its columns out from columnWidths/columnSpacings; per the reference, lists do not. */
    protected usesColumnWidths(): boolean;
    protected focusMotionEnabled(): boolean;
    protected motionStepMs(axis: "row" | "col"): number;
    protected motionHoldDelayMs(): number;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    /** Columns that fit fully on screen; falls back to numCols when the pitch is degenerate. */
    private maxVisibleColumns;
    protected updateHorizScroll(index: number): void;
    protected resetFocusForNewContent(freshContent: boolean): void;
    protected handleLeftRight(key: string): boolean;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Whether `itemComponentName` names a component; logs the failure once when it doesn't. */
    private itemComponentExists;
    /** Draws viewport rows `firstRow`..`lastRow - 1`, advancing `itemRect` down the grid. */
    private renderGridRows;
    /**
     * Draws the wrap or section divider above a row when one goes there, and returns the height it takes
     * (0 when there is none).
     */
    private renderRowDivider;
}
//# sourceMappingURL=MarkupGrid.d.ts.map