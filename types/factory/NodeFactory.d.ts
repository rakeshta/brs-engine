import { Interpreter, TaskData, BrsInvalid, BrsType, ValueKind } from "brs-engine";
import { Node, Scene, SGNodeType, Task } from "../nodes";
import { ComponentDefinition } from "../parser/ComponentDefinition";
/**
 * Checks if a given string value is a valid SGNodeType.
 * @param value String to check against SGNodeType enum values
 * @returns True if the value matches a SGNodeType (case-insensitive), false otherwise
 */
export declare function isSGNodeType(value: string): value is SGNodeType;
export declare class SGNodeFactory {
    private static readonly additionalNodes;
    /**
     * Adds additional node/component types to the factory, so other software can extend brs if necessary.
     * This would allow other software using this to add other node/component types at runtime
     * For example, adding custom implementations of the built-in types, or
     * adding additional types (PinPad, BusySpinner, etc) that aren't here yet
     *
     * @static
     * @param types Array of pairs of [nodeTypeName, construction function], such that when a given nodeType is requested,
     * the construction function is called and returns one of those components
     */
    static addNodeTypes(types: [string, (name: string) => Node][]): void;
    /**
     * Creates a SceneGraph node of the specified type.
     * Supports built-in node types and custom nodes added via addNodeTypes.
     * @param nodeType Type of node to create (SGNodeType enum or string)
     * @param nodeName Optional name for the node (defaults to nodeType)
     * @returns Created node instance or undefined if type is not recognized
     */
    static createNode(nodeType: SGNodeType | string, nodeName?: string): Node | undefined;
    /**
     * Checks to see if the given node type can be resolved by the Factory
     * That is, if it is a built in type or has been added at run time.
     *
     * @static
     * @param nodeType The name of node to resolve
     * @returns {boolean} true if that type is resolvable/constructable, false otherwise
     */
    static canResolveNodeType(nodeType: SGNodeType | string): boolean;
}
/**
 * Creates a node by its type name as defined in XML component files and initializes it.
 * Handles both built-in node types and custom component definitions.
 * @param type Type name of the node to create
 * @param interpreter Optional interpreter instance for component initialization
 * @returns Created node instance or BrsInvalid if creation fails
 */
export declare function createNode(type: string, interpreter?: Interpreter, parent?: Node): Node | BrsInvalid;
/**
 * Creates a SceneGraph node based on the specified type and subtype.
 * Focused on serialization, custom XML nodes are created flat, without children and not initialized.
 * @param type Type name of the node to create
 * @param subtype Subtype name of the node to create
 * @returns Created node instance or BrsInvalid if creation fails
 */
export declare function createFlatNode(type: string, subtype: string): Node | BrsInvalid;
/**
 * Creates a Scene node by its type name as defined in XML component files.
 * Validates that the type is a Scene subtype before creation.
 * @param interpreter Interpreter instance for component initialization
 * @param type Type name of the Scene to create
 * @returns Created Scene instance or BrsInvalid if creation fails or type is not a Scene subtype
 */
export declare function createScene(interpreter: Interpreter, type: string): Node | BrsInvalid;
/**
 * Checks if a custom node type exists in the node definition map.
 * @param node Node type name to check
 * @returns True if the custom node definition exists, false otherwise
 */
export declare function customNodeExists(node: string): boolean;
/**
 * Initializes a node with its fields, children, and execution environment.
 * Walks the component inheritance hierarchy and calls init() methods in order.
 * Sets up the node's m pointer with top and global references.
 * @param interpreter Interpreter instance for code execution
 * @param type Type name of the node
 * @param typeDef Optional component definition for the node type
 * @param node Optional pre-created node instance to initialize
 * @returns Initialized node instance or BrsInvalid if initialization fails
 */
export declare function initializeNode(interpreter: Interpreter, type: string, typeDef?: ComponentDefinition, node?: Node, parent?: Node): BrsInvalid | Node | Scene;
/**
 * Initializes a Task node on its own Worker thread.
 * Creates the task with its component hierarchy and restores serialized state.
 * Sets up the task's execution environment and thread context.
 * @param interpreter Interpreter instance for the task thread
 * @param taskData Serialized task data including fields and context
 * @returns Initialized Task node or BrsInvalid if initialization fails
 */
export declare function initializeTask(interpreter: Interpreter, taskData: TaskData): BrsInvalid | Task;
/**
 * Updates the component hierarchy map and builds an inheritance stack.
 * Traverses the component's extends chain and populates subtypeHierarchy.
 * @param typeDef Component definition to process
 * @returns Stack of component definitions ordered from most derived to base
 */
export declare function updateTypeDefHierarchy(typeDef: ComponentDefinition | undefined): ComponentDefinition[];
export declare const subtypeHierarchy: Map<string, string>;
/**
 *  Checks the node sub type hierarchy to see if the current node is a sub component of the given node type
 *
 * @param {string} currentNodeType
 * @param {string} checkType
 * @returns {boolean}
 */
export declare function isSubtypeCheck(currentNodeType: string, checkType: string): boolean;
/**
 * Gets the base SGNodeType for a given subtype or custom component.
 * Walks the inheritance hierarchy to find the built-in node type.
 * @param subType Node subtype or custom component name
 * @returns Base SGNodeType or Node if not found
 */
export declare function getNodeType(subType: string): SGNodeType;
/**
 * Converts the data type of a field to the appropriate value kind.
 * @param type data type of field
 */
export declare function getValueKindFromFieldType(type: string): ValueKind.Invalid | ValueKind.Boolean | ValueKind.String | ValueKind.Int32 | ValueKind.Int64 | ValueKind.Float | ValueKind.Double | ValueKind.Callable | ValueKind.Object;
/**
 *  Converts a specified BrightScript type in string into BrsType representation, with actual value
 *  Note: only supports native types so far.  Objects such as array/AA aren't handled at the moment.
 *  @param {string} type data type of field
 *  @param {string} value optional value specified as string
 *  @param {BrsType} defaultValue optional default value to return if no value is provided
 *  @returns {BrsType} BrsType value representation of the type
 */
export declare function getBrsValueFromFieldType(type: string, value?: string, defaultValue?: BrsType): BrsType;
//# sourceMappingURL=NodeFactory.d.ts.map