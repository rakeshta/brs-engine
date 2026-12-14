import { AAMember } from "brs-engine";
import { DynamicKeyboardBase } from "./DynamicKeyboardBase";
/**
 * DynamicKeyboard — voice-enabled full keyboard (alphanumeric + symbols + accents),
 * matching the legacy Keyboard layout. Typically used for emails or passwords.
 */
export declare class DynamicKeyboard extends DynamicKeyboardBase {
    readonly name: string;
    constructor(initializedFields?: AAMember[], name?: string);
}
//# sourceMappingURL=DynamicKeyboard.d.ts.map