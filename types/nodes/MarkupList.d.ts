import { AAMember, Interpreter, BrsType, IfDraw2D, Rect } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { ArrayGrid } from "./ArrayGrid";
export declare class MarkupList extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_list.9.png";
    protected readonly gap: number;
    private itemComponentErrorLogged;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** A list draws its indicator under the items unless `drawFocusFeedbackOnTop` is written true. */
    protected focusOnTopByDefault(): boolean;
    protected focusMotionEnabled(): boolean;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Draws viewport rows `firstRow`..`lastRow - 1`, advancing `itemRect` down the list. */
    private renderRows;
    protected focusMargins(): {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
    /**
     * Outset of the reported rect on the left, right and top: 24/6 HD and 36/9 FHD, whatever the focus
     * bitmap. The bottom one is in `reportedExtent`. DEVICE-MEASURED (OS 16.0,
     * `test/simulator/probes/grid-rect-probe`). The drawn focus frame uses `marginX`/`marginY` instead.
     */
    protected rectMargins(): {
        x: number;
        y: number;
    };
    /**
     * DEVICE-MEASURED (OS 16.0, `grid-rect-probe`, HD and FHD): every laid-out row plus the spacing after
     * it, the last one included, outset once per list: `rectMargins().y` above, five times that below.
     */
    protected reportedExtent(numRows: number, itemSize: number[], firstRow: number): {
        width: number;
        height: number;
    };
}
//# sourceMappingURL=MarkupList.d.ts.map