import { Interpreter, BrsExtension, AppPayload, TaskPayload, TaskPrepPayload } from "brs-engine";
export * from "./SGClock";
export * from "./SGRoot";
export * from "./SGUtil";
export * from "./AppUi";
export * from "./SgNodes";
export * from "./components/RoSGNode";
export * from "./components/RoSGScreen";
export * from "./components/RoRenderThreadQueue";
export * from "./events/RoSGNodeEvent";
export * from "./events/RoSGScreenEvent";
export * from "./factory/NodeFactory";
export * from "./factory/Serializer";
export * from "./parser/ComponentDefinition";
export * from "./parser/ComponentScopeResolver";
export * from "./nodes";
export declare class BrightScriptExtension implements BrsExtension {
    readonly name = "SceneGraph";
    readonly version: string;
    onInit(): void;
    private createMessagePort;
    onBeforeExecute(interpreter: Interpreter, payload: AppPayload | TaskPayload | TaskPrepPayload): Promise<void>;
    /**
     * Scans parsed component definitions for `<ComponentLibrary>` declarations and loads
     * each unique library so its components become available with a namespace prefix.
     * @param components Map of the app's parsed component definitions
     */
    private loadComponentLibraries;
    updateSourceMap(sourceMap: Map<string, string>): void;
    tick(_: Interpreter): void;
    onMessageLoop(_: Interpreter): void;
    execTask(interpreter: Interpreter, payload: TaskPayload): void;
}
//# sourceMappingURL=index.d.ts.map