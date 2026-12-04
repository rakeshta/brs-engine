import { BrsComponent, BrsNumber, BrsType, isBrsNumber, isStringComp, RoBoolean, RoInvalid, RoString } from ".";
import { Boxable } from "./Boxing";

/** Set of values supported in BrightScript. */
export enum ValueKind {
    Interface,
    Invalid,
    Boolean,
    String,
    Int32,
    Int64,
    Float,
    Double,
    Callable,
    Uninitialized,
    Dynamic,
    Void,
    Object,
}

export namespace ValueKind {
    /**
     * Converts a `ValueKind` enum member to a human-readable string representation.
     * @returns a textual representation of the provided value kind.
     */
    export function toString(kind: ValueKind, legacy: boolean = false): string {
        switch (kind) {
            case ValueKind.Interface:
                return "Interface";
            case ValueKind.Invalid:
                return legacy ? "roInvalid" : "Invalid";
            case ValueKind.Boolean:
                return legacy ? "roBoolean" : "Boolean";
            case ValueKind.String:
                return legacy ? "roString" : "String";
            case ValueKind.Int32:
                return legacy ? "roInteger" : "Integer";
            case ValueKind.Int64:
                return "LongInteger";
            case ValueKind.Float:
                return legacy ? "roFloat" : "Float";
            case ValueKind.Double:
                return legacy ? "roFloat" : "Double";
            case ValueKind.Callable:
                return "Function";
            case ValueKind.Dynamic:
                return "Dynamic";
            case ValueKind.Void:
                return "Void";
            case ValueKind.Uninitialized:
                return "<uninitialized>";
            case ValueKind.Object:
                return "Object";
        }
    }

    /**
     * Fetches a `ValueKind` enum member by its string representation.
     * @param kind the string representation of a `ValueKind`
     * @returns the corresponding `ValueKind` if one exists, otherwise `undefined`.
     */
    export function fromString(kind: string): ValueKind | undefined {
        switch (kind.toLowerCase()) {
            case "interface":
                return ValueKind.Interface;
            case "invalid":
                return ValueKind.Invalid;
            case "boolean":
                return ValueKind.Boolean;
            case "string":
                return ValueKind.String;
            case "integer":
                return ValueKind.Int32;
            case "longinteger":
                return ValueKind.Int64;
            case "float":
                return ValueKind.Float;
            case "double":
                return ValueKind.Double;
            case "function":
                return ValueKind.Callable;
            case "dynamic":
                return ValueKind.Dynamic;
            case "void":
                return ValueKind.Void;
            case "<uninitialized>":
                return ValueKind.Uninitialized;
            case "object":
                return ValueKind.Object;
            default:
                return undefined;
        }
    }
}

/**
 * Checks if the passed value implements the Comparable interface.
 * @param value BrightScript value to be checked
 * @returns True if value is comparable, false otherwise
 */
export function isComparable(value: BrsType | BrsComponent): value is BrsType & Comparable {
    return "lessThan" in value && "greaterThan" in value && "getValue" in value;
}

/** The base for all BrightScript types. */
export interface BrsValue {
    /**
     * Type differentiator for all BrightScript values. Used to allow comparisons of `.kind` to
     * produce valuable compile-time type inferences.
     */
    readonly kind: ValueKind;

    /**
     * Converts the current value to a human-readable string.
     * @param parent The (optional) BrightScript value that this value is being printed in the context of.
     * @returns A human-readable representation of this value.
     */
    toString(parent?: BrsType): string;

    /**
     * Determines whether or not this value is equal to some `other` value.
     * @param other The value to compare this value to.
     * @returns `true` if this value is strictly equal to the `other` value, otherwise `false`.
     */
    equalTo(other: BrsType): BrsBoolean;
}

/** The set of operations required for a BrightScript datatype to be compared to another. */
export interface Comparable {
    /**
     * Determines whether or not this value is less than some `other` value.
     * @param other The value to compare this value to.
     * @returns `true` if this value is less than the `other` value, otherwise `false`.
     */
    lessThan(other: BrsType): BrsBoolean;

    /**
     * Determines whether or not this value is greater than some `other` value.
     * @param other The value to compare this value to.
     * @returns `true` if this value is greater than the `other` value, otherwise `false`.
     */
    greaterThan(other: BrsType): BrsBoolean;

