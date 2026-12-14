import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { PinPad } from "./PinPad";
/**
 * ParentalControlPinPad — a PinPad variant used to gate blocked content. Differences from PinPad:
 *
 * - `pin`, `pinLength`, and `secureMode` are private to BrightScript (writes are ignored;
 *   `secureMode` is forced to true).
 * - Adds a read-only `pinSuccess` field: "incomplete" until a full PIN is entered, then "true" if
 *   it matches the configured parental-control PIN or "false" otherwise (entry is auto-cleared on
 *   a mismatch).
 *
 * The engine has no device-level parental PIN, so the expected PIN is read from the registry under
 * {@link ParentalControlPinPad.expectedPinKey}; tests/apps set it via `BrsDevice.registry`. When no
 * expected PIN is configured, a complete entry resolves to "false".
 */
export declare class ParentalControlPinPad extends PinPad {
    readonly name: string;
    /** Registry key holding the expected parental-control PIN. */
    static readonly expectedPinKey = "brs.parentalControlPin";
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    private setPinSuccess;
    private evaluatePin;
}
//# sourceMappingURL=ParentalControlPinPad.d.ts.map