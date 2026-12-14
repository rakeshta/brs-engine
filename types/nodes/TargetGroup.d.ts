import { AAMember, Interpreter, BrsType, IfDraw2D, Rect } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Group } from "./Group";
import type { Node } from "./Node";
import { ContentNode } from "./ContentNode";
import { TargetSet } from "./TargetSet";
/**
 * TargetGroup maps the items of its `content` ContentNode onto the rectangular regions defined by a
 * {@link TargetSet}. An `itemComponentName` XML component is instantiated on demand for each visible
 * item and positioned at its current target rectangle.
 *
 * This is a functional ("snap to target") implementation: `jumpToItem` and `animateToItem` both move
 * focus immediately, so `currFocusItemIndex`/`currTarget` stay integer and `focusPercent` is 0 or 1.
 * The `duration`/`easeFunction`/`advancing`/`reversing` fields are registered and stored but do not
 * yet drive a time-based tween.
 */
export declare class TargetGroup extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly content: ContentNode[];
    protected readonly itemComps: Group[];
    protected focusIndex: number;
    protected wrap: boolean;
    protected lastPressHandled: string;
    constructor(initializedFields?: AAMember[], name?: string);
    getHeldNodes(): Node[];
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setNodeFocus(focusOn: boolean): boolean;
    handleKey(key: string, press: boolean): boolean;
    protected handleOK(press: boolean): boolean;
    protected setFocusedItem(index: number): void;
    protected refreshContent(): void;
    /** Returns the TargetSet currently driving layout (`currTargetSet`, falling back to `targetSet`). */
    protected getActiveTargetSet(): TargetSet | undefined;
    protected getTargetFocusIndex(targetSet: TargetSet): number;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private renderItems;
    private renderItemComponent;
    protected createItemComponent(interpreter: Interpreter, itemRect: Rect, content: ContentNode): import("brs-engine").BrsInvalid | Node | Group;
    private drawTargetRects;
}
//# sourceMappingURL=TargetGroup.d.ts.map