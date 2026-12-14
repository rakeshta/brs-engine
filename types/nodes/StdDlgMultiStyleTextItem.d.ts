import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A line of mixed-style text inside a StandardDialog's content area. Mirrors Roku's
 * StdDlgMultiStyleTextItem: the `drawingStyles` associative array defines named font styles
 * (fontSize / fontUri / color) and the `text` field uses `<style>…</style>` markup to switch
 * styles. Rendering is delegated to a wrapping MultiStyleLabel child; the `text`/`drawingStyles`
 * fields are shared with it. Untagged text without a "default" style falls back to the dialog's
 * text color. Extends Group (Roku's StdDlgItemBase is an abstract Group subclass).
 */
export declare class StdDlgMultiStyleTextItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly label;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Creates the wrapping MultiStyleLabel and shares the `text`/`drawingStyles` fields with it. */
    private buildLabel;
    layoutItem(width: number): number;
}
//# sourceMappingURL=StdDlgMultiStyleTextItem.d.ts.map