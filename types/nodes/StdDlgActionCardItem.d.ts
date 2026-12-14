import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A focusable content-area item that highlights its child nodes on a rectangular background
 * (tinted with the palette's DialogFootprintColor) and adds an optional icon:
 *
 * - `more_info`  → a right-arrow icon on the right of the children.
 * - `checkbox`   → a check box on the left; checked when `iconStatus` is true.
 * - `radiobutton`→ a radio indicator on the left; filled when `iconStatus` is true.
 *
 * The icon is tinted with DialogFocusItemColor when focused, DialogTextColor otherwise. Pressing OK
 * while focused fires the `selected` field so the app can react. Maps Roku's StdDlgActionCardItem
 * (extends StdDlgItemBase → Group; we collapse the abstract base onto Group, matching the other
 * StdDlg* items).
 *
 * Note: the common volume has no dedicated radio-circle assets, so the radio indicator approximates
 * with the pin-pad dot (filled) and the empty checkbox (unfilled).
 */
export declare class StdDlgActionCardItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly background;
    private readonly icon;
    private readonly iconSize;
    private readonly gap;
    private readonly pad;
    constructor(initializedFields?: AAMember[], name?: string);
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    /** App-authored renderable children (everything except the background and icon helpers). */
    private contentChildren;
    private childHeight;
    layoutItem(width: number): number;
    /** Resolves the icon image for the current type/status (empty when no icon). */
    private iconUri;
    private updateVisuals;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=StdDlgActionCardItem.d.ts.map