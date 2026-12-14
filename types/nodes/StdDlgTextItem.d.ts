import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A block of text inside a StandardDialog's content area. Resolves its color and font from the
 * dialog palette via the `namedTextStyle` field ("normal" / "secondary" / "bold"). By default the
 * text wraps across multiple lines (a Label) and the item grows to fit. When `scrollable` is true it
 * uses a ScrollableText: the text wraps inside a fixed-height viewport and scrolls vertically (with a
 * scrollbar) when it overflows. Extends Group (Roku's StdDlgItemBase is an abstract Group subclass).
 */
export declare class StdDlgTextItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /** Width reserved by ScrollableText for its scrollbar (mirrors that node's constants). */
    private readonly scrollbarWidth;
    /** Cap for the scrollable viewport height; longer text scrolls within it. */
    private readonly maxViewport;
    private textNode;
    /** The font URI last applied to the text node, so layout only re-sets it on a real change
     * (ScrollableText resets its scroll position whenever its font is set). */
    private appliedFont?;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Creates the text node matching the current `scrollable` value and links it to `text`. */
    private buildTextNode;
    /**
     * The focusable widget for this item, used by the dialog's focus navigation. Only a scrollable
     * text item exposes one (its ScrollableText, which scrolls on up/down); a plain text block has none.
     */
    getFocusWidget(): Group | undefined;
    /** Rebuilds the text node if `scrollable` changed since it was last created. */
    private syncTextNode;
    /** Measures the wrapped height of `text` at the given width using a throwaway Label. */
    private measureWrappedHeight;
    layoutItem(width: number): number;
}
//# sourceMappingURL=StdDlgTextItem.d.ts.map