    /**
     * Returns the value to be used on comparisons
     * @returns the current value, the type will depend on the object
     */
    getValue(): any;
}

// Per-string caches, kept off the instances so they are not cloned or compared.
/** Code unit offset of each character (plus the string's end), or null when they are the same. */
const charOffsets = new WeakMap<BrsString, Int32Array | null>();
/** Character counts of the longer strings, which `Len` loops ask for repeatedly. */
const charCounts = new WeakMap<BrsString, number>();
/** Strings shorter than this are counted on each call: a scan is cheaper than the cache lookup. */
const CHAR_COUNT_CACHE_MIN = 64;
/**
 * A string at least this long, cut from or joined of strings without surrogates, is marked as
 * having none, so loops that rebuild a long string do not rescan it on every pass.
 */
const PLAIN_MARK_MIN = 256;
const SURROGATE = /[\uD800-\uDFFF]/;

/**
 * @param str A string
 * @returns True if it is known to have no surrogates, scanning it only when that is cheap
 */
function isPlain(str: BrsString | string): boolean {
    if (typeof str === "string") {
        return str.length < PLAIN_MARK_MIN && !SURROGATE.test(str);
    }
    const offsets = charOffsets.get(str);
    if (offsets !== undefined) {
        return offsets === null;
    }
    return isPlain(str.value);
}

/**
 * @param value A string with no surrogates
 * @returns It as a BrsString, marked as such when it is long enough to matter
 */
function plainString(value: string): BrsString {
    const str = new BrsString(value);
    if (value.length >= PLAIN_MARK_MIN) {
        charOffsets.set(str, null);
    }
    return str;
}

/**
 * @param value A string
 * @param index Code unit index
 * @returns True if a surrogate pair, one character, starts at `index`
 */
function isSurrogatePair(value: string, index: number): boolean {
    return (value.codePointAt(index) ?? 0) > 0xffff;
}

/**
 * @param value A string
 * @returns Its number of characters (code points; a lone surrogate counts as one, as in `Array.from`)
 */
function countChars(value: string): number {
    let count = value.length;
    for (let i = 0; i < value.length - 1; i++) {
        if (isSurrogatePair(value, i)) {
            count--;
            i++;
        }
    }
    return count;
}

/**
 * @param value A string
 * @returns The code unit offset of each character followed by `value.length`, or null when every
 *   character is one code unit
 */
function buildCharOffsets(value: string): Int32Array | null {
    if (!SURROGATE.test(value)) {
        return null;
    }
    const offsets = new Int32Array(value.length + 1);
    let count = 0;
    for (let i = 0; i < value.length; i += isSurrogatePair(value, i) ? 2 : 1) {
        offsets[count++] = i;
    }
    offsets[count] = value.length;
    return offsets.subarray(0, count + 1);
}

/** Internal representation of a string in BrightScript. */
export class BrsString implements BrsValue, Comparable, Boxable {
    readonly kind = ValueKind.String;
    constructor(readonly value: string, public literal: boolean = false, public legacy: boolean = false) {}

    /**
     * Compares if this string is less than another value.
     * @param other Value to compare against
     * @returns True if this string is lexicographically less than other, false otherwise
     */
    lessThan(other: BrsType): BrsBoolean {
        if (isStringComp(other)) {
            return BrsBoolean.from(this.value < other.getValue());
        }
        return BrsBoolean.False;
    }

    /**
     * Compares if this string is greater than another value.
     * @param other Value to compare against
     * @returns True if this string is lexicographically greater than other, false otherwise
     */
    greaterThan(other: BrsType): BrsBoolean {
        if (isStringComp(other)) {
            return BrsBoolean.from(this.value > other.getValue());
        }
        return BrsBoolean.False;
    }

    /**
     * Checks if this string is equal to another value.
     * @param other Value to compare against
     * @returns True if values are equal, false otherwise
     */
    equalTo(other: BrsType): BrsBoolean {
        if (isStringComp(other)) {
            return BrsBoolean.from(this.value === other.getValue());
        }
        return BrsBoolean.False;
    }

    /**
     * Gets the underlying string value.
     * @returns JavaScript string value
     */
    getValue() {
        return this.value;
    }

