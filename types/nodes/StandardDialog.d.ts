import { AAMember, Interpreter, BrsType, RoAssociativeArray, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { Poster } from "./Poster";
import { Rectangle } from "./Rectangle";
import { RoSGNode } from "../components/RoSGNode";
import { StdDlgTitleArea } from "./StdDlgTitleArea";
import { StdDlgContentArea } from "./StdDlgContentArea";
import { StdDlgButtonArea } from "./StdDlgButtonArea";
import { StdDlgSideCardArea } from "./StdDlgSideCardArea";
/**
 * Base of the Standard Dialog Framework. Draws the 9-patch dialog background (palette-tinted) and
 * owns the shared behavior for all standard dialogs:
 *
 * - Discovers its StdDlgTitleArea / StdDlgContentArea / StdDlgButtonArea children — whether authored
 *   in XML (a component extending StandardDialog) or added by a subclass — and stacks them
 *   vertically, sizing the background to fit and recentering on screen.
 * - Surfaces the button area's `buttonSelected` / `buttonFocused` / `focusButton` fields on the dialog.
 * - Grabs focus into the button row on show and restores the prior focus on close, and routes `back`
 *   (and button navigation) to the dialog.
 *
 * Subclasses that embed an interactive widget (keyboard / pin pad) override `setNodeFocus` and
 * `handleKey` for their focus model.
 */
export declare class StandardDialog extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly dialogBackgroundUri = "common:/images/standard_dialog_background.9.png";
    protected readonly dialogDividerUri = "common:/images/dialog_divider.9.png";
    protected readonly dialogTrans: number[];
    protected readonly background: Poster;
    /** Initial background-image height before the first layout (the dialog then sizes to content). */
    protected readonly minHeight: number;
    protected readonly maxWidth: number;
    /** Horizontal/vertical inset of the 9-patch background relative to the content origin. */
    protected readonly padX: number;
    protected readonly padY: number;
    /** Vertical gap left between the title / content / button areas. */
    protected readonly sectionGap: number;
    /** Usable width for content laid out inside the dialog (subclasses may widen it). */
    protected contentWidth: number;
    protected width: number;
    /** Node that held focus before the dialog grabbed it; focus is returned here on close. */
    protected lastFocus?: RoSGNode;
    /** Set when a content item's size becomes known only after rendering (e.g. a StdDlgCustomItem
     * wrapping a LayoutGroup), so the dialog re-lays-out next frame. Survives the per-render isDirty
     * reset done in nodeRenderingDone. */
    private pendingRelayout;
    protected titleArea?: StdDlgTitleArea;
    protected contentArea?: StdDlgContentArea;
    protected buttonArea?: StdDlgButtonArea;
    protected sideCardArea?: StdDlgSideCardArea;
    protected divider?: Rectangle;
    constructor(initializedFields?: AAMember[], name?: string);
    appendChildToParent(child: BrsType): boolean;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setDefaultTranslation(): void;
    /** Resolves a value that may be a plain number/string or a Roku `{ fhd, hd }` resolution map. */
    private resolveResolutionValue;
    /** Requests a re-layout on the next frame (used by content items whose size is only known after
     * rendering). Unlike isDirty, this is not cleared by the per-render bookkeeping. */
    requestRelayout(): void;
    setNodeFocus(focusOn: boolean): boolean;
    /**
     * The ordered list of focusable elements the dialog navigates with up/down: each focusable
     * content widget (e.g. the ScrollableText of a scrollable StdDlgTextItem) top-to-bottom, then
     * the button row last.
     */
    protected getFocusTargets(): Group[];
    /** Gives focus to a target using the proper focus chain so focusedChild propagates (e.g. so a
     * ScrollableText shows its focused scrollbar thumb). */
    private focusTarget;
    handleKey(key: string, press: boolean): boolean;
    /**
     * Stacks the title / content / button areas vertically, sizes the 9-patch background to wrap
     * them, and recenters the dialog on screen. When a side card is present, the areas occupy a
     * narrower column beside it (see `layoutWithSideCard`).
     */
    protected layoutStandardDialog(): void;
    /**
     * Stacks the title / content areas into a column of the given width, positioned at `xOffset`,
     * and measures the button area (placed at the top by default — the caller bottom-aligns it).
     * Returns the stacked title+content height and the button area's height.
     */
    private layoutColumn;
    /**
     * Lays the dialog out with a side card beside the area column: resolves the card's size, gives
     * the remaining width to the column, places both on the requested side, draws the optional
     * divider, and sizes the background to the taller of the two.
     */
    private layoutWithSideCard;
    /** Shows/positions a thin vertical divider between the area column and the side card. */
    private layoutDivider;
    /**
     * Sizes the 9-patch background to wrap content of the given size and recenters the dialog on
     * screen. Content is laid out in local coordinates starting at (0, 0); the background is drawn
     * at (-padX, -padY) so the content sits padded inside it.
     */
    protected layoutBackground(contentWidth: number, contentHeight: number, minBgHeight?: number): void;
    /**
     * Pushes the palette colors onto the button row so the buttons theme correctly: unfocused text
     * (DialogTextColor), focused text (DialogFocusItemColor), the focus bitmap (DialogFocusColor),
     * and the unfocused-area footprint bitmap (DialogFootprintColor). ButtonGroup copies these onto
     * each button when it refreshes.
     */
    private applyButtonPalette;
    /**
     * Settles the dialog's own position before the render template derives a draw translation from
     * it. `layoutStandardDialog` assigns THIS node's `translation` (it centers the dialog), so it has
     * to run ahead of `getDrawTranslation` — otherwise a relayout frame would push the clippingRect
     * at the dialog's previous position while it paints at the new one.
     */
    protected prepareRender(draw2D?: IfDraw2D): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    getPaletteColors(): RoAssociativeArray;
}
//# sourceMappingURL=StandardDialog.d.ts.map