import { AAMember, IfDraw2D, Interpreter } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { StandardDialog } from "./StandardDialog";
/**
 * StandardProgressDialog — shows a spinning progress indicator with a short message (Roku's
 * replacement for the legacy ProgressDialog). Comprised of an optional StdDlgTitleArea and a
 * StdDlgContentArea containing a StdDlgProgressItem. Layout/centering is handled by StandardDialog.
 */
export declare class StandardProgressDialog extends StandardDialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly progressItem;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Applies the default message before StandardDialog lays the dialog out — the message drives the
     * content height, which the layout then sizes and recenters the dialog from.
     */
    protected prepareRender(draw2D?: IfDraw2D): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=StandardProgressDialog.d.ts.map