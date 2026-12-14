import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
export declare class BusySpinner extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private poster;
    private active;
    private width;
    private height;
    private lastRenderTime;
    private currentRotation;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setBlendColor(color: BrsType): void;
    getDimensions(): {
        width: number;
        height: number;
    };
    private updateChildren;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=BusySpinner.d.ts.map