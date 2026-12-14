import { FieldModel } from "../SGTypes";
import { TextEditBox } from "./TextEditBox";
import { AAMember, IfDraw2D, Interpreter } from "brs-engine";
export declare class VoiceTextEditBox extends TextEditBox {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private pinPadMode;
    private pinPadSlots;
    private pinPadFont?;
    private pinPadBg?;
    private readonly pinSecureChar;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Enables the per-digit underline display used by DynamicPinPad. With no (or a zero) slot
     * count the number of slots tracks `maxTextLength`, so apps can resize the pin via that field.
     */
    setPinPadMode(slots?: number): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=VoiceTextEditBox.d.ts.map