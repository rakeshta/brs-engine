import { AAMember, Interpreter, BrsBoolean, BrsString, BrsType, IfDraw2D } from "brs-engine";
import { Dialog } from "./Dialog";
import { Group } from "./Group";
import { StandardDialog } from "./StandardDialog";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class Scene extends Group {
    readonly name: string;
    private _initState;
    private readonly _preInitSet;
    readonly defaultFields: FieldModel[];
    readonly ui: {
        width: number;
        height: number;
        resolution: string;
    };
    dialog?: Dialog | StandardDialog;
    constructor(initializedFields?: AAMember[], name?: string);
    setInitState(state: "initializing" | "initialized"): void;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    protected cloneNode(_isDeepCopy: boolean, _interpreter?: Interpreter): BrsType;
    getDimensions(): {
        width: number;
        height: number;
    };
    setResolution(resolution: string): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /** Handle SceneGraph onKeyEvent event */
    handleOnKeyEvent(interpreter: Interpreter, key: BrsString, press: BrsBoolean): boolean;
    private handleKeyByNode;
    setOwner(_threadId: number): void;
}
//# sourceMappingURL=Scene.d.ts.map