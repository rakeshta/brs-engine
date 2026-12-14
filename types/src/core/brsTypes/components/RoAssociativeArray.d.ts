import { CopyVisited, MemberStore } from "../Boxing";
import { BrsValue, ValueKind, BrsString, BrsBoolean, BrsInvalid } from "../BrsType";
import { BrsComponent, BrsIterable } from "./BrsComponent";
import { BrsType } from "..";
/** A member of an `AssociativeArray` in BrightScript. */
export interface AAMember {
    /** The member's name. */
    name: BrsString;
    /** The value associated with `name`. */
    value: BrsType;
}
export declare class RoAssociativeArray extends BrsComponent implements BrsValue, BrsIterable {
    readonly kind = ValueKind.Object;
    elements: Map<string, BrsType>;
    enumIndex: number;
    /** Maps lowercased element name to original name used in this.elements.
     * Main benefit of it is fast, case-insensitive access.
     */
    keyMap: Map<string, Set<string>>;
    private modeCaseSensitive;
    constructor(elements: AAMember[], cs?: boolean, store?: MemberStore);
    /**
     * Built on the first method/interface lookup rather than in the constructor — see
     * `RoArray.buildMethods`. An `roAssociativeArray` is allocated for every `{...}` literal and every
     * container copy, and most instances never have a method called on them.
     */
    protected buildMethods(): void;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    getValue(): Map<string, BrsType>;
    getElements(): BrsString[];
    getValues(): BrsType[];
    elementCount(): number;
    /** @returns The stored keys in enumeration order, each lowercased once rather than per comparison. */
    private sortedKeys;
    /**
     * Looks a key up as `Lookup()` does: case-insensitively unless the AA is in case-sensitive mode.
     * @param key Key to look up
     * @returns The value, or undefined when there is no such key
     */
    lookupElement(key: string): BrsType | undefined;
    /** Whether keys are matched case-sensitively, so a copy can preserve the mode. */
    isCaseSensitive(): boolean;
    clearElements(): number;
    /** Boxing kinds for a node-field copy; deliberately differ from `RoArray`'s (device-derived, #979). */
    private static readonly noBoxKinds;
    private static readonly toBoxKinds;
    /**
     * Copies this associative array and, recursively, the arrays/associative arrays inside it.
     *
     * A nested SceneGraph node is carried over as-is — **never** cloned: a clone comes from
     * `createFlatNode`, which never runs `init()`, so the component's cached `m` is lost.
     * Device-confirmed (`test/simulator/probes/node-container-copy-probe`).
     * A member this cannot copy — a function reference, `roDateTime`, `roByteArray`, `roMessagePort`,
     * … — has its **key dropped**, so the copy has fewer members than the source. Device-confirmed for
     * both a node-field assignment/read and `roUtils.DeepCopy` (probe S11: 8 members in, 3 out; the two
     * paths agree). Note `RoArray` differs — it keeps the slot and stores `invalid`.
     * @param boxContent Box the intrinsic values the way Roku does when copying a node field.
     * @param visited Cycle guard — a back-pointer (`parent.child.parent`) is ordinary in app data and
     *   would otherwise overflow the JS stack. A device preserves the cycle (probe S12).
     */
    deepCopy(boxContent?: boolean, visited?: CopyVisited): RoAssociativeArray;
    boxLiterals(): void;
    get(index: BrsType, isCaseSensitive?: boolean): BrsType;
    set(index: BrsType, value: BrsType, isCaseSensitive?: boolean, store?: MemberStore): BrsInvalid;
    hasNext(): BrsBoolean;
    getNext(): BrsInvalid | BrsString;
    resetNext(): void;
    updateNext(): void;
    dispose(): void;
    /** Takes a reference on a component member; returns what to store (see `containerMember`). */
    addChildRef<T extends BrsType | undefined>(value: T, store?: MemberStore): T;
    /** Drops a reference on a component member; returns true when the member is still referenced elsewhere. */
    removeChildRef(value: BrsType | undefined): boolean;
    /** if AA is in insensitive mode, it means that we should do insensitive search of real key */
    private findElementKey;
    private findElement;
    /** Removes all elements from the associative array */
    private readonly clear;
    /** Removes a given item from the associative array */
    private readonly delete;
    /** Given a key and value, adds an item to the associative array if it doesn't exist
     * Or replaces the value of a key that already exists in the associative array
     */
    private readonly addReplace;
    /** Returns the number of items in the associative array */
    private readonly count;
    /** Returns a boolean indicating whether or not a given key exists in the associative array */
    private readonly doesExist;
    /** Appends a new associative array to another. If two keys are the same, the value of the original AA is replaced with the new one. */
    private readonly append;
    /** Returns an array of keys from the associative array in lexicographical order */
    private readonly keys;
    /** Returns an array of the associative array's values, ordered by their keys. */
    private readonly values;
    /** Returns an array of values from the associative array in lexicographical order */
    private readonly items;
    /** Given a key, returns the value associated with that key.
     * This method is case insensitive either-or case sensitive, depends on whether `setModeCasesensitive` was called or not.
     */
    private readonly lookup;
    /** Given a key, returns the value associated with that key. This method always is case insensitive. */
    private readonly lookupCI;
    /** Changes the sensitive case method for lookups */
    private readonly setModeCaseSensitive;
}