    /**
     * Converts this string to a string representation.
     * @param parent Optional parent context; if present, wraps value in quotes
     * @returns String representation
     */
    toString(parent?: BrsType) {
        if (parent) return `"${this.value}"`;
        return this.value;
    }

    /**
     * Concatenates this string with another BrsType value.
     * Converts the other value to string if it's not a string type.
     * @param other BrsType value to concatenate
     * @returns New BrsString with concatenated values
     */
    concat(other: BrsType): BrsString {
        const otherValue: string = isStringComp(other) ? other.getValue() : other.toString();
        const value = this.value + otherValue;
        if (
            value.length >= PLAIN_MARK_MIN &&
            isPlain(this) &&
            isPlain(other instanceof BrsString ? other : otherValue)
        ) {
            return plainString(value);
        }
        return new BrsString(value);
    }

    /**
     * BrightScript counts and indexes strings by character (Unicode code point), while JavaScript
     * does it by UTF-16 code unit, so characters outside the BMP (e.g. emoji) need special handling.
     * @returns The code unit offset of each character followed by the string's length, or `null`
     *   when code unit indexing already matches
     */
    private get offsets(): Int32Array | null {
        let offsets = charOffsets.get(this);
        if (offsets === undefined) {
            offsets = buildCharOffsets(this.value);
            charOffsets.set(this, offsets);
        }
        return offsets;
    }

    /**
     * Gets the number of characters (code points) in the string.
     * @returns Character count
     */
    charLength(): number {
        if (this.value.length < CHAR_COUNT_CACHE_MIN) {
            return countChars(this.value);
        }
        const offsets = charOffsets.get(this);
        if (offsets !== undefined) {
            return offsets ? offsets.length - 1 : this.value.length;
        }
        if (!SURROGATE.test(this.value)) {
            charOffsets.set(this, null);
            return this.value.length;
        }
        let count = charCounts.get(this);
        if (count === undefined) {
            count = countChars(this.value);
            charCounts.set(this, count);
        }
        return count;
    }

    /**
     * Same as `String.prototype.slice`, with indexes counted in characters.
     * @param start Start character index (negative counts from the end)
     * @param end Optional end character index (negative counts from the end)
     * @returns The extracted substring
     */
    charSlice(start: number, end?: number): BrsString {
        const offsets = this.offsets;
        if (!offsets) {
            return plainString(this.value.slice(start, end));
        }
        const length = offsets.length - 1;
        const resolve = (index: number) => {
            const whole = Math.trunc(Number.isNaN(index) ? 0 : index);
            return whole < 0 ? Math.max(length + whole, 0) : Math.min(whole, length);
        };
        const from = resolve(start);
        const to = end === undefined ? length : resolve(end);
        return new BrsString(to <= from ? "" : this.value.slice(offsets[from], offsets[to]));
    }

    /**
     * Same as `String.prototype.substring`, with indexes counted in characters.
     * @param start Start character index
     * @param end Optional end character index
     * @returns The extracted substring
     */
    charSubstring(start: number, end?: number): BrsString {
        const offsets = this.offsets;
        if (!offsets) {
            return plainString(this.value.substring(start, end));
        }
        const length = offsets.length - 1;
        const clamp = (index: number) => Math.min(Math.max(Math.trunc(Number.isNaN(index) ? 0 : index), 0), length);
        const from = clamp(start);
        const to = end === undefined ? length : clamp(end);
        return new BrsString(this.value.slice(offsets[Math.min(from, to)], offsets[Math.max(from, to)]));
    }

    /**
     * Converts a character index into the matching UTF-16 code unit offset in `value`.
     * @param index Character index, clamped to the string bounds
     * @returns Code unit offset
     */
    charOffset(index: number): number {
        const offsets = this.offsets;
        if (!offsets) {
            return index;
        }
        const whole = Number.isNaN(index) ? 0 : Math.trunc(index);
        return offsets[Math.min(Math.max(whole, 0), offsets.length - 1)];
    }

