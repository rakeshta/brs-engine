import { AAMember, BrsType, IfDraw2D, Interpreter } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { StandardDialog } from "./StandardDialog";
/**
 * StandardPinPadDialog — text/voice entry of numeric PIN codes (Roku's replacement for the legacy
 * PinDialog). Composed of a title area, a content area with optional message text plus a keyboard
 * item hosting a DynamicPinPad, and a button area. The base class handles layout, button wiring,
 * and close; this class adds the pad ⇄ buttons focus model.
 */
export declare class StandardPinPadDialog extends StandardDialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly keyboardItem;
    private contentDirty;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    /**
     * Rebuilds this dialog's content before StandardDialog lays the dialog out and the render
     * template derives the draw translation — the content drives the dialog's size, and the layout
     * recenters it from that size.
     */
    protected prepareRender(draw2D?: IfDraw2D): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private rebuildContent;
}
//# sourceMappingURL=StandardPinPadDialog.d.ts.map