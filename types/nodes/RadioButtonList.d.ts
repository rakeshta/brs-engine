import { AAMember, IfDraw2D, Rect } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { LabelList } from "./LabelList";
import { ContentNode } from "./ContentNode";
export declare class RadioButtonList extends LabelList {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    protected handleOK(press: boolean): boolean;
    protected renderItem(index: number, item: ContentNode, rect: Rect, opacity: number, nodeFocus: boolean, itemFocus: boolean, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=RadioButtonList.d.ts.map