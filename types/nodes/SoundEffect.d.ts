import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, BrsType } from "brs-engine";
import { Node } from "./Node";
export declare class SoundEffect extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private uri;
    private state;
    private stream;
    private audioId;
    constructor(members?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    getAudioId(): number;
    getState(): string;
    setState(flags: number): void;
    private setUri;
    private play;
    private stop;
}
//# sourceMappingURL=SoundEffect.d.ts.map