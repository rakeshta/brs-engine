import { AAMember, Interpreter, BrsType, IfDraw2D, Rect } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { ArrayGrid } from "./ArrayGrid";
import { ContentNode } from "./ContentNode";
/**
 * TimeGrid — Electronic Program Guide (EPG) node.
 *
 * Channels are horizontal rows; programs are cells whose width is proportional to their
 * duration relative to the visible time window (the `duration` field, in seconds). A
 * channel-info column sits on one side, a time bar with 30-minute labels on top, and a
 * vertical "now" bar marks the current time.
 *
 * Content model: a single root ContentNode -> one child ContentNode per channel -> one
 * child ContentNode per program (sorted by start time ascending). Channel attrs: TITLE,
 * HDSMALLICONURL. Program attrs: TITLE, PLAYSTART (unix seconds), PLAYDURATION (seconds),
 * HDSMALLICONURL.
 *
 * Deferred (registered but not yet behavioral): Now/Next mode, custom
 * `channelInfoComponentName` rendering, `autoDismissTime`, and animation tweening (jumps
 * are applied instantly).
 */
export declare class TimeGrid extends ArrayGrid {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly focusUri = "common:/images/focus_grid.9.png";
    protected readonly channels: ContentNode[];
    protected readonly programs: ContentNode[][];
    protected readonly programStart: number[][];
    protected readonly programDuration: number[][];
    protected readonly gapFlags: boolean[][];
    protected readonly programIndexByChannel: number[];
    private readonly channelParseCache;
    protected channelIndex: number;
    protected viewStartTime: number;
    protected inChannelInfoColumn: boolean;
    protected initialFocusPending: boolean;
    protected focusedChannelPendingIndex: number;
    protected gridX: number;
    protected gridWidth: number;
    protected rowHeight: number;
    /** "Now" epoch captured on the last paint pass; layout passes reuse it (clock-free layout). */
    private cachedNowEpoch;
    protected visibleChannels: number;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * On gaining focus, (re)emit the focus event so observers fire — matching Roku, where
     * focusing the grid notifies channelFocused/programFocused (both alwaysNotify) even
     * before content has loaded. SGDEX's TimeGrid content manager relies on this to start
     * lazy content loading when `content` was assigned before the view was shown.
     *
     * The base ArrayGrid.setNodeFocus only re-focuses when `itemFocused >= 0`, but TimeGrid
     * tracks channel/program focus separately and never sets `itemFocused` (it stays -1), so
     * without this override an empty TimeGrid stays silent on focus and never triggers loading.
     */
    setNodeFocus(focusOn: boolean): boolean;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** Parse the root -> channels -> programs content tree into the per-channel model. */
    protected refreshContent(): void;
    /**
     * Whether a cached channel parse no longer matches the channel's CURRENT program children.
     * Child COUNT alone (the old gate) misses two real in-place mutations that keep the count the
     * same: `replaceChildAtIndex` swapping a program for a different object at the same position
     * (ContentNode.makeDirty only dirties the CONTAINER, i.e. the channel, not this — same trap as
     * the ArrayGrid/RowList item-component cache, see ArrayGridItemReorder.test.js), and a field
     * edit on an existing program object (e.g. a schedule correction to PLAYSTART/PLAYDURATION),
     * which sets the PROGRAM's own `.changed`, not the channel's or the root's `childCount`.
     */
    private channelParseStale;
    /** Whether channel `ch`'s CURRENT cached parse is the synthetic "not loaded yet" placeholder
     *  (see `parseChannel`) rather than real content. */
    private isChannelPlaceholder;
    /** Parses one channel's program children into the cached model (with optional gap fill). */
    private parseChannel;
    /** Reads a unix-epoch (seconds) field, tolerating either an integer or roDateTime value. */
    protected readEpoch(node: ContentNode, field: string): number;
    /** Reads a duration field (seconds) as a number. */
    protected readSeconds(node: ContentNode, field: string): number;
    protected nowEpoch(): number;
    protected getDurationSec(): number;
    /**
     * Index of the program in `ch` active AT `time` — or, if `time` falls in a gap (no program
     * covers it: an unfilled schedule gap, or data that simply hasn't loaded that far), the NEXT
     * program after the gap, so callers get something actually visible/upcoming rather than a
     * program that has already ended.
     *
     * `programStart[ch]` is ascending, so finding the candidate is a binary search on START time
     * alone (called per channel every render to skip straight to the first visible program,
     * avoiding a scan of off-screen programs) — but START alone is not enough to decide whether
     * that candidate still covers `time`: it may have already ENDED before `time` (its own duration
     * elapsed). Regression: focusing/highlighting a channel reached by vertical wrap (which jumps
     * far across channels with very different schedules) used to land on such a stale, already-ended
     * program — invisible in the render loop's own start/end visibility check, so the row drew no
     * focus indicator at all until the user navigated again.
     */
    protected programIndexAtTime(ch: number, time: number): number;
    private clamp;
    /**
     * Whether program `p` in channel `ch` ends at or before `contentStartTime` — i.e. it
     * contributes nothing to the scrollable range (see the reference: "the earliest time to which
     * the time grid can be scrolled"), so it must never become focusable via left navigation, even
     * though it's a perfectly ordinary earlier entry in the channel's own program array.
     */
    private programEndsBeforeContentStart;
    /** Unmeasured against the list focus model: keeps its own (see `ArrayGrid.listFocusModel`). */
    protected listFocusModel(): boolean;
    /** Initial focus when content is (re)assigned — `index` is treated as a channel index. */
    protected setFocusedItem(index: number): void;
    /**
     * Central focus mutator: updates channel/program focus and fires the read-only events.
     * @param scroll When true (default, horizontal moves and jumps) the time window scrolls to
     *   reveal the focused program. Vertical moves pass false to keep the window fixed — Roku does
     *   not scroll the grid horizontally when changing rows.
     */
    protected focusCell(newChannel: number, newProgram: number, scroll?: boolean): void;
    /**
     * Scrolls the time window so the focused program is fully visible.
     *
     * A program at least as long as the window itself — the synthetic "not loaded yet" placeholder
     * (see `parseChannel`) spans the whole navigable range on purpose — can never be made "fully
     * visible" the way an ordinary, window-sized-or-smaller program can. Since the view is always
     * already clamped inside that placeholder's span (both cover the same `contentStartTime`..
     * `contentStartTime + maxDays` range), there is nothing to scroll to: the two branches below
     * would otherwise fire almost every time (their conditions read `pStart < viewStartTime` /
     * `pEnd > viewEnd`, both near-always true for a multi-day span), yanking the window back to the
     * placeholder's start or — worse — all the way to its far-future end, every time focus lands on
     * an unloaded row. Regression: "focusing a still-loading (placeholder) row does not scroll the
     * view to the far future" in `TimeGrid.test.js`.
     */
    protected ensureProgramVisible(ch: number, prog: number): void;
    protected clampViewStart(): void;
    /**
     * Pins the focused channel at the TOP of the vertically visible window — device-observed:
     * TimeGrid's vertical navigation is always "fixed focus" (there is no `vertFocusAnimationStyle`
     * field for it, unlike `RowList`/`MarkupList`); the highlighted row never floats down through
     * the viewport, the content scrolls under it instead. Combined with wrap (`handleUpDown`), the
     * window is fully circular, so no end-of-list clamp is needed here.
     */
    protected updateTopRow(): void;
    /** Wraps `index` into `[0, length)`, e.g. `wrapIndex(-1, 5) === 4`. */
    protected wrapIndex(index: number, length: number): number;
    protected pageSize(): number;
    handleKey(key: string, press: boolean): boolean;
    protected handleUpDown(key: string): boolean;
    protected handlePageUpDown(key: string): boolean;
    protected handleLeftRight(key: string): boolean;
    protected handleOK(press: boolean): boolean;
    protected enterChannelInfo(): void;
    protected exitChannelInfo(): void;
    protected scrollTimeRight(): boolean;
    protected jumpToChannel(n: number): void;
    protected jumpToChannelInfo(n: number): void;
    protected jumpToTime(utc: string): void;
    protected scrollToTime(epoch: number): void;
    protected jumpToNow(): void;
    protected renderContent(interpreter: Interpreter, rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D): void;
    protected renderChannelInfo(ch: number, infoRect: Rect, opacity: number, nodeFocus: boolean, draw2D: IfDraw2D | undefined, textIndex: number): void;
    protected shouldShowLoading(): boolean;
    protected renderLoading(rect: Rect, opacity: number, draw2D: IfDraw2D | undefined, textIndex: number): void;
    /** Formats an epoch (seconds) as a 12-hour clock label, e.g. "8:30 pm". */
    protected formatClock(epoch: number): string;
    /** Returns a short "Mon DD" date label for an epoch (seconds). */
    protected monthDayLabel(epoch: number): string;
    /** Returns the weekday name for an epoch (seconds), used as the default column header. */
    protected dayLabel(epoch: number): string;
}
//# sourceMappingURL=TimeGrid.d.ts.map