import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
export declare class ScrollableText extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly scrollbarWidth;
    private readonly trackBitmap;
    private readonly thumbOnBitmap;
    private readonly thumbOffBitmap;
    private customTrackBitmap;
    private customThumbBitmap;
    private scrollTopLine;
    private lineHeight;
    private totalLines;
    private visibleLines;
    private needsScroll;
    private linesDirty;
    private cachedNarrowLines;
    private cachedWideLines;
    private focused;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    handleKey(key: string, press: boolean): boolean;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private renderContent;
    private computeLines;
    private renderScrollbar;
}
//# sourceMappingURL=ScrollableText.d.ts.map