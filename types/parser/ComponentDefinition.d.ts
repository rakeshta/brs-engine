import { Environment, FileSystem, Interpreter, Stmt } from "brs-engine";
import { XmlDocument } from "xmldoc";
/**
 * Represents the attributes of a field within a component.
 */
interface FieldAttributes {
    id: string;
    type: string;
    alias?: string;
    value?: string;
    onChange?: string;
    alwaysNotify?: string;
}
/**
 * A map of field IDs to their corresponding attributes.
 */
interface ComponentFields {
    [key: string]: FieldAttributes;
}
/**
 * Represents the attributes of a function within a component.
 */
interface FunctionAttributes {
    name: string;
}
/**
 * A map of function names to their corresponding attributes.
 */
interface ComponentFunctions {
    [key: string]: FunctionAttributes;
}
/**
 * Represents the fields of a node within a component.
 */
interface NodeField {
    [id: string]: string;
}
/**
 * Represents a child node within a component.
 */
export interface ComponentNode {
    name: string;
    fields: NodeField;
    children: ComponentNode[];
}
/**
 * Represents a script associated with a component.
 */
export interface ComponentScript {
    type: string;
    uri?: string;
    xmlPath?: string;
    content?: string;
}
/**
 * Represents a component definition parsed from an XML file.
 * Includes methods for parsing and processing component definitions.
 *
 **/
export declare class ComponentDefinition {
    readonly xmlPath: string;
    contents?: string;
    xmlNode?: XmlDocument;
    name?: string;
    processed: boolean;
    fields: ComponentFields;
    functions: ComponentFunctions;
    children: ComponentNode[];
    scripts: ComponentScript[];
    private _environment?;
    private _scopeStatements?;
    /** Defines the component's functions in its environment, when that was deferred to first use. */
    private scopeLoader?;
    constructor(xmlPath: string);
    get environment(): Environment | undefined;
    set environment(environment: Environment | undefined);
    /**
     * The component's full parsed scope (own + inherited scripts), retained after setup so a
     * function value transferred across threads can be rebuilt from its AST by source location
     * (see Serializer's `_callable_` handling). Costs no extra memory in practice: these AST
     * nodes are already kept alive by the named-function Callables in `environment`.
     */
    get scopeStatements(): Stmt.Statement[] | undefined;
    set scopeStatements(statements: Stmt.Statement[] | undefined);
    /** Defers parsing the component's scripts until its scope is first used. */
    deferScope(loader: () => void): void;
    private loadScope;
    parse(): ComponentDefinition;
    get extends(): string;
    get initialFocus(): string;
}
/**
 * Retrieves a map of component definitions from the specified directories.
 * @param fileSystem The file system instance to use for reading files.
 * @param additionalDirs Additional directories to search for component XML files.
 * @param libraryName Optional library name to prefix component names.
 * @param rootVolume Optional root volume to scan (defaults to "pkg:"). Used to load
 *                   component libraries mounted on their own volume.
 * @returns A promise that resolves to a map of component definitions.
 */
export declare function getComponentDefinitionMap(fileSystem: FileSystem, additionalDirs?: string[], libraryName?: string, rootVolume?: string): Map<string, ComponentDefinition>;
/**
 * Builds out all the sub-environments for the given components. Components are saved into the calling interpreter
 * instance. This function will mutate the state of the calling interpreter.
 * @param interpreter The interpreter where components will be registered
 * @param componentMap Map of all components to be assigned to this interpreter
 * @param manifest The manifest map for the current running application
 * @param lazy Parse each component's scripts on its first use instead of now. A Task thread uses
 *   a few of the app's components, and parsing them all costs it tens of MB on a large app.
 */
export declare function setupInterpreterWithSubEnvs(interpreter: Interpreter, componentMap: Map<string, ComponentDefinition>, manifest: Map<string, string>, lazy?: boolean): void;
export {};
//# sourceMappingURL=ComponentDefinition.d.ts.map