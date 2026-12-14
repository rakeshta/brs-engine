import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
/**
 * A freeform decorative area placed on the left or right of a custom StandardDialog, beside the
 * vertical column of StdDlg*Area nodes. It holds arbitrary app-authored children (Poster, Label, …),
 * never gains key focus, and a dialog may contain only one. The owning StandardDialog reads this
 * node's fields to position it, size the dialog, and draw the optional divider; this node only
 * measures its own children so the dialog can lay it out.
 *
 * Maps Roku's StdDlgSideCardArea (extends StdDlgAreaBase → Group); like the other area nodes we
 * collapse the abstract base onto Group.
 */
export declare class StdDlgSideCardArea extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Resolves the side card's size for the dialog's layout pass as the union of its children's
     * bounding rectangles (using each child's translation + width/height; rotation/scale ignored —
     * a pragmatic approximation). The width comes from the `width` field when set (> 0), otherwise
     * it defaults to the children's bounding width. Returns the resolved width/height and stores
     * them on this node.
     *
     * Note: the spec defaults the auto width (0) to the StdDlgContentArea's bounding width; because
     * our content items fill the available column width, that would be degenerate, so we use this
     * card's own children bounding width instead (which matches the visible examples).
     */
    layoutSideCard(): {
        width: number;
        height: number;
    };
}
//# sourceMappingURL=StdDlgSideCardArea.d.ts.map