import { BrsType, RoAssociativeArray } from "brs-engine";
import { Node } from "./Node";
import { Group } from "./Group";
/**
 * Shared base for the Standard Dialog Framework content items (StdDlgTextItem,
 * StdDlgBulletTextItem, StdDlgKeyboardItem, …). Maps to Roku's abstract `StdDlgItemBase`,
 * which extends `Group`; concrete items extend `Group` directly (matching the existing
 * `StdDlg*` files) and implement `layoutItem` so the owning content area can stack them.
 */
export interface StdDlgItem {
    /**
     * Positions/sizes the item for the given content width and returns its measured height.
     * Called by the content area during the dialog's layout pass.
     */
    layoutItem(width: number): number;
}
/** Type guard used by content areas to find items that participate in vertical layout. */
export declare function isStdDlgItem(node: BrsType): node is Group & StdDlgItem;
/**
 * Walks up the node tree to the owning dialog and returns its resolved palette colors. The
 * dialog (StandardDialog or a subclass) exposes `getPaletteColors()`; duck-typing avoids an
 * import cycle with StandardDialog.
 */
export declare function getDialogColors(node: Node): RoAssociativeArray;
/** Reads a palette color by name, falling back to the provided hex string when absent. */
export declare function colorFromPalette(colors: RoAssociativeArray, name: string, fallback: string): number;
//# sourceMappingURL=StdDlgItemBase.d.ts.map