import { FieldModel } from "../SGTypes";
import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { Group } from "./Group";
export declare class Button extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    static readonly focusUri = "common:/images/focus_list.9.png";
    static readonly footprintUri = "common:/images/focus_footprint.9.png";
    static readonly iconUriHD = "common:/images/HD/icon_generic.png";
    static readonly iconUriFHD = "common:/images/FHD/icon_generic.png";
    private readonly background;
    private readonly textLabel;
    private readonly icon;
    private readonly margin;
    private readonly gap;
    private width;
    private iconWidth;
    private iconHeight;
    private labelWidth;
    iconSize: number[];
    constructor(initializedFields?: AAMember[], name?: string);
    private updateChildren;
    private updateIconSize;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=Button.d.ts.map