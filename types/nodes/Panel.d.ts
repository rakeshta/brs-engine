import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
/** Valid values for panel sizes in HD */
export type PanelSizeValue = {
    width: number;
    leftPos: number;
};
export declare const PanelSizeValues: Map<string, PanelSizeValue>;
export declare class Panel extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    protected setSizeAndPosition(sizeValue: PanelSizeValue): void;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
}
//# sourceMappingURL=Panel.d.ts.map