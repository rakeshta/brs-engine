import { AAMember, BrsType, IfDraw2D, Interpreter } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { StandardDialog } from "./StandardDialog";
/**
 * StandardMessageDialog — displays a message to the user with (top to bottom): one or more blocks
 * of text, an optional bulleted/numbered/lettered list, one or more blocks of bottom text, and a
 * button area. Composed from the StandardDialog framework building blocks; the base class handles
 * layout, focus, button wiring, and back/close.
 */
export declare class StandardMessageDialog extends StandardDialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private contentDirty;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Rebuilds this dialog's content before StandardDialog lays the dialog out and the render
     * template derives the draw translation — the content drives the dialog's size, and the layout
     * recenters it from that size.
     */
    protected prepareRender(draw2D?: IfDraw2D): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private rebuildContent;
}
//# sourceMappingURL=StandardMessageDialog.d.ts.map