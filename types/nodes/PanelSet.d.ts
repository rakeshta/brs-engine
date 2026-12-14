import { AAMember, BrsType, IfDraw2D, Interpreter } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Panel } from ".";
import { Group } from "./Group";
import { Node } from "./Node";
import { TransitionTick, UITransition } from "../SGTransition";
export declare class PanelSet extends Group implements UITransition {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly panels;
    /** Panels already gone from `panels` (and `numPanels`) that stay children until they slide off the right. */
    private exiting;
    private readonly leftArrow;
    private readonly rightArrow;
    private readonly leftArrowUri;
    private readonly rightArrowUri;
    private focusIndex;
    private wasFocused;
    private handleSelect;
    private appendingPreview;
    /** Panels this PanelSet has positioned at least once (their `translation` is a real slot x). */
    private readonly placed;
    /** The x each panel was last laid out toward. */
    private targets;
    /** Index of the panel in the left slot for `targets`, to tell a forward slide from a back one. */
    private targetLeftIndex;
    private readonly tweens;
    /** A navigation (append/back/forward/replace) changed the layout; the next reconcile slides to it. */
    private slidePending;
    private sliding;
    /** A slide in which no panel moves still reports `slidingStatus` for one `slideDuration`. */
    private slideMinEnd;
    focusedPanelCallback?: (panel: Panel) => void;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Per the Roku spec, the PanelSet sets each attached Panel's `height` field (apps treat
     * it as read-only and often observe it to size panel-local UI). Must be a notifying
     * write so observers registered in the component's init() fire.
     */
    private adoptPanel;
    private updateArrowPositions;
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    /**
     * Moves focus one panel back. DEVICE-MEASURED field order: `isGoingBack` pulses true→false around
     * the focus move (it is not held for the slide), and when panels leave, `numPanels` drops and
     * `slidingStatus` rises before `leftPanelIndex` and the focus move.
     */
    protected goBack(): boolean;
    protected goForward(): boolean;
    appendChildToParent(child: BrsType): boolean;
    /**
     * `replaceChild` on a PanelSet addresses PANELS: DEVICE-MEASURED, `replaceChild(panel, 1)` replaces
     * the second panel even though child index 1 is the PanelSet's internal right-arrow Poster.
     */
    replaceChildAtIndex(newChild: Node, index: number): boolean;
    /**
     * Swaps a panel in place: the new panel takes the old one's slot — and, mid-slide, its motion —
     * without sliding (DEVICE-MEASURED), and inherits its focus.
     */
    private replacePanel;
    /** Overrides `renderChildNodes`, not `renderChildren`, so the PanelSet's own scale still applies. */
    protected renderChildNodes(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Advances the slide: per-panel quintic ease-out over `slideDuration`, staggered by role. */
    tickTransition(now: number): TransitionTick;
    private wireNextPanel;
    private clearTrailingPanel;
    private refreshFocus;
    /** Applies the per-panel state that follows the focused panel, and reports it to the Overhang scene. */
    private announceFocusedPanel;
    /**
     * Re-points `focusIndex` at the panel that actually holds focus. Apps redirect focus from a panel's
     * `focusedChild` observer — e.g. going back from a full-screen panel lands on the panel before it,
     * whose observer sees `isGoingBack` and focuses the menu panel instead — and navigation, the
     * Overhang title and `leftPanelIndex` must follow where focus ended up, not where the PanelSet put it.
     */
    private syncFocusToActual;
    /** Publishes `leftPanelIndex` for `panel` becoming the focused panel, then announces it. */
    private publishFocusedPanel;
    /** Index of the panel in the left slot when `focusedPanel` has focus. */
    private leftPanelIndexFor;
    /**
     * Moves the focus from `from` onto the panel at `focusIndex` for a key navigation (DEVICE-MEASURED,
     * panelset-bounce-focus-probe, OS 16.0.4). Either way the move is one focus transaction on the target,
     * never a release of `from` followed by a focus of the PanelSet itself: the target's `setFocus` unsets
     * the old chain, through a node the left panel forwarded the focus to, so every node on it sees it left.
     *
     * A plain panel takes the focus in two phases: its self-link is written and it alone is notified while
     * the chain still leads to `from`, and the move completes only if the panel still links to itself
     * afterwards and the focus is still on `from`'s chain (an observer that sent it elsewhere, such as the
     * grid of a panel it just appended, keeps it there). So a panel whose gain observer bounces the focus
     * back (a details panel with nothing to focus while it loads: `setFocus(false)` on itself, then
     * `setFocus(true)` on the menu) leaves the menu focused, and one that forwards to its own list keeps the
     * focus there (the forward's nested write redirects the PanelSet's link and takes the chain over). A
     * list panel, a panel with an `initialFocus` to apply, or a move started inside a focus round (an
     * observer setting `goBack`) takes the focus at once.
     *
     * The move is a `setFocus(true)` completing after any call nested in it, so the target becomes
     * `sgRoot.lastFocusTarget`, like a BrightScript call returning; otherwise, after a Left, a panel
     * forwarding to its grid again would find that grid as the last target and write only its self-link.
     * @param from The panel losing the focus, when there is one.
     */
    private moveFocusToCurrentPanel;
    private slideDurationMs;
    /**
     * Whether a slide plays over time. With transitions off — or a non-positive `slideDuration`,
     * which on a device jumps the panels and then never lowers `slidingStatus` — the layout settles
     * synchronously, exactly as before transitions existed.
     */
    private slideAnimated;
    private panelGap;
    /** `numPanels` weighs a full-screen panel as two (DEVICE-MEASURED). */
    private countPanels;
    private updateNumPanels;
    /**
     * Marks the layout change as a navigation, so the next reconcile slides to it. An animated slide
     * starts from the next render-loop pass (one frame after the navigation, as a device does); with
     * transitions off, `applyInstantSlide` jumps the panels when the navigation returns.
     */
    private requestSlide;
    /**
     * With transitions off, applies a pending navigation now: the panels jump, `slidingStatus` pulses
     * and the panels that left are removed, inside the call that navigated, rather than from the next
     * paint (mid-frame, and never while the PanelSet isn't drawn).
     */
    private applyInstantSlide;
    /** Drops a panel from the layout: it slides off the right first when the slide is animated. */
    private retirePanel;
    private forgetPanel;
    /**
     * Positions a newly appended panel. DEVICE-MEASURED: when the append makes other panels slide it
     * starts just past the right edge (x = PanelSet width) and slides in with them; when nothing else
     * moves (the second panel joining a lone first one) it is placed straight into its slot.
     */
    private placeNewPanel;
    /** The replacement takes over the replaced panel's position, target and any running motion. */
    private inheritSlot;
    private currentX;
    /**
     * Writes a panel's x. A notifying write: a device updates `translation` (and its observers) on
     * every slide frame. A panel heading back on screen clears `isOffscreenLeft` once its right edge
     * reaches x = 0 (DEVICE-MEASURED: immediately for the nearest stacked panel, mid-slide for one
     * further out).
     */
    private movePanel;
    /**
     * The settled layout: the left-slot panel at its own `leftPosition`, the right-slot panel at
     * `left.leftPosition + left.width + gap`, a displayed full-screen panel alone at its own
     * `leftPosition`. Earlier panels stack offscreen to the left — the nearest with its right edge at
     * x = 0, each further one a gap beyond — and panels on their way out sit at the right edge.
     */
    private computeLayout;
    /**
     * Brings panel positions in line with the current layout. A navigation change slides (or, with
     * transitions off, jumps and pulses `slidingStatus`); any other change — a panel resized or
     * repositioned by the app — snaps without a slide.
     */
    private reconcileLayout;
    /**
     * DEVICE-MEASURED stagger. Forward: panels ending offscreen left lead, the new left-slot panel
     * follows, the new right-slot panel trails. Back: panels leaving on the right lead, the new
     * right-slot panel follows, the left-slot panel (and those returning from the left) trail.
     */
    private roleDelay;
    private setSlidingStatus;
    /**
     * Ends a slide. DEVICE-MEASURED order: `slidingStatus` falls, panels left wholly offscreen to the
     * left get `isOffscreenLeft`, then the panels that slid off the right are removed as children.
     */
    private settleSlide;
}
//# sourceMappingURL=PanelSet.d.ts.map