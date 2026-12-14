import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, Interpreter, BrsType, RoBitmap, IfDraw2D, Rect } from "brs-engine";
import { ArrayGrid } from "./ArrayGrid";
import { ContentNode } from "./ContentNode";
export declare class LabelList extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_list.9.png";
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** A list draws its indicator under the items unless `drawFocusFeedbackOnTop` is written true. */
    protected focusOnTopByDefault(): boolean;
    protected focusMotionEnabled(): boolean;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected renderContent(_interpreter: Interpreter, rect: Rect, _rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Draws viewport rows `firstRow`..`lastRow - 1`, advancing `itemRect` down the list. */
    private renderRows;
    protected renderItem(index: number, item: ContentNode, rect: Rect, opacity: number, nodeFocus: boolean, itemFocus: boolean, draw2D?: IfDraw2D): void;
    protected renderUnfocused(index: number, text: string, rect: Rect, opacity: number, iconGap: number, iconColor: boolean, iconBmp?: RoBitmap, draw2D?: IfDraw2D): void;
    protected renderFocused(index: number, text: string, rect: Rect, opacity: number, nodeFocus: boolean, iconGap: number, iconColor: boolean, iconBmp?: RoBitmap, draw2D?: IfDraw2D): void;
    protected focusMargins(): {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
    protected renderIcon(bmp: RoBitmap, rect: Rect, opacity: number, draw2D?: IfDraw2D, color?: number): void;
}
//# sourceMappingURL=LabelList.d.ts.map