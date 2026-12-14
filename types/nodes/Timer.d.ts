import { AAMember, BrsType } from "brs-engine";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class Timer extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    active: boolean;
    /** The component (`m.top`) whose script created this Timer. */
    creatorScope?: Node;
    private lastFireTime;
    private jsCallback?;
    constructor(members?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setCallback(callback: Function): void;
    hasCallback(): boolean;
    /** Whether the Timer is running and its duration has elapsed since it started or last fired. */
    isDue(): boolean;
    checkFire(): boolean;
}
//# sourceMappingURL=Timer.d.ts.map