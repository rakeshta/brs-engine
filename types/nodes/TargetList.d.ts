import { AAMember, BrsType, Interpreter, IfDraw2D } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { TargetGroup } from "./TargetGroup";
/**
 * TargetList extends {@link TargetGroup} with the higher-level focus behavior of a typical list/row:
 * it swaps between a focused and an unfocused {@link TargetSet} as it gains/loses focus, and maps the
 * configurable `advanceKey`/`reverseKey` remote buttons to moving the focused item.
 *
 * Simplification (functional version): when `focusedTargetSet` holds multiple TargetSets the focus
 * does not "float" across them — the first entry is used and advance/reverse simply move the focused
 * item (snap).
 */
export declare class TargetList extends TargetGroup {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private hadFocus;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private syncFocusTargetSet;
    handleKey(key: string, press: boolean): boolean;
    private moveFocus;
    private getFocusedTargetSet;
    private getUnfocusedTargetSet;
}
//# sourceMappingURL=TargetList.d.ts.map