import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A determinate progress indicator for a dialog content area: a horizontal bar that fills to the
 * `percent` value (0–100, clamped) with the percentage shown beside it, plus optional `text`. Maps
 * Roku's StdDlgDeterminateProgressItem (extends StdDlgItemBase → Group; the abstract base is
 * collapsed onto Group, matching the other StdDlg* items). It should only be used inside a
 * StdDlgContentArea.
 */
export declare class StdDlgDeterminateProgressItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly textLabel;
    private readonly track;
    private readonly fill;
    private readonly percentLabel;
    private readonly gap;
    private readonly barHeight;
    /** Geometry captured during layout so `percent` changes update the fill without a relayout. */
    private barWidth;
    private barTop;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Reads `percent`, clamping to 0–100. */
    private clampedPercent;
    layoutItem(width: number): number;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=StdDlgDeterminateProgressItem.d.ts.map