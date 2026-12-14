import { FieldModel } from "../SGTypes";
import { AAMember } from "brs-engine";
import { Dialog } from "./Dialog";
export declare class PinDialog extends Dialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly minHeight: number;
    private readonly pinPadNode;
    private readonly privacyHint;
    private readonly pinPadY;
    private readonly privacyHintHeight;
    constructor(initializedFields?: AAMember[], name?: string);
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    protected updateChildren(): void;
}
//# sourceMappingURL=PinDialog.d.ts.map