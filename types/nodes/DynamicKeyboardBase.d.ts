import { AAMember, IfDraw2D, Interpreter } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { VoiceTextEditBox } from "./VoiceTextEditBox";
import { DynamicKeyGrid } from "./DynamicKeyGrid";
import { KeyInset, KeyLayout } from "./kdf/KeyDefinition";
/**
 * Abstract base for the Dynamic voice keyboards. Combines a DynamicKeyGrid (the
 * keys) and a VoiceTextEditBox (the display), wiring key selection to text edits
 * and keyboard-mode switching. Subclasses install a Key Definition File and
 * configure the VoiceTextEditBox.
 */
export declare class DynamicKeyboardBase extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    readonly textEditBox: VoiceTextEditBox;
    readonly keyGrid: DynamicKeyGrid;
    private readonly textBoxHeight;
    private readonly gap;
    private lastHideTextBox;
    private armedShift?;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Installs a Key Definition File, initial mode, and optional keyboard background
     * image (e.g. "keyboard_full") shared with the legacy nodes, along with the cell
     * insets that align the keys to the background's drawn cells.
     */
    protected setKeyDefinition(layout: KeyLayout, initialMode: string, background?: {
        name: string;
        insetFHD: KeyInset;
        insetHD: KeyInset;
    }): void;
    /** Configures the internal VoiceTextEditBox. */
    protected configureVoiceBox(opts: {
        voiceEntryType: string;
        voiceEnabled: boolean;
        maxTextLength: number;
    }): void;
    /** Re-syncs the text box and node dimensions from the key grid (e.g. after a custom KDF loads). */
    private syncSize;
    private layoutChildren;
    /**
     * Gives an extending component's `keySelected(key as string) as boolean` interface function
     * (per the DynamicCustomKeyboard spec) first chance to handle a key selection. Returning true
     * means "handled" and skips the default handler; false, or the function not being declared,
     * falls through to applyKey.
     */
    private dispatchKeySelected;
    /**
     * Applies a selected key (its strOut or label) to the text and keyboard mode. Shift is one-shot
     * (device-observed): it toggles `<Set>Shift`, and the next key of any other kind clears it.
     */
    protected applyKey(out: string): void;
    private insertText;
    private backspace;
    /**
     * Splits the key grid's mode into its character set and case, e.g. "SymbolsShift" →
     * { set: "Symbols", suffix: "Shift" } (no suffix reads as Lower); undefined for a layout without modes.
     */
    private modeParts;
    /**
     * Writes `<set><suffix>` to the key grid's mode (`set` defaults to the current one); a no-op for a
     * layout without modes. The device rewrites the mode even when unchanged, so observers fire.
     */
    private writeMode;
    /**
     * Toggles the one-shot shift: `<Set>Shift` in lower case, or `<Set>Upper` for one key under caps
     * lock (the mode stays Upper) or when the layout has no `<Set>Shift` grid.
     */
    private toggleShift;
    /** Clears and returns the pending shift, unless the mode changed since it was set (then just clears). */
    private takeArmedShift;
    /**
     * Themes the keyboard from its resolved RSGPalette, mirroring how StandardDialog applies its
     * palette to its parts. The DynamicKeyGrid resolves and applies its own key colors while it
     * renders (walking up to the nearest palette), but the shared VoiceTextEditBox reads a plain
     * `textColor` field — so push the resolved PrimaryTextColor onto it (with the same default
     * fallback the key grid uses) so the typed text and PIN digits match the key labels under a
     * custom palette. `resolvePaletteColor` walks from this node up to the nearest ancestor palette.
     */
    protected applyPalette(): void;
    handleKey(key: string, press: boolean): boolean;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=DynamicKeyboardBase.d.ts.map