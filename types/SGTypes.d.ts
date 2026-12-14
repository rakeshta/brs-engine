import { BrsInvalid, BrsString, BrsType, Callable, Environment, Interpreter, RoArray, RoFont, RoMessagePort } from "brs-engine";
import { Node } from "./nodes/Node";
import type { Field } from "./nodes/Field";
/** This interface is used to define a callback for field change notifications and events. */
export interface BrsCallback {
    interpreter: Interpreter;
    environment: Environment;
    hostNode: Node;
    observer: Callable | RoMessagePort;
    eventParams: {
        fieldName: BrsString;
        node: Node;
        infoFields?: RoArray;
    };
    running?: boolean;
}
/** This is used to define a field (usually a default/built-in field in a component definition). */
export type FieldModel = {
    name: string;
    type: string;
    value?: string;
    alwaysNotify?: boolean;
    system?: boolean;
    hidden?: boolean;
};
/** Represents a field entry with its display name and Field object. */
export type FieldEntry = {
    name: string;
    field: Field;
};
/** Represents an alias for one or more fields on child nodes. */
export type FieldAlias = {
    aliasName: string;
    targets: FieldAliasTarget[];
};
export type FieldAliasTarget = {
    nodeId: string;
    fieldName: string;
};
/** Set of value types that a field could be. */
export declare enum FieldKind {
    Interface = "interface",
    Array = "array",
    AssocArray = "assocarray",
    Int32 = "integer",
    IntArray = "intarray",
    Int64 = "longinteger",
    Double = "double",
    Float = "float",
    FloatArray = "floatarray",
    Font = "font",
    Node = "node",
    Boolean = "boolean",
    BoolArray = "boolarray",
    String = "string",
    StringArray = "stringarray",
    Function = "function",
    Object = "object",
    Color = "color",
    ColorArray = "colorarray",
    Time = "time",
    TimeArray = "timearray",
    Rect2D = "rect2d",
    Vector2D = "vector2d",
    Vector2DArray = "vector2darray"
}
export declare namespace FieldKind {
    /**
     * Converts a string type name to a FieldKind enum value.
     * @param type Type name as string (case-insensitive)
     * @returns FieldKind enum value or undefined if not recognized
     */
    function fromString(type: string): FieldKind | undefined;
    /**
     * Converts a BrsType to a FieldKind enum value.
     * Handles unboxing and component name mapping.
     * @param brsType BrsType instance to convert
     * @returns FieldKind enum value or undefined if not recognized
     */
    function fromBrsType(brsType: BrsType): FieldKind | undefined;
}
type ContentNodeLike = Node & {
    addParentField(parentField: Field): void;
    removeParentField(parentField: Field): void;
};
/**
 * Type guard to check if a BrsType is a ContentNode.
 * Verifies presence of addParentField and removeParentField methods.
 * @param value BrsType to check
 * @returns True if value is a ContentNode, false otherwise
 */
export declare function isContentNode(value: BrsType): value is ContentNodeLike;
type FontLike = Node & {
    setSize(fontSize: number): void;
    setSystemFont(fontName: string): boolean;
    createDrawFont(): RoFont | BrsInvalid;
};
/**
 * Type guard to check if a BrsType is a Font node.
 * Verifies presence of setSize and setSystemFont methods.
 * @param value BrsType to check
 * @returns True if value is a Font node, false otherwise
 */
export declare function isFont(value: BrsType | undefined): value is FontLike;
type TaskLike = Node & {
    threadId: number;
    active: boolean;
    started: boolean;
};
export declare function isTaskLike(value: any): value is TaskLike;
/** Represents an observed field with optional info fields. */
export type ObservedField = {
    name: string;
    info?: string[];
};
export type ThreadInfo = {
    id: string;
    type: "Main" | "Render" | "Task";
    name?: string;
};
export type MethodCallPayload = {
    host: string;
    args?: any[];
    location?: any;
};
export declare function isMethodCallPayload(obj: any): obj is MethodCallPayload;
export type ObserverScope = "permanent" | "scoped" | "unscoped";
/**
 * Type guard to check if a value is a valid ObserverScope.
 * @param value The value to check.
 * @returns True if the value is an ObserverScope, false otherwise.
 */
export declare function isObserverScope(value: any): value is ObserverScope;
export declare const FreshFieldWindowMS = 10;
export declare const FreshFieldBudget = 4;
export type FreshFieldState = {
    remaining: number;
    timestamp: number;
};
export {};
//# sourceMappingURL=SGTypes.d.ts.map