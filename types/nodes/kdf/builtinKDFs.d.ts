/**
 * Built-in Key Definition Files for the fixed-layout Dynamic keyboards.
 *
 * Transcribed from the Roku reference KDF examples
 * (`scenegraph/dynamic-voice-keyboard-nodes/key-definition-file.md`), including its `theme:*`
 * icon identifiers verbatim — the same ones real device KDFs use (e.g. Roku's own
 * dynamic-voice-enabled-keyboards sample app). The engine maps each to a bundled substitute
 * bitmap (`DynamicKeyGrid.THEME_ICON_ALIASES`/`resolveIcon()`) since it doesn't ship Roku's
 * actual system theme graphics.
 */
import { KeyLayout } from "./KeyDefinition";
/** DynamicPinPad — single numeric 3×4 grid (1-9, clear/0/backspace). Sized to the legacy keyboard_pinpad.png. */
export declare const dynamicPinPadKDF: KeyLayout;
/** DynamicMiniKeyboard — 6×6 a-z/0-9 grid plus a clear/space/backspace row. Sized to the legacy keyboard_mini.png. */
export declare const dynamicMiniKeyboardKDF: KeyLayout;
/**
 * DynamicKeyboard — full WiFi-style keyboard matching the legacy Keyboard layout.
 * Four sections: modifier sidebar, alpha grids (ABC123/Symbols/Accents × Lower/Upper),
 * numeric+symbol grid, and a mode-toggle sidebar.
 */
export declare const dynamicKeyboardKDF: KeyLayout;
//# sourceMappingURL=builtinKDFs.d.ts.map