import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
export declare class TextEditBox extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private background?;
    private drawFont?;
    private cursorVisible;
    private lastCursorToggleTime;
    private lastCharInputTime;
    /** Clock captured on the last paint pass; layout passes reuse it instead of reading the clock. */
    private lastPaintNow;
    private readonly cursor?;
    private readonly textLabel;
    private readonly secureLabel;
    private readonly hintLabel;
    private readonly chromePaddingX;
    private readonly lineHeight;
    private height;
    private paddingX;
    private paddingY;
    /**
     * Vertical shift applied to everything drawn inside the box (labels, cursor, background),
     * on top of `paddingY`. Zero when the built-in background is shown (content is laid out
     * top-down from the box's own translation, matching the original look). With a custom
     * background, a real device centers the box's content on its own translation.y rather than
     * dropping it straight down from that point the way a top-left translation normally would —
     * device-confirmed via `test/simulator/probes/texteditbox-vertical-anchor-probe`
     * (`device-trace-fhd.txt`: reported `boundingRect().y` is `-lineHeight/2` off translation.y
     * on every custom-background case, matching this exactly, including a non-symmetric
     * translation where a top-anchored guess would have been off by tens of pixels, not one).
     */
    private contentOffsetY;
    /** Tracks the last-seen `backgroundUri` so chrome is only recomputed on a real change. */
    private lastBackgroundUri;
    /**
     * An app-provided `height` (XML attribute or a `.height = ...` assignment); `undefined` if the
     * app never set one. Detected reactively in the `isDirty` block below, since XML attributes on
     * a built-in node are applied via `setValue` after construction. Overrides the custom-background
     * branch's auto-computed tight/centered sizing in `applyChrome`; ignored for the default-chrome
     * branch.
     */
    private explicitHeight?;
    private readonly cursorBlinkInterval;
    private readonly secureDisplayTimeout;
    private readonly secureChar;
    private readonly backUri;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Sets `height`/`paddingX`/`paddingY` for the current background mode. The built-in
     * background keeps generous chrome around the text (matching the original fixed 48/72 look
     * and the fixed left inset `chromePaddingX`, now derived from the font instead of hardcoded
     * for height); a custom background hugs the text tightly with no added left padding, since
     * the app owns the box's visual size/position in that case (see the constructor's
     * `lineHeight` comment) and typically already accounts for its own left margin via the
     * box's translation.x relative to its own background — adding `chromePaddingX` on top of
     * that double-counts it, over-indenting the text/hint from the app's visible box.
     *
     * A third case: custom background **and** an app-provided `height` (`explicitHeight`). Honor
     * that height verbatim, top-anchored like the default-chrome case, instead of overriding it
     * with the font's line height and centering on `translation.y`.
     */
    private applyChrome;
    private configureLabel;
    handleKey(key: string, press: boolean): boolean;
    /** Set the active state of the node */
    setActive(active: boolean): void;
    /** Move the cursor a delta or if delta is zero, reset to first position */
    moveCursor(delta: number): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private getSecureText;
    private renderCursor;
}
//# sourceMappingURL=TextEditBox.d.ts.map