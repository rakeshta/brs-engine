import { AAMember, BrsType, IfDraw2D, Interpreter } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { KeyInset, KeyLayout } from "./kdf/KeyDefinition";
/**
 * Default keyboard palette colors used when no RSGPalette is found in the scene graph (the gray
 * background / white text default from the DynamicKeyGrid spec). Shared with DynamicKeyboardBase so
 * the key grid and the text edit box fall back to the same theme.
 */
export declare const DEFAULT_KEYBOARD_PALETTE: Record<string, number>;
/**
 * DynamicKeyGrid implements a grid of keys defined by a Key Definition File (KDF).
 * Used internally by the DynamicKeyboardBase subclasses or as a standalone node.
 */
export declare class DynamicKeyGrid extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /** Optional callback invoked (with the key's strOut/label) on every selection. */
    onKeySelected?: (out: string) => void;
    private layout?;
    private renderedKeys;
    private focusIndex;
    private readonly disabledSet;
    private popup?;
    private focusActive;
    private lastFocusTime;
    private popupSuppressed;
    private readonly font;
    private readonly bmpFocus?;
    private bmpBackground?;
    private bmpKeyCell?;
    private keyCells;
    private inset?;
    private readonly keyFocusDelta;
    private readonly bmpIcons;
    private static readonly ICON_NAMES;
    /**
     * Maps Roku's own documented `theme:` bitmap identifiers for the Dynamic keyboards (as used
     * by the reference KDF examples and real device KDFs, e.g. Roku's dynamic-voice-enabled-
     * keyboards sample app) to this engine's bundled substitute icon (`ICON_NAMES`/`bmpIcons`).
     * The engine doesn't ship Roku's actual system theme bitmaps, so both the base and "Focus"/
     * "Off" variant of a given key resolve to the same bundled asset — built from each family's
     * base name list rather than spelled out pairwise, so that invariant holds by construction.
     */
    private static readonly THEME_ICON_ALIASES;
    private readonly hoverDelay;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Installs a Key Definition File directly (used by the built-in keyboards). */
    setLayout(layout: KeyLayout): void;
    /**
     * Loads a resolution-specific keyboard background bitmap (e.g. "keyboard_full"),
     * drawn at natural size like the legacy nodes, with the matching cell inset so
     * the keys land on the drawn cells.
     */
    setBackground(name: string, insetFHD: KeyInset, insetHD: KeyInset): void;
    /** Called by the owning keyboard each render so focus only shows while focused. */
    setFocusActive(active: boolean): void;
    get mode(): string;
    private rebuild;
    /** Whether some grid of the layout lists `mode` among its `modes`. */
    hasMode(mode: string): boolean;
    private keyFocusable;
    /**
     * Publishes the focused key. When focus `moved` to another key, also restarts the hover dwell
     * timer and clears any pop-up suppression, so the timer applies again on the new key; a relayout
     * that keeps the same key (a mode change) leaves them alone.
     */
    private updateKeyFocused;
    private selectKey;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    private loadKeyDefinition;
    private jumpToKey;
    private setKeyDisabled;
    handleKey(key: string, press: boolean): boolean;
    private moveFocus;
    /**
     * Ranks moving left/right from `cur` to `key`: 0 for the same row, 1 for a key in another section
     * that doesn't span the row (`cy`), so uneven sections stay reachable; undefined (not allowed) for
     * another row of the same section. Up/down are always tier 0.
     */
    private rowTier;
    /**
     * Finds the nearest focusable key in a direction, or with `wrap` the one at the opposite edge,
     * aligned to the current key (left/right: see rowTier); undefined if none.
     */
    private findNeighbor;
    private handleOK;
    private triggersInclude;
    private openPopup;
    private handlePopupKey;
    private getPaletteColor;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Draws `keyboard_key.9.png` on each key cell: the background of a layout with no bundled one. */
    private renderKeyCells;
    /**
     * One cell per rendered key (blank keys included; null rows have none), as the device draws.
     * A cell extends 1px over a key adjoining its right or bottom edge, so the asset's half-weight
     * borders composite into one full-weight divider; edges facing no key keep the lighter border.
     */
    private computeKeyCells;
    /**
     * Resolves a key's `icon`/`focusIcon` URI to a bitmap. A `theme:<name>` URI names one of
     * Roku's own built-in Dynamic Keyboard theme bitmaps (`THEME_ICON_ALIASES`), mapped to this
     * node's bundled substitute asset (`bmpIcons`) since the engine doesn't ship Roku's actual
     * theme graphics; any other URI (`pkg:/`, `common:/`, ...) is loaded generically, exactly
     * like a custom KDF's own package image.
     */
    private resolveIcon;
    private renderKeyContent;
    private renderPopup;
}
//# sourceMappingURL=DynamicKeyGrid.d.ts.map