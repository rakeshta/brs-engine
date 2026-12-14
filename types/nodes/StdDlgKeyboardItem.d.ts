import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { DynamicKeyboard } from "./DynamicKeyboard";
import { DynamicPinPad } from "./DynamicPinPad";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A content item that hosts a keyboard or pin pad inside a StandardDialog, selected by `keyLayout`
 * ("keyboard" or "pinpad"). Per Roku's spec it hosts a DynamicKeyboard / DynamicPinPad, which bring
 * voice entry. The item's `text` mirrors the entered string and `textEditBox` exposes the widget's
 * VoiceTextEditBox.
 */
export declare class StdDlgKeyboardItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private widget?;
    private keyPalette?;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    private applyLayout;
    get pinPad(): DynamicPinPad | undefined;
    get keyboard(): DynamicKeyboard | undefined;
    /** The focusable widget (pin pad or keyboard), if any. */
    get focusWidget(): Group | undefined;
    /**
     * Themes the embedded keyboard / pin pad from the dialog palette. Both the Dynamic key grid (its
     * glyph/focus colors) and the keyboard's text box resolve colors from the nearest ancestor
     * `palette` (RSGPalette) node, so we bridge the dialog's `Dialog*` colors onto a palette node
     * attached to the widget — the key grid and text box both inherit it — using the names they
     * expect.
     */
    private applyPalette;
    layoutItem(width: number): number;
}
//# sourceMappingURL=StdDlgKeyboardItem.d.ts.map