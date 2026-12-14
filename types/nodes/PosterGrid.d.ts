import { AAMember, Interpreter, BrsType, IfDraw2D, Rect, RoBitmap } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { ArrayGrid } from "./ArrayGrid";
import { ContentNode } from "./ContentNode";
import { Group } from "./Group";
type PosterItemLayout = {
    width: number;
    height: number;
    posterRect: Rect;
    caption1Rect?: Rect;
    caption2Rect?: Rect;
    captionBackgroundRect?: Rect;
    captionPlacement: string;
    caption1Lines: number;
    caption2Lines: number;
    captionLineSpacing: number;
    offsetY?: number;
};
export declare class PosterGrid extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly focusUri;
    private readonly layoutByIndex;
    private pendingIndex;
    private fontHeightCache;
    private readonly focusPaddingX;
    private readonly focusPaddingTop;
    private readonly focusPaddingBottom;
    private readonly defaultCaptionBackgroundUri;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Per-axis outset the reported bounding rect adds around the laid-out extent — LEFT, RIGHT and
     * TOP only. The bottom is larger and lives in {@link rectMarginBottom}.
     *
     * DEVICE-MEASURED on both axes at both resolutions, where `ArrayGrid`'s shared default would give
     * 24/4: `{x:-14, y:-14, w:128}` HD and `{x:-21, y:-21, w:142}` FHD, so `left == right == top`.
     * Probe: `test/simulator/probes/postergrid-margins-probe` (group M).
     */
    protected rectMargins(): {
        x: number;
        y: number;
    };
    /**
     * Outset the reported rect adds BELOW the last row — 50 HD / 75 FHD, not the 14/21 added above it:
     * the top outset plus `gridBottomAllowance`, charged once per grid rather than per row.
     *
     * DEVICE-MEASURED, including the gate: the allowance is absent exactly when the grid is a horizontal
     * strip (`isHorizontalStrip`: `numRows == 1 && numColumns > 1`, the declared `numRows`). That
     * CONJUNCTION is load-bearing; every single-variable rule (column count, content shape, width
     * threshold, drawn item count) was measured and rejected, so do not simplify the condition. See
     * the `PosterGrid` extent section in `.claude/docs/scenegraph-invariants.md`.
     */
    protected rectMarginBottom(): number;
    /**
     * Row/column terms BOTH layout passes must derive identically, kept in one place because they
     * silently drifted when each pass computed its own: `getRenderRowIndex` reads `currRow`, and
     * `rectMarginBottom`/`computeReportedWidth` read `numCols`, so a pass that skips either resolves
     * different rows for the same content and reports a different extent. `rowSpacing` is returned for
     * the same reason — both passes charge a gap after every row, so it is resolved once and passed on
     * rather than re-read from `itemSpacing` per pass.
     */
    private resolveLayoutTerms;
    /**
     * Measure the extent while invisible using the SAME per-row terms the visible pass accumulates.
     *
     * `ArrayGrid.measureHiddenExtent`'s generic per-track arithmetic (`itemSize[1] + margin.y * 2` per
     * row) is correct only for grids whose vertical outset is symmetric and per-row. A PosterGrid is
     * neither — its outset is asymmetric and charged once per grid, and its rows carry a caption zone
     * `rowHeights` cannot express — so inheriting it made a hidden grid disagree with its own visible
     * extent at every row count except one.
     *
     * Everything the two passes share goes through {@link resolveLayoutTerms}, and the content refresh
     * below mirrors what `ArrayGrid.renderNodeContent` runs before the visible pass. Both are load
     * bearing: this override is reached straight from the hidden branch of `renderNodeContent`, which
     * does neither for us, so anything derived here that the visible pass derives differently shows up
     * as a hidden grid disagreeing with itself.
     */
    protected measureHiddenExtent(origin: number[], angle: number): void;
    /**
     * Sum of every displayed row's height (poster + caption zone) plus the gap AFTER each row,
     * including the last — the device-measured trailing-gap rule. Arithmetic-only twin of what
     * `renderContent`'s loop accumulates into `itemRect.y`, and it has to advance on exactly the same
     * terms: the wrap/section divider between rows and the scene-edge cutoff both change the extent,
     * and both are field reads that need no laid-out items. It also reports how many rows it actually
     * covered, because the bottom allowance is gated on that count and not on the requested one.
     *
     * `startY` is where the visible pass starts advancing; it cancels out of the returned extent and
     * matters only for the scene-edge test.
     */
    private accumulateRowExtent;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected processSection(section: ContentNode, itemIndex: number): number;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    protected focusMotionEnabled(): boolean;
    protected motionStepMs(axis: "row" | "col"): number;
    protected motionHoldDelayMs(): number;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected handleLeftRight(key: string): boolean;
    protected renderItemComponent(interpreter: Interpreter, index: number, itemRect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * A PosterGrid's focus frame tracks the POSTER, not the whole cell: a cell reserves a caption zone
     * below (or above) the poster, and a frame around the whole cell would enclose the captions too.
     * `layoutByIndex` holds that per-cell geometry keyed by content index, which is why the hook needs
     * the index — it replaces a `focusLayoutOverride` field that the two call sites set and cleared
     * around `renderFocus` purely to smuggle the layout in.
     *
     * Deliberately NOT gated on `bmp.ninePatch`, unlike the base: this outset is
     * `marginY + focusPadding*`, device-measured constants, not the 9-patch's own content margins, so
     * there is nothing marker-derived to gate on. Note it uses only `posterRect`'s x/width — the frame's
     * top stays at the cell top, so with `captionVertAlignment = "above"` it spans the caption zone too.
     */
    protected focusFrameRect(itemRect: Rect, _bmp: RoBitmap, index: number): Rect;
    protected createItemComponent(_interpreter: Interpreter, itemRect: Rect, content: ContentNode): Group;
    getLayoutForIndex(index: number): PosterItemLayout | undefined;
    getPosterUri(content: ContentNode): string | undefined;
    getPosterDisplayMode(): string;
    getCaptionHorizAlign(): string;
    getCaptionBackgroundUri(): string;
    getCaptionBackground(): RoBitmap | undefined;
    /**
     * The below/above caption text's vertical offset from the top of its reserved zone.
     *
     * DEVICE-MEASURED (`postergrid-caption-offset-probe`, HD): a flat non-9-patch background (a
     * transparent override, or none) reads {@link CaptionTextOffset} (0, text flush against the
     * poster) — but the DEFAULT `captionBackgroundBitmapUri` resolves to a real `.9.png`, and a
     * device insets the text by that bitmap's own content-margin instead, the same way
     * `ArrayGrid.focusMargins()` already honors a focus bitmap's content-margin over a flat fallback.
     * `caption_background.9.png` (`src/extensions/scenegraph/common/images/<res>/`) is calibrated so
     * its `margins.top` matches this reading (11 HD) — a CUSTOM `captionBackgroundBitmapUri` that is
     * itself a 9-patch is untested and simply inherited by this same mechanism.
     *
     * FHD (17) is INFERRED by the 1.5× scale other margins in this node use, not device-measured —
     * see the caption-zone section of `.claude/docs/scenegraph-invariants.md`.
     */
    private resolveCaptionTextOffset;
    shouldShowBackgroundForEmptyCaptions(): boolean;
    getFallbackBitmap(kind: "loading" | "failed" | "imageWell"): {
        bitmap: RoBitmap;
        opacity: number;
    } | undefined;
    private renderImageWell;
    private shouldResetLayout;
    private shouldInvalidateItemVisuals;
    private invalidateItemComponents;
    private normalizeVector;
    private inferColumnCount;
    /**
     * Column widths, all taken from `basePosterSize.x`.
     *
     * DEVICE-MEASURED: PosterGrid **ignores** the inherited ArrayGrid `columnWidths` field — a
     * single-column grid with `basePosterSize=[100,100]` measured the same 128 whether or not
     * `columnWidths=[200]` was set. Note the axes are NOT symmetric here: `rowHeights` IS honored
     * (a 3-row grid with `rowHeights=[200,50,100]` measured those heights), so do not "unify" these
     * two into one helper.
     */
    private resolveColumnWidths;
    /**
     * How many columns are actually occupied — the widest row that gets laid out.
     *
     * DEVICE-MEASURED: a grid declaring `numColumns = 3` but holding only 2 items reports a rect two
     * cells wide (HD 228), so the reported WIDTH follows the items drawn. The same case measures the
     * bottom allowance as absent, which only a gate reading the DECLARED `numColumns` produces — so
     * this node holds two device-backed notions of "columns" at once, this one and
     * {@link rectMarginBottom}'s. Do NOT unify them.
     *
     * Below `numCols` only when no row is full (`content.length < numColumns`).
     */
    private countDrawnColumns;
    private resolveColumnSpacings;
    /**
     * Resolves one entry of `columnSpacings`/`rowSpacings`.
     *
     * DEVICE-MEASURED (Streaming Stick, Roku OS 15.2; probes `out/postergrid-spacing-probe` and
     * `out/postergrid-rows-probe`): an index past the end of the array falls back to
     * `itemSpacing.x`/`.y`. It does NOT repeat the last entry, which is what this used to do —
     * `columnSpacings=[10]` across 3 columns measured 438 on device (10 + 50 + 50), where repeating
     * would have given 358. Note `LayoutGroup.itemSpacings` IS device-confirmed to repeat, so the
     * two genuinely differ; that is why this was measured rather than assumed.
     */
    private resolveSpacingValue;
    /**
     * Reported width: the drawn columns plus their gaps and the horizontal margins. Slicing to the
     * drawn column count is device-measured — see {@link countDrawnColumns}.
     */
    private computeReportedWidth;
    /**
     * Laid-out width of one row: every column's width plus its own trailing gap.
     *
     * DEVICE-MEASURED: the gap AFTER the last column is part of the reported extent — 3 columns of
     * 100 with `itemSpacing.x = 50` measured 478 (3 x 100 + 3 x 50 + margins), not 428. That matches
     * the reference's wording for the sibling field ("the spacing after each row").
     */
    private computeRowWidth;
    private computeRowCaptionHeight;
    private requiresCaptionZone;
    private getCaptionPlacement;
    private computeCaptionMetrics;
    private resolveCaptionLines;
    private measureFontHeight;
    private buildItemLayout;
    private addCaptionRects;
    private getPosterMetadata;
    private isPlaceholderIndex;
    private findFocusableColumnIndex;
}
export {};
//# sourceMappingURL=PosterGrid.d.ts.map