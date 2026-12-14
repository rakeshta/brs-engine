import { AAMember, Interpreter, BrsType, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import { Group } from "./Group";
import { FieldKind, FieldModel } from "../SGTypes";
/**
 * SimpleLabel is a lightweight node for displaying a single line of text.
 * Unlike Label, it references its font through the `fontUri`/`fontSize` string
 * fields (rather than a Font node) and positions the text relative to its
 * translation using the `horizOrigin`/`vertOrigin` anchor fields.
 */
export declare class SimpleLabel extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected measured?: MeasuredText;
    private font?;
    private appliedFont?;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** Builds/updates the internal Font node from the `fontUri`/`fontSize` fields. */
    private refreshFont;
    getMeasured(): MeasuredText;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Measures and draws the single line of text, anchoring it to `rect`'s
     * position according to `horizOrigin`/`vertOrigin`. On return, `rect.x`/`rect.y`
     * are moved to the actual top-left of the drawn text.
     */
    protected renderLabel(rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
}
//# sourceMappingURL=SimpleLabel.d.ts.map