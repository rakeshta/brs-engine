import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { StdDlgItem } from "./StdDlgItemBase";
/**
 * A bulleted, numbered, or lettered list inside a StandardDialog's content area. Each entry in the
 * `bulletText` array is rendered on its own line with a delimiter chosen by `bulletType`.
 */
export declare class StdDlgBulletTextItem extends Group implements StdDlgItem {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly labels;
    private readonly lineGap;
    constructor(initializedFields?: AAMember[], name?: string);
    private delimiter;
    layoutItem(width: number): number;
}
//# sourceMappingURL=StdDlgBulletTextItem.d.ts.map