import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
export declare class StdDlgProgressItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly spinner;
    private readonly label;
    private readonly gap;
    constructor(initializedFields?: AAMember[], name?: string);
    layoutItem(width: number): number;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private getPaletteColors;
}
//# sourceMappingURL=StdDlgProgressItem.d.ts.map