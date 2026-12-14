import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, BrsType, IfDraw2D, Rect } from "brs-engine";
import { LabelList } from "./LabelList";
import { ContentNode } from "./ContentNode";
export declare class CheckList extends LabelList {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    get(index: BrsType): BrsType;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected handleOK(press: boolean): boolean;
    protected renderItem(index: number, item: ContentNode, rect: Rect, opacity: number, nodeFocus: boolean, itemFocus: boolean, draw2D?: IfDraw2D): void;
    private refreshCheckedState;
}
//# sourceMappingURL=CheckList.d.ts.map