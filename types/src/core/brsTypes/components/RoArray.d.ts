import { BrsType, Int32, Float } from "..";
import { CopyVisited, MemberStore } from "../Boxing";
import { BrsValue, ValueKind, BrsBoolean, BrsInvalid } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsArray } from "../interfaces/IfArray";
export declare class RoArray extends BrsComponent implements BrsValue, BrsArray {
    readonly kind = ValueKind.Object;
    readonly resizable: boolean;
    maxSize: number;
    elements: BrsType[];
    enumIndex: number;
    constructor(elements: BrsType[], store?: MemberStore);
    constructor(capacity: Int32 | Float, resizable: BrsBoolean);
    /**
     * Built on the first method/interface lookup rather than in the constructor: an `roArray` is one of
     * the most frequently allocated components in the engine (every `[...]` literal, every container
     * copy, every `vector2d`/`rect2d` field write), and the great majority never have a method called
     * on them. Registering eagerly allocated four interface objects and ~13 `Callable`s per instance.
     */
    protected buildMethods(): void;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    getValue(): BrsType[];
    getElements(): BrsType[];
    add(element: BrsType, onTail?: boolean, store?: MemberStore): void;
    /** With `keepPosition` (`Delete`), the enumeration stays on the same element; `Pop` and `Shift` keep the index. */
    remove(index: number, keepPosition?: boolean): BrsType | undefined;
    clear(): void;
    tail(): number;
    /** Boxing kinds for a node-field copy; deliberately differ from `RoAssociativeArray`'s (device-derived, #979). */
    private static readonly noBoxKinds;
    private static readonly toBoxKinds;
    /**
     * Copies this array and, recursively, the arrays/associative arrays inside it.
     *
     * A nested SceneGraph node is carried over as-is — never cloned. See
     * `RoAssociativeArray.deepCopy` for the device-confirmed reasoning and the `visited` cycle guard.
     *
     * An element this cannot copy becomes **`invalid` in place**, so `Count()` is unchanged — unlike an
     * associative array, which drops the key outright. Device-confirmed (probe S11.10-S11.13: 3
     * elements in, 3 out, with the uncopyable ones reading back `invalid`).
     * @param boxContent Box the intrinsic values the way Roku does when copying a node field.
     * @param visited Cycle guard; see `RoAssociativeArray.deepCopy`.
     */
    deepCopy(boxContent?: boolean, visited?: CopyVisited): RoArray;
    boxLiterals(): void;
    get(index: BrsType): BrsType;
    set(index: BrsType, value: BrsType, _isCaseSensitive?: boolean, store?: MemberStore): BrsInvalid;
    hasNext(): BrsBoolean;
    getNext(): BrsType;
    resetNext(): void;
    updateNext(grow?: boolean, factor?: number): void;
    private updateCapacity;
    private aaCompare;
    dispose(): void;
    /** Takes a reference on a component member; returns what to store (see `containerMember`). */
    addChildRef<T extends BrsType | undefined>(value: T, store?: MemberStore): T;
    removeChildRef(value: BrsType | undefined): void;
    private readonly join;
    private readonly sort;
    private readonly sortBy;
    private readonly reverse;
    /** Returns a copy of a portion of an array into a new array selected from start to end (end not included) */
    private readonly slice;
    /** Returns the maximum number of entries that can be stored in the array. */
    private readonly capacity;
    /** Returns true if the array can be resized. */
    private readonly isResizable;
    /** Sends a request to allocate or increase storage capacity of the array to hold at least the specified number of items. */
    private readonly reserve;
    /** Request to free or decrease storage to the minimum needed to store the current number of items. */
    private readonly shrinkToFit;
}
