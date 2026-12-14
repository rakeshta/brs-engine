import { BrsComponent } from "./brsTypes";
import { AppPayload, TaskPayload, TaskPrepPayload } from "./common";
import { Interpreter } from "./interpreter";
export type BrsExtensionFactory = () => BrsExtension;
/**
 * Contract for extensions that can hook into the interpreter lifecycle.
 */
export interface BrsExtension {
    readonly name: string;
    readonly version: string;
    onInit?(interpreter: Interpreter): void;
    onBeforeExecute?(interpreter: Interpreter, payload: AppPayload | TaskPayload | TaskPrepPayload): void | Promise<void>;
    updateSourceMap?(sourceMap: Map<string, string>): void;
    tick?(interpreter: Interpreter): void;
    /** Each pass of a message loop (`wait`/`GetMessage`/`PeekMessage` on any `roMessagePort`), before
     * the port is checked: the thread has returned to its event loop, unlike at a `tick`. */
    onMessageLoop?(interpreter: Interpreter): void;
    execTask?(interpreter: Interpreter, payload: TaskPayload): void;
}
/**
 * Registers a factory that will be invoked whenever a new interpreter is created.
 * The same extension name will overwrite previous registrations.
 * @param factory Factory function that creates BrsExtension instances
 */
export declare function registerExtension(factory: BrsExtensionFactory): void;
/**
 * Clears all registered extension factories.
 * Primarily used for tests.
 */
export declare function clearExtensions(): void;
/**
 * Instantiates the registered extensions so they can be attached to a new interpreter.
 * @returns Array of instantiated BrsExtension objects
 */
export declare function instantiateExtensions(): BrsExtension[];
/**
 * Minimal contract exposed by SceneGraph nodes so the core interpreter can
 * reason about them without importing the concrete implementation provided by
 * the brs-scenegraph extension.
 */
export interface ISGNode extends BrsComponent {
    /** SceneGraph subtype, e.g. "Group", "Label", "Scene". */
    readonly nodeSubtype: string;
    /** Location information for the node, useful for debugging and error reporting. */
    location?: string;
}
/**
 * Type guard to check if a value is a SceneGraph node.
 * @param value Value to check
 * @returns True if value is an ISGNode
 */
export declare function isSceneGraphNode(value: unknown): value is ISGNode;
