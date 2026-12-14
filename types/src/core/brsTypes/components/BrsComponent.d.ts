import { BrsType } from "..";
import { MemberStore } from "../Boxing";
import { BrsBoolean, BrsInvalid } from "../BrsType";
import { Callable } from "../Callable";
import { BrsInterface } from "../interfaces/BrsInterface";
export declare class BrsComponent {
    protected readonly componentName: string;
    private methodMap?;
    private interfaceMap?;
    private filter;
    private methodsBuilt;
    protected references: number;
    protected returnFlag: boolean;
    constructor(name: string);
    /**
     * Hook for components that build their method surface lazily. Overridden to call
     * `registerMethods`/`appendMethods`; runs at most once, on the first method or interface
     * lookup (see {@link ensureMethods}). The default is a no-op — components that register their
     * methods eagerly in their constructor are unaffected.
     */
    protected buildMethods(): void;
    /**
     * Ensures {@link buildMethods} has run before the method/interface maps are consulted. Cheap
     * (a boolean check) after the first call.
     */
    protected ensureMethods(): void;
    /** The interfaces this component implements, keyed by lowercase name. */
    get interfaces(): ReadonlyMap<string, BrsInterface>;
    /**
     * Returns the name of the component, used to create instances via `createObject`.
     * @returns the name of this component.
     */
    getComponentName(): string;
    /**
     * Determines if this component implements the specified interface.
     * @param interfaceName the name of the interface to check.
     * @returns true if the component implements the interface, false otherwise.
     */
    hasInterface(interfaceName: string): boolean;
    /**
     * Sets a filter to limit method lookups to a specific interface.
     * @param interfaceName the name of the interface to filter by.
     */
    setFilter(interfaceName: string): void;
    /**
     * Registers methods for the specified interfaces.
     * @param interfaces a record mapping interface names to arrays of Callables.
     */
    protected registerMethods(interfaces: Record<string, Callable[]>): void;
    /**
     * Given a list of methods, appends all of them to the component.
     * @param methods List of Callables to add
     */
    appendMethods(methods: Callable[]): void;
    /**
     * Given a list of methods, overrides existing methods in the component.
     * @param methods List of Callables to override
     */
    overrideMethods(methods: Callable[]): void;
    /**
     * Looks up a method by name, respecting any active interface filter.
     * @param index Method name to look up
     * @returns Callable if found, undefined otherwise
     */
    getMethod(index: string): Callable | undefined;
    /**
     * Returns the current reference count for this component.
     * @returns the number of active references to this component.
     */
    getReferenceCount(): number;
    /**
     * Sets whether this component is being returned from a function.
     * @param beingReturned true if the component is being returned, false otherwise.
     */
    setReturn(beingReturned: boolean): void;
    /**
     * Increments the reference count for this component.
     */
    addReference(): void;
    /**
     * Decrements the reference count for this component.
     * Disposes the component if the reference count reaches zero and it's not being returned.
     * @returns the updated reference count.
     */
    removeReference(): number;
    /**
     * Disposes of this component, releasing any resources held.
     */
    dispose(): void;
}
/** Represents a BrightScript component that has elements that can be accessed via index. */
export interface BrsCollection {
    /**
     * Returns the set of iterable elements contained in this component.
     * @returns an array of elements contained in this component.
     */
    getElements(): readonly BrsType[];
    /**
     * Counts the elements without building them, for collections where `getElements` is costly.
     * @returns the number of elements in this component.
     */
    elementCount?(): number;
    /**
     * Retrieves an element from this component at the provided `index`.
     * @param index the index in this component from which to retrieve the desired element.
     * @param isCaseSensitive determinate whether operation of getting should be case sensitive or not.
     * @returns the element at `index` if one exists, otherwise throws an Error.
     */
    get(index: BrsType, isCaseSensitive?: boolean): BrsType;
    /**
     * Sets the element at the provided `index` to the provided `value`.
     * @param index the index in this component at which to set the provided `value`.
     * @param value the value to update at the provided `index`.
     * @param isCaseSensitive determinate whether operation of setting should be case sensitive or not.
     * @param store how a container stores the value (see `MemberStore`).
     */
    set(index: BrsType, value: BrsType, isCaseSensitive?: boolean, store?: MemberStore): BrsInvalid;
}
/** Represents a BrightScript component that has elements that can be iterated across. */
export interface BrsIterable extends BrsCollection {
    /**
     * Determines if the iteration index is at the end of the iterable component.
     * @returns `true` if there are more elements to iterate, otherwise `false`.
     */
    hasNext(): BrsBoolean;
    /**
     * Retrieves the next element in the iteration sequence.
     * @returns the next element in the iteration sequence.
     */
    getNext(): BrsType;
    /**
     * Resets the iteration sequence to the beginning of the iterable component.
     */
    resetNext(): void;
    /**
     * Update the iteration index to the next element in the iteration sequence.
     */
    updateNext(): void;
}
