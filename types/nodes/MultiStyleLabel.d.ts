import { AAMember, Interpreter, BrsType, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import { Group } from "./Group";
import { FieldKind, FieldModel } from "../SGTypes";
/**
 * MultiStyleLabel renders a single string of text using mixed styles (different
 * fonts, sizes, and colors) within one label. Styles are defined in the
 * `drawingStyles` field (an associative array of `{ fontSize, fontUri, color }`
 * associative arrays) and the `text` field uses simple markup tags
 * (`<styleName>...</styleName>`) to select which style draws each span. Text
 * outside any tag uses the `"default"` style if defined, otherwise the system
 * default font and the node's `color` field.
 *
 * Roku documents MultiStyleLabel as extending LabelBase; this codebase has no
 * standalone LabelBase class, so (like Label) it extends Group and inlines the
 * LabelBase fields.
 */
export declare class MultiStyleLabel extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected measured?: MeasuredText;
    /** Resolved styles keyed by lowercased style name. */
    private styles;
    private appliedStyles?;
    private defaultStyle?;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    getMeasured(): MeasuredText;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Lays out and draws the styled text. `rect.width`/`rect.height` carry the
     * `width`/`height` field values (the computed bounding box); the returned
     * MeasuredText carries the rendered block size for bounding-rect tracking.
     */
    protected renderLabel(rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
    protected setEllipsized(ellipsized: boolean): void;
    /** (Re)builds the resolved styles map when `drawingStyles`/`color` change. */
    private buildStyles;
    /** A drawing style's fontSize may be a number or an `{ fhd, hd }` map. */
    private resolveFontSize;
    /** The implicit default style: a system-default font plus the node's `color`. */
    private getDefaultStyle;
    /** Resolves a style name to a draw font + color, falling back to default. */
    private resolveStyle;
    /** Parses the markup `text` into runs of `{ text, style }`. */
    private parseRuns;
    /** Resolves runs to measured, style-aware tokens (words, spaces, newlines). */
    private tokenize;
    private makeLine;
    /** Builds the single line rendered when `wrap` is false (up to first newline). */
    private singleLine;
    /** Greedily wraps tokens into lines no wider than `width`, breaking at newlines. */
    private wrapTokens;
    /** Splits a token wider than `width` into character-level pieces. */
    private breakToken;
    /**
     * Trims a line to fit `maxWidth` and appends the ellipsis. Used both for
     * width overflow and for line-count truncation, so it always ends with the
     * ellipsis. `onBoundary` ellipsizes by whole words; otherwise by characters.
     */
    private ellipsizeTokenLine;
}
//# sourceMappingURL=MultiStyleLabel.d.ts.map