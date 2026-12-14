import { AAMember, BrsType, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Label } from "./Label";
export declare class ScrollingLabel extends Label {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private scrollState;
    private scrollOffset;
    private elapsedTime;
    private currentRepeat;
    private needsScrolling;
    private fullTextWidth;
    private truncatedText;
    private ellipsisWidth;
    private lastUpdateTime;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean): void;
    private checkForScrolling;
    /**
     * Advances the marquee state machine by the wall-clock time since the last paint. Called only
     * from paint passes — layout renders the stored state without touching the clock.
     */
    private advanceScroll;
    private resetScrollingState;
    protected renderLabel(rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
}
//# sourceMappingURL=ScrollingLabel.d.ts.map