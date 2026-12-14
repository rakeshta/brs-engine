import { AAMember } from "brs-engine";
import { DynamicKeyboardBase } from "./DynamicKeyboardBase";
/**
 * DynamicCustomKeyboard — voice-enabled keyboard with a developer-supplied layout.
 * The app must set `keyGrid.keyDefinitionUri` to a custom Key Definition File; the
 * DynamicKeyGrid loads and parses it. Default key-selection handling is inherited
 * from DynamicKeyboardBase (insert label, clear, backspace, space, etc.).
 */
export declare class DynamicCustomKeyboard extends DynamicKeyboardBase {
    readonly name: string;
    constructor(initializedFields?: AAMember[], name?: string);
}
//# sourceMappingURL=DynamicCustomKeyboard.d.ts.map