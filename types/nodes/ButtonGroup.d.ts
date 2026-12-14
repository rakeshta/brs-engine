import { AAMember, Interpreter, BrsType, IfDraw2D } from "brs-engine";
import { LayoutGroup } from "./LayoutGroup";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class ButtonGroup extends LayoutGroup {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly margin;
    private readonly gap;
    private readonly vertOffset;
    private width;
    private iconSize;
    private lastPressHandled;
    protected focusIndex: number;
    protected wasFocused: boolean;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    appendChildToParent(child: BrsType): boolean;
    /**
     * The group manages layout, appearance and focus only for Button children (created from the
     * `buttons` string array or appended directly). A group holding only custom Group components
     * behaves as a plain LayoutGroup, as on Roku.
     */
    private isManagedMode;
    /** True when key focus is on the group itself or on one of its managed Button children. */
    private hasKeyFocus;
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private refreshButtons;
    private createButton;
    private refreshFocus;
    private calculateButtonWidth;
    private getIndex;
}
//# sourceMappingURL=ButtonGroup.d.ts.map