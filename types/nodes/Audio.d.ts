import { AAMember, BrsType } from "brs-engine";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class Audio extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(members?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setState(flags: number): void;
    setContentIndex(index: number): void;
    setDuration(duration: number): void;
    setPosition(position: number): void;
    private checkContentChanged;
    private formatContent;
}
//# sourceMappingURL=Audio.d.ts.map