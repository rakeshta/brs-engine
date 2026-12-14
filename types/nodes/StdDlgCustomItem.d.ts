import { AAMember, IfDraw2D, Interpreter } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A free-form content-area item that hosts app-authored children with a custom layout. The owning
 * StdDlgContentArea drives its width through the layout algorithm: `fixedWidthField` (if set) is the
 * requested width, and the resolved width is reported back via the read-only `widthField`. The
 * children keep their own translations/sizes (the app lays them out). Set `focusable` to true to let
 * it gain focus (e.g. when it embeds a custom keyboard).
 *
 * Maps Roku's StdDlgCustomItem (extends StdDlgItemBase → Group; we collapse the abstract base onto
 * Group, matching the other StdDlg* items). Group's default renderNode draws the children.
 */
export declare class StdDlgCustomItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Measures the children's bounding height (union of translation + height; rotation/scale ignored).
     * Children laid out by a LayoutGroup only report a non-zero size after they have rendered once, so
     * the height can be 0 on the first pass and is corrected on the next frame (see renderNode).
     */
    private measureContentHeight;
    layoutItem(width: number): number;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Walks up to the owning StandardDialog (duck-typed via requestRelayout). */
    private getOwningDialog;
}
//# sourceMappingURL=StdDlgCustomItem.d.ts.map