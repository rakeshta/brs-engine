import { AAMember } from "brs-engine";
import { DynamicKeyboardBase } from "./DynamicKeyboardBase";
/**
 * DynamicPinPad — voice-enabled numeric PIN pad, matching the legacy PinPad. The
 * VoiceTextEditBox displays a per-digit underline for each of the `maxTextLength`
 * digits rather than flowing text.
 */
export declare class DynamicPinPad extends DynamicKeyboardBase {
    readonly name: string;
    constructor(initializedFields?: AAMember[], name?: string);
    handleKey(key: string, press: boolean): boolean;
}
//# sourceMappingURL=DynamicPinPad.d.ts.map