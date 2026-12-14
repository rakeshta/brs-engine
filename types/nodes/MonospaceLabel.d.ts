import { AAMember, BrsType, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Label } from "./Label";
/**
 * MonospaceLabel draws a single line of text with every character spaced at a fixed
 * distance, transforming a proportional font into a monospaced one. Each glyph is drawn
 * centered within its fixed-width character cell (see `firstCharTrueLeftAlign` for the
 * first-character exception). Available since Roku OS 14.0.
 */
export declare class MonospaceLabel extends Label {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected renderLabel(rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
    /** Trims trailing partial word back to the last word-break character (space, hyphen, or any in wordBreakChars). */
    private trimToBoundary;
}
//# sourceMappingURL=MonospaceLabel.d.ts.map