import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { Group } from "./Group";
export declare class Overhang extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly backRect;
    private readonly backPoster;
    private readonly optionsIcon;
    private readonly optionsText;
    private readonly logo;
    private readonly leftDivider;
    private readonly rightDivider;
    private readonly title;
    private readonly clockText;
    private readonly optionsOn;
    private readonly optionsOff;
    private readonly width;
    private height;
    private customLogo;
    /** The sgRoot.clockMinute the clock was last refreshed for. */
    private clockMinute;
    constructor(initializedFields?: AAMember[], name?: string);
    private updateChildren;
    private alignChildren;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
}
//# sourceMappingURL=Overhang.d.ts.map