import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
export declare class LayoutGroup extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /** Divergence backstop for the layout-pass convergence loop; never reached by settling layouts. */
    private static readonly MAX_LAYOUT_PASSES;
    /** @internal Passes the last layout call ran; exposed for convergence tests. */
    lastPassCount: number;
    private layoutDirty;
    private metricsUsedThisPass?;
    private readonly childSizes;
    private readonly assignedTranslations;
    private lastSpacingSignature;
    private lastChildCount;
    private readonly epsilon;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setValueSilent(fieldName: string, value: BrsType): void;
    /**
     * XML attributes are written straight into the field map by `registerInitializedFields`, never
     * through `setValue`, so canonicalize once more after they land. The device applies the same
     * enum normalization to both paths — `<LayoutGroup layoutDirection="Horiz" />` reads back
     * `"horiz"` exactly as a runtime write does.
     */
    protected registerInitializedFields(fields: AAMember[]): void;
    /**
     * `layoutDirection`, `horizAlignment` and `vertAlignment` are ENUM fields on Roku, not free
     * text. Device-measured (probe channels `Samples/layoutgroup-probe` and
     * `Samples/layoutalign-probe`; every spelling tried on XML-attribute and runtime-write paths,
     * three passes, all agreeing):
     *
     * - A documented value matches **case-insensitively** and is stored in **canonical lowercase**,
     *   so writing `"HORIZ"` or `"LEFT"` reads back `"horiz"` / `"left"`.
     * - Anything else is **REJECTED** rather than stored-and-ignored: the field reads back `""`.
     *   Near-misses get no leniency — `horz`, `horizontal`, `centre`, `middle` and `bogus` all land
     *   here, as does a value belonging to the *sibling* field (`horizAlignment = "top"`), so the
     *   two alignment fields do not share one value table.
     * - A rejected write **clobbers** a previously valid one (`center` then `bogus` reads back `""`).
     *
     * The layout consequences of the rejected state differ per field and live in
     * `getLayoutDirection` (horizontal) and `applyLayout` (cross-axis collapse).
     */
    private static readonly enumFieldValues;
    /** Lowercase map key → the field's declared (camelCase) name. */
    private static readonly enumFieldNames;
    private canonicalizeEnumField;
    /** Documented values match case-insensitively; everything else becomes the rejected state. */
    private static canonicalEnumValue;
    appendChildToParent(child: BrsType): boolean;
    removeChildByReference(child: BrsType): boolean;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * A child whose size derives from ITS OWN children (e.g. an icon `Group` wrapping a `Poster`, or
     * a nested `LayoutGroup`) reports width/height 0 until it has rendered — `getDimensions()` reads
     * its unset width field and `chooseActiveRect` finds no laid-out rect, so `applyLayout` would drop
     * it from the row total (a button's background then fits only the text, not the icon). Render such
     * a child's subtree once as a measurement pass (no `draw2D`, so nothing is drawn) to populate its
     * `rectToParent` before it is measured. Children that already know their size (Labels, sized
     * Posters, already-laid-out nodes) are skipped, so this is a no-op in the common case.
     */
    private measureUnsizedChildren;
    private applyLayout;
    /**
     * True when the alignment field governing the CROSS axis holds the rejected (`""`) state — i.e.
     * `vertAlignment` for a horizontal group, `horizAlignment` for a vertical one. Never true unless
     * an app wrote an unrecognized value: the defaults are `left`/`top`.
     */
    private isCrossAlignmentRejected;
    /**
     * Device behavior when the CROSS-axis alignment is rejected: the group abandons layout and puts
     * every child at its own origin — no stacking, no item spacing, and the children's own
     * translations are discarded too (they measure at exactly (0,0), not at their authored offsets).
     * The primary-axis alignment is ignored even when it is perfectly valid.
     *
     * Measured, not inferred: with `layoutDirection="vert"` and a junk `horizAlignment`, both probe
     * children report offset (0,0) instead of the (0,0)/(0,12) a `left` fallback would produce; same
     * for `layoutDirection="horiz"` with a junk `vertAlignment`. A rejected PRIMARY-axis alignment
     * does not do this — it simply falls back to `left`/`top`, which the normalizers handle.
     *
     * This looks like a device bug, but reproducing it matters: an app with a typo'd alignment shows
     * a pile-up at the origin on hardware, and a simulator that quietly lays the children out neatly
     * would hide the breakage until it shipped.
     */
    private collapseChildren;
    /**
     * The measured size of the laid-out run.
     *
     * A Roku LayoutGroup exposes **no** `width`/`height` fields — device-measured:
     * `hasField("width")` returns false and `lg.width` reads `invalid`, while
     * `localBoundingRect()` reports the real size. The engine used to publish its measurement as
     * real node fields, which meant an app reading `lg.width` got a number here and `invalid` on
     * hardware — a silent divergence that never surfaces as a crash.
     *
     * So the measurement lives here instead, surfaced through `getDimensions()`, which is what every
     * internal measurement path actually reads (`chooseActiveRect`, `measureUnsizedChildren`, and a
     * parent LayoutGroup measuring this one as a child).
     */
    private layoutWidth;
    private layoutHeight;
    getDimensions(): {
        width: number;
        height: number;
    };
    private setLayoutDimensions;
    private synchronizeChildMetrics;
    private measureChild;
    private chooseActiveRect;
    private calculateTotalPrimary;
    private computeCrossPosition;
    private computeStartOffset;
    private getChildTranslation;
    private setChildTranslation;
    private getLayoutChildren;
    /**
     * Only a stored `"vert"` lays out vertically. Every other state — `"horiz"`, or the `""` that
     * `canonicalizeDirection` leaves after a rejected write — lays out HORIZONTALLY on the device.
     *
     * That asymmetry is the counter-intuitive part, so spell it out: an untouched field keeps its
     * `"vert"` default and stacks vertically, but a field written with an unrecognized value ends
     * up empty and rows out horizontally. `<LayoutGroup layoutDirection="horz" />` is therefore a
     * horizontal row on hardware, even though `horz` is not a documented value.
     */
    private getLayoutDirection;
    /**
     * The stored value is already canonical (`canonicalizeEnumField`), so this only resolves the two
     * documented context rules, both device-confirmed:
     *
     * - `custom` is a CROSS-axis-only setting. On the primary axis it falls back to `left`/`top`,
     *   exactly as Roku documents ("If the layoutDirection is horiz, custom is not a valid setting").
     * - The rejected (`""`) state falls back to `left`/`top`. Only reachable for the PRIMARY axis —
     *   a rejected cross alignment never gets here, because `applyLayout` collapses first.
     */
    private normalizeHorizAlignment;
    private normalizeVertAlignment;
    private getHorizontalPrimaryAlignment;
    private getVerticalPrimaryAlignment;
    private shouldAddSpacingAfterChild;
    private getItemSpacingValues;
    private getSpacingValue;
    private createSpacingSignature;
    private isLayoutField;
    private nearlyEqual;
    private metricsClose;
    private sizesClose;
}
//# sourceMappingURL=LayoutGroup.d.ts.map