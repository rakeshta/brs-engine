import { Stmt, FileSystem } from "brs-engine";
import { ComponentDefinition } from "./ComponentDefinition";
/**
 * Resolves the function scope for SceneGraph components based on their
 * inheritance hierarchy.
 */
export declare class ComponentScopeResolver {
    readonly componentMap: Map<string, ComponentDefinition>;
    private readonly fs;
    private readonly manifest;
    private readonly excludedNames;
    private readonly parserLexerFn;
    /** Parsed library function statements, keyed by library name — each library is parsed once per app. */
    private readonly memoizedLibraries;
    /**
     * @param componentMap Component definition map to reference for function resolution.
     * @param fs File system instance for reading files.
     * @param manifest Manifest map for resource resolution.
     */
    constructor(componentMap: Map<string, ComponentDefinition>, fs: FileSystem, manifest: Map<string, string>);
    /**
     * Resolves the component functions in scope based on the extends hierarchy.
     * @param component Instance of the component to resolve function scope for.
     * @returns All statements in scope for the resolved component
     */
    resolve(component: ComponentDefinition): Stmt.Statement[];
    /**
     * Collects the names of BrightScript libraries declared via `Library` statements
     * in any script of the component hierarchy.
     * @param statementMap Statement collections broken up by component.
     * @returns The set of declared library names.
     */
    private getDeclaredLibraries;
    /**
     * Loads and parses a BrightScript library, keeping only its function definitions.
     * Results are memoized so each library is lexed/parsed at most once per resolver.
     * @param libName The library name as declared in the `Library` statement.
     * @returns The library's function statements (empty when unknown or not required by the manifest).
     */
    private getLibraryFunctions;
    /**
     * Takes a sequence of statement collections and flattens them into a
     * single statement collection. This function assumes that the components
     * given in the statement map are in order of hierarchy with the furthest
     * inheriting component first.
     * @param statementMap Statement collections broken up by component.
     * @param libraryNames Names of libraries declared by the hierarchy's scripts.
     * @returns A collection of statements that have been flattened based on hierarchy.
     */
    private flatten;
    /**
     * Generator function that walks the component hierarchy and produces an
     * ordered list of component statement collections.
     * @param component Component to begin statement aggregation chain.
     * @returns An ordered array of component statement arrays.
     */
    private getStatements;
    /**
     * Creates a memoized lexer/parser function for component scripts.
     * @param fs File system instance for reading files.
     * @param manifest Manifest map for resource resolution.
     * @returns A function that lexes and parses component scripts.
     */
    private getLexerParserFn;
}
//# sourceMappingURL=ComponentScopeResolver.d.ts.map