import { ValueKind, BrsType } from "..";
import { BrsCollection, BrsComponent, BrsIterable } from "../components/BrsComponent";
import { Interpreter } from "../../interpreter";
import { Callable } from "../Callable";
import { MemberStore } from "../Boxing";
/**
 * BrightScript Interface ifArray
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifarray.md
 */
export declare class IfArray {
    private readonly component;
    private readonly name;
    constructor(component: BrsComponent & BrsArray);
    readonly peek: Callable;
    readonly pop: Callable;
    readonly push: Callable;
    readonly shift: Callable;
    readonly unshift: Callable;
    readonly delete: Callable;
    readonly count: Callable;
    readonly clear: Callable;
    readonly append: Callable;
}
/**
 * Interface IfArrayGet
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifarrayget.md
 */
export declare class IfArrayGet {
    readonly kind = ValueKind.Object;
    private readonly component;
    constructor(component: BrsComponent & BrsCollection);
    readonly getEntry: Callable;
}
/**
 * Interface IfArraySet
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifarrayset.md
 */
export declare class IfArraySet {
    readonly kind = ValueKind.Object;
    private readonly component;
    constructor(component: BrsComponent & BrsArray);
    readonly setEntry: Callable;
}
/**
 * Whether a write (`c[i] = v` or `SetEntry`) at `index` goes ahead, as on a Roku device. A negative index, or one at
 * or past the capacity of a non-resizable array, is ignored with a warning; an index past the 32-bit range is out of
 * memory.
 * @param interpreter the interpreter running the write.
 * @param component the array, list or byte array written to.
 * @param index the index argument.
 * @returns true if the write goes ahead.
 */
export declare function isWritableIndex(interpreter: Interpreter, component: BrsComponent & {
    readonly resizable: boolean;
    readonly maxSize: number;
}, index: BrsType): boolean;
export interface BrsArray extends BrsIterable {
    readonly resizable: boolean;
    readonly maxSize: number;
    getValue(): BrsType[];
    add(value: BrsType, toTail: boolean, store?: MemberStore): void;
    remove(index: number, keepPosition?: boolean): BrsType | undefined;
    clear(): void;
    updateNext(grow?: boolean, index?: number): void;
    tail(): number;
    addChildRef?: <T extends BrsType | undefined>(value: T, store?: MemberStore) => T;
}
