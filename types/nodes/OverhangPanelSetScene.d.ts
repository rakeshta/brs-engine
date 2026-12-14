import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Scene } from "./Scene";
export declare class OverhangPanelSetScene extends Scene {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setInitState(state: "initializing" | "initialized"): void;
    private onFocusedPanel;
}
//# sourceMappingURL=OverhangPanelSetScene.d.ts.map