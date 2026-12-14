import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import { ButtonGroup } from "./ButtonGroup";
import { Label } from "./Label";
import { Poster } from "./Poster";
import { RoSGNode } from "../components/RoSGNode";
export declare class Dialog extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly background: Poster;
    protected readonly icon: Poster;
    protected readonly divider: Poster;
    protected readonly title: Label;
    protected readonly message: Label;
    protected readonly gap: number;
    protected readonly vertOffset: number;
    protected readonly minHeight: number;
    protected readonly buttonGroup: ButtonGroup;
    protected readonly lineHeight: number;
    protected lastFocus?: RoSGNode;
    protected width: number;
    protected height: number;
    protected dialogTrans: number[];
    protected iconSize: number;
    protected iconTrans: number[];
    protected readonly backUri = "common:/images/dialog_background.9.png";
    protected readonly dividerUri = "common:/images/dividerHorizontal.9.png";
    protected focusIndex: number;
    protected hasButtons: boolean;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    protected updateChildren(): void;
}
//# sourceMappingURL=Dialog.d.ts.map