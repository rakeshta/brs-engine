import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
/**
 * Child order matches a device (`trickPlayBar.getChild(n)` is relied on by apps such as jellyfin-roku):
 * 0 track, 1 filled bar, 2 thumb, 3 ticker, 4-6 hash marks, 7 thumbnail holder, 8 position label,
 * 9 remaining label, 10 live icon, 11 "LIVE" label. Hash marks beyond the initial three are appended last.
 */
export declare class TrickPlayBar extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly barW;
    private readonly barH;
    private readonly backBack;
    private readonly barProgress;
    private readonly barThumb;
    private readonly barTicker;
    private readonly hashMarks;
    private readonly position;
    private readonly remaining;
    private readonly liveLabel;
    private readonly built;
    private lastClipWidth;
    private readonly bmpIcons;
    private stateIcon;
    private stateIconTimeout;
    /** Clock captured on the last paint pass; layout passes reuse it instead of reading the clock. */
    private lastPaintNow;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Converts a device FHD pixel value to the current UI resolution. */
    private px;
    private get tickerUri();
    serializesChildren(): boolean;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /** Forwards a bar-level field to the internal child nodes that realize it. */
    private applyToChildren;
    /**
     * Lays out the hash marks like a device: the existing marks are reused in order, surplus ones are
     * removed from the end and missing ones are appended after the other children. With no positions,
     * the three default marks are kept hidden at their default slots.
     */
    private updateHashMarks;
    private clipRect;
    setPosition(position: number, duration: number): void;
    setStateIcon(iconName: string, timeout?: number): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=TrickPlayBar.d.ts.map