import { FieldModel } from "../SGTypes";
import { AAMember } from "brs-engine";
import { Dialog } from "./Dialog";
import { Keyboard } from "./Keyboard";
export declare class KeyboardDialog extends Dialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly minHeight: number;
    protected readonly keyboard: Keyboard;
    private readonly keyboardY;
    private focus;
    constructor(initializedFields?: AAMember[], name?: string);
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    protected updateChildren(): void;
}
//# sourceMappingURL=KeyboardDialog.d.ts.map