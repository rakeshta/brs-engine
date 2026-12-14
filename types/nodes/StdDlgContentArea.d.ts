import { AAMember } from "brs-engine";
import { Group } from "./Group";
export declare class StdDlgContentArea extends Group {
    readonly name: string;
    private readonly itemGap;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Removes all current content items. */
    clearItems(): void;
    /** Appends a content item. */
    addItem(item: Group): void;
    /**
     * Stacks the content items (StdDlgTextItem, StdDlgBulletTextItem, StdDlgKeyboardItem, …)
     * vertically for the given width and returns the total height. Items that don't participate in
     * layout keep their own translation/size (e.g. the centered StdDlgProgressItem).
     */
    layoutArea(width: number): number;
}
//# sourceMappingURL=StdDlgContentArea.d.ts.map