    /**
     * Same as `String.prototype.indexOf`, with indexes counted in characters.
     * @param search Substring to search for
     * @param fromIndex Optional character index to start searching from
     * @returns Character index of the first match, or -1 if not found
     */
    charIndexOf(search: string, fromIndex: number = 0): number {
        const offsets = this.offsets;
        if (!offsets) {
            return this.value.indexOf(search, fromIndex);
        }
        const found = this.value.indexOf(search, this.charOffset(fromIndex));
        if (found < 0) {
            return found;
        }
        // The last character starting at or before the match.
        let low = 0;
        let high = offsets.length - 1;
        while (low < high) {
            const mid = (low + high + 1) >> 1;
            if (offsets[mid] <= found) {
                low = mid;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }

    /**
     * Boxes this primitive string into a RoString component.
     * @returns RoString boxed representation
     */
    box() {
        return new RoString(this);
    }
}

/** Internal representation of a boolean in BrightScript. */
export class BrsBoolean implements BrsValue, Comparable, Boxable {
    readonly kind = ValueKind.Boolean;
    private constructor(
        private readonly value: boolean,
        public literal: boolean = false,
        public legacy: boolean = false
    ) {}

    /**
     * Converts this BrsBoolean to a JavaScript boolean.
     * @returns JavaScript boolean value
     */
    toBoolean(): boolean {
        return this.value;
    }

    static readonly False = new BrsBoolean(false);
    static readonly True = new BrsBoolean(true);
    /** `false`/`true` as a container member, which `type()` reports as `roBoolean`. */
    static readonly LegacyFalse = new BrsBoolean(false, true, true);
    static readonly LegacyTrue = new BrsBoolean(true, true, true);

    /**
     * Creates a fresh boolean instance flagged as a source literal.
     * A distinct instance (not the shared `True`/`False` singletons) is required so that
     * literalness is tracked per occurrence and doesn't leak onto runtime/parsed booleans.
     * @param value JavaScript boolean value
     * @returns a new literal-flagged BrsBoolean
     */
    static fromLiteral(value: boolean) {
        return new BrsBoolean(value, true);
    }

    /**
     * Creates a BrsBoolean from a JavaScript boolean value.
     * Returns the static True or False instance.
     * @param value JavaScript boolean value
     * @returns BrsBoolean.True or BrsBoolean.False
     */
    static from(value: boolean) {
        return value ? BrsBoolean.True : BrsBoolean.False;
    }

    /**
     * Compares if this boolean is less than another value.
     * Booleans are never less than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    lessThan(other: BrsType): BrsBoolean {
        // booleans aren't less than anything
        return BrsBoolean.False;
    }

    /**
     * Compares if this boolean is greater than another value.
     * Booleans are never greater than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    greaterThan(other: BrsType): BrsBoolean {
        // but isn't greater than anything either
        return BrsBoolean.False;
    }

    /**
     * Checks if this boolean is equal to another value.
     * @param other Value to compare against
     * @returns True if values are equal, false otherwise
     */
    equalTo(other: BrsType): BrsBoolean {
        if (other.kind === ValueKind.Boolean || isBrsNumber(other)) {
            return BrsBoolean.from(this.toBoolean() === other.toBoolean());
        }
        return BrsBoolean.False;
    }

    /**
     * Gets the underlying boolean value.
     * @returns JavaScript boolean value
     */
    getValue() {
        return this.value;
    }

    /**
     * Converts this boolean to a string representation.
     * @param parent Optional parent context (unused for booleans)
     * @returns String representation ("true" or "false")
     */
    toString(parent?: BrsType) {
        return this.value.toString();
    }

    /**
     * Boxes this primitive boolean into a RoBoolean component.
     * @returns RoBoolean boxed representation
     */
    box() {
        return new RoBoolean(this);
    }

    /**
     * Returns the boolean AND of this value with another value.
     * @param other the other value to AND with this one.
     * @returns `BrsBoolean.True` if both this value and the other are true, otherwise
     *          `BrsBoolean.False`.
     */
    and(other: BrsBoolean | BrsNumber): BrsBoolean {
        if (other.kind !== ValueKind.Boolean) {
            return BrsBoolean.from(this.value && other.toBoolean());
        }
        return BrsBoolean.from(this.value && other.value);
    }

    /**
     * Returns the boolean OR of this value with another value.
     * @param other the other value to AND with this one.
     * @returns `BrsBoolean.True` if either this value or the other are true, otherwise
     *          `BrsBoolean.False`.
     */
    or(other: BrsBoolean | BrsNumber): BrsBoolean {
        if (other.kind !== ValueKind.Boolean) {
            return BrsBoolean.from(this.value || other.toBoolean());
        }
        return BrsBoolean.from(this.value || other.value);
    }

    /**
     * Returns the boolean negation of this value with another value.
     * @returns `BrsBoolean.True` if either this value is false, otherwise
     *          `BrsBoolean.False`.
     */
    not(): BrsBoolean {
        return BrsBoolean.from(!this.value);
    }
}

/** Internal representation of the BrightScript `invalid` value. */
export class BrsInvalid implements BrsValue, Comparable, Boxable {
    readonly kind = ValueKind.Invalid;
    literal: boolean = false;
    legacy: boolean = false;
    static readonly Instance = new BrsInvalid();
    /** `invalid` added to an array or list, which `type()` reports as `roInvalid`. */
    static readonly Legacy = Object.assign(new BrsInvalid(), { legacy: true });

    /**
     * Compares if invalid is less than another value.
     * Invalid is never less than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    lessThan(other: BrsType): BrsBoolean {
        // invalid isn't less than anything
        return BrsBoolean.False;
    }

    /**
     * Compares if invalid is greater than another value.
     * Invalid is never greater than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    greaterThan(other: BrsType): BrsBoolean {
        // but isn't greater than anything either
        return BrsBoolean.False;
    }

    /**
     * Checks if this invalid value is equal to another value.
     * @param other Value to compare against
     * @returns True if other is also invalid, false otherwise
     */
    equalTo(other: BrsType): BrsBoolean {
        if (isInvalid(other)) {
            return BrsBoolean.True;
        }
        return BrsBoolean.False;
    }

    /**
     * Gets the invalid value instance.
     * @returns BrsInvalid singleton instance
     */
    getValue() {
        return BrsInvalid.Instance;
    }

    /**
     * Converts invalid to a string representation.
     * @param parent Optional parent context (unused for invalid)
     * @returns String "invalid"
     */
    toString(parent?: BrsType) {
        return "invalid";
    }

    /**
     * Boxes this primitive invalid into a RoInvalid component.
     * @returns RoInvalid boxed representation
     */
    box() {
        return new RoInvalid();
    }
}

/**
 * Default value marking an optional argument of a built-in method as omitted, so the method can tell it apart from
 * an explicit `invalid` or an uninitialized variable. Compare by identity (`arg === omittedArg`).
 */
export const omittedArg: BrsInvalid = new BrsInvalid();

/** Internal representation of uninitialized BrightScript variables. */
export class Uninitialized implements BrsValue, Comparable {
    readonly kind = ValueKind.Uninitialized;
    static readonly Instance = new Uninitialized();

    /**
     * Compares if uninitialized is less than another value.
     * Uninitialized values are never less than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    lessThan(other: BrsType): BrsBoolean {
        // uninitialized values aren't less than anything
        return BrsBoolean.False;
    }

    /**
     * Compares if uninitialized is greater than another value.
     * Uninitialized values are never greater than any value.
     * @param other Value to compare against
     * @returns Always BrsBoolean.False
     */
    greaterThan(other: BrsType): BrsBoolean {
        // uninitialized values aren't less than anything
        return BrsBoolean.False;
    }

    /**
     * Gets the uninitialized value.
     * @returns JavaScript undefined
     */
    getValue() {
        return undefined;
    }

    /**
     * Checks if this uninitialized value is equal to another value.
     * Special case: allows comparison to the string "<uninitialized>".
     * @param other Value to compare against
     * @returns True if other is the string "<uninitialized>" (case-insensitive), false otherwise
     */
    equalTo(other: BrsType): BrsBoolean {
        if (other.kind === ValueKind.String) {
            // Allow variables to be compared to the string "<uninitialized>" to test if they've
            // been initialized
            return BrsBoolean.from(other.value === this.toString().toLowerCase());
        }

        return BrsBoolean.False;
    }

    /**
     * Converts uninitialized to a string representation.
     * @param parent Optional parent context (unused for uninitialized)
     * @returns String "<UNINITIALIZED>"
     */
    toString(parent?: BrsType) {
        return "<UNINITIALIZED>";
    }
}

/**
 * Checks if a value is invalid.
 * @param value BrightScript value to check
 * @returns True if value is invalid, false otherwise
 */
export function isInvalid(value: BrsType): boolean {
    return value.kind === ValueKind.Invalid || value instanceof RoInvalid;
}
