import { AAMember, Interpreter, BrsType, IfDraw2D, MeasuredText, Rect } from "brs-engine";
import { Group } from "./Group";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class Label extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected measured?: MeasuredText;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    getMeasured(): MeasuredText;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    protected renderLabel(rect: Rect, rotation: number, opacity: number, draw2D?: IfDraw2D, scale?: number[]): MeasuredText;
    protected setEllipsized(ellipsized: boolean): void;
}
//# sourceMappingURL=Label.d.ts.map