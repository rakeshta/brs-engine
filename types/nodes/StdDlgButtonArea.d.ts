import { AAMember } from "brs-engine";
import { ButtonGroup } from "./ButtonGroup";
/**
 * The button row positioned at the bottom of a StandardDialog. Extends ButtonGroup so it reuses the
 * existing button rendering, focus, and up/down navigation, while holding its buttons as real child
 * nodes (StdDlgButton when authored in XML, or Button created from a `buttons` array) — so
 * `getChild(buttonFocused)` and `buttonSelected`/`buttonFocused` work as documented.
 */
export declare class StdDlgButtonArea extends ButtonGroup {
    readonly name: string;
    constructor(initializedFields?: AAMember[], name?: string);
    get hasButtons(): boolean;
    /** Replaces the displayed buttons; pass the dialog's `buttons` string array. */
    setButtons(buttons: string[]): void;
    /** Sizes the row to the given content width and returns its total height. */
    layoutArea(width: number): number;
}
//# sourceMappingURL=StdDlgButtonArea.d.ts.map