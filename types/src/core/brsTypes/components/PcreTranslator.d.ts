/**
 * Translates PCRE patterns (what a Roku's `roRegex` compiles) into JavaScript `RegExp` source.
 *
 * Rewrites are done in a single scanner that skips escapes and character classes. Constructs JavaScript
 * lacks and the way each is handled:
 * - inline options `(?i)`, `(?-i)`, `(?i:...)`: a leading `(?flags)` becomes JS flags; anywhere else the
 *   `i`/`m`/`s` options are emulated in the pattern text (letters become `[aA]`, `^`/`$`/`.` are rewritten),
 *   since JS regexp modifiers are not available in every supported runtime. `x` is always emulated;
 * - possessive quantifiers `X*+` and atomic groups `(?>X)` become `(?=(X))\N`, which adds a capture group.
 *   `groupMap` maps the pattern's own group numbers to the compiled ones, so callers can hide the extras;
 * - `(?#...)` comments, `(?P<n>...)`/`(?P=n)` named groups, `\A`, `\z`, `\Z`, `\Q...\E`, POSIX classes
 *   (`[[:digit:]]`), `\p{..}` (compiled with the `u` flag) and `\x{...}`.
 */
export interface PcreTranslation {
    /** Pattern source to hand to `new RegExp()`. */
    source: string;
    /** Flags to hand to `new RegExp()`. */
    flags: string;
    /** `groupMap[n]` is the compiled group number of the pattern's capture group `n` (`groupMap[0]` is `0`). */
    groupMap: number[];
    /** `true` when the compiled pattern has capture groups the original pattern does not. */
    /** Compiled group numbers added by the translation, in ascending order. */
    extraGroups: number[];
    /** `true` when the pattern uses syntax that cannot be translated and is known to be wrong. */
    invalid: boolean;
}
/**
 * Translates a PCRE `pattern` for JavaScript.
 * @param pattern Pattern as passed to CreateObject
 * @param flags Flags to apply: any of `g`, `i`, `m`, `s` (JS) and `x` (free-spacing, handled here)
 */
export declare function translatePcre(pattern: string, flags: string): PcreTranslation;
