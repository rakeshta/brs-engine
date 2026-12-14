import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Button } from "./Button";
/**
 * A single button in a StandardDialog's button area. Extends Button so it renders and handles focus
 * like any list button; the owning StdDlgButtonArea (a ButtonGroup) lays the buttons out and drives
 * focus/selection. Authored as `<StdDlgButton text="…" />` children or created from a dialog's
 * `buttons` array.
 */
export declare class StdDlgButton extends Button {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
}
//# sourceMappingURL=StdDlgButton.d.ts.map