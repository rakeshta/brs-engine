/**
 * Key Definition File (KDF) model and layout engine for the Dynamic voice keyboards.
 *
 * A KDF is a JSON description of a keyboard layout organized as a hierarchy of
 * KeyLayout → Section → Grid (per mode) → Row → Key. See the Roku reference
 * `scenegraph/dynamic-voice-keyboard-nodes/key-definition-file.md` for the spec.
 *
 * `computeLayout()` flattens the selected grid of every section into absolutely
 * positioned, renderable keys, applying the spec's size-distribution rules.
 */
export interface KeySuggestions {
    options?: string | string[];
    triggers?: string | string[];
}
export interface KeyDef {
    keyWidthFHD?: number;
    keyWidthHD?: number;
    /** Text drawn on the key (mutually exclusive with `icon`, per spec). */
    label?: string;
    /** Bitmap URI drawn on the key when there is no `label`. */
    icon?: string;
    /** Bitmap URI drawn instead of `icon` while the key is focused. */
    focusIcon?: string;
    /** String emitted to keyFocused/keySelected; falls back to `label` when unset. */
    strOut?: string;
    autoRepeat?: number;
    disabled?: number;
    suggestions?: KeySuggestions;
}
export interface RowDef {
    rowHeightFHD?: number;
    rowHeightHD?: number;
    /** Omitted (or a null Row, e.g. `{}`) renders as blank, unfocusable space. */
    keys?: KeyDef[];
}
export interface GridDef {
    gridHeightFHD?: number;
    gridHeightHD?: number;
    modes?: string | string[];
    rows: RowDef[];
}
export interface SectionDef {
    sectionWidthFHD?: number;
    sectionWidthHD?: number;
    grids: GridDef[];
}
export interface KeyLayout {
    keyboardWidthFHD?: number;
    keyboardHeightFHD?: number;
    keyboardWidthHD?: number;
    keyboardHeightHD?: number;
    sections: SectionDef[];
}
/** A single key flattened to absolute coordinates, ready to render and navigate. */
export interface RenderedKey {
    section: number;
    row: number;
    col: number;
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    /** Bitmap URI to draw when the key has no label (mutually exclusive with `label`, per spec). */
    icon?: string;
    /** Bitmap URI to draw instead of `icon` while the key is focused. */
    focusIcon?: string;
    /** The value emitted via keyFocused/keySelected: strOut when set, otherwise label. */
    out: string;
    /** Raw strOut (may be empty for plain label keys). */
    strOut: string;
    disabled: boolean;
    autoRepeat: boolean;
    suggestions?: KeySuggestions;
    /** Whether the key has a label or an icon/focusIcon to draw (false for a blank spacer key). */
    hasContent: boolean;
    /** Whether the key can receive focus (false for blank keys and disabled keys). */
    focusable: boolean;
}
type Resolution = "FHD" | "HD";
/** Normalizes a Grid's `modes` (string | string[] | undefined) to a string array. */
export declare function modesOf(grid: GridDef): string[];
/**
 * Selects the Grid of a Section to display for the given mode.
 * - A section with a single grid always uses that grid.
 * - Otherwise the grid whose `modes` contains `mode` is used.
 * - A grid with no `modes` acts as a fallback shared across all modes.
 */
export declare function selectGrid(section: SectionDef, mode: string): GridDef | undefined;
/** Returns the keyboard's overall [width, height] for the resolution. */
export declare function keyboardSize(layout: KeyLayout, res: Resolution): [number, number];
/** Margins (in keyboard pixels) between the background bitmap edges and the key cells. */
export interface KeyInset {
    top: number;
    right: number;
    bottom: number;
    left: number;
}
/**
 * Flattens the layout into absolutely positioned keys for the given mode and
 * resolution. Coordinates are relative to the keyboard's top-left corner. The
 * optional `inset` carves out the margins that surround the key cells in the
 * keyboard background bitmap, so the keys land on the drawn cells; such a layout
 * keeps exact sizes to match the bitmap, any other is sized in whole pixels.
 */
export declare function computeLayout(layout: KeyLayout, mode: string, res: Resolution, inset?: KeyInset): RenderedKey[];
export {};
//# sourceMappingURL=KeyDefinition.d.ts.map