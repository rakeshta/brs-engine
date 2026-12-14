import { BrsBoolean, BrsInvalid, BrsValue, ValueKind } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { Interpreter } from "../../interpreter";
export declare class RoRegex extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    private jsRegex;
    private readonly translation;
    private readonly valid;
    constructor(expression: BrsType, flags?: BrsType);
    /** Returns `false` when the pattern did not compile. */
    isValid(): boolean;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    /**
     * Transforms positional pattern replacements to javascript syntax
     * by replacing backslashes with dollar symbols
     * @param pattern Pattern to replace
     * @returns Replaced string
     */
    private parseReplacementPattern;
    /** The capture groups of a match as the pattern defines them, without the groups added by translation. */
    private userGroups;
    /** Drops the capture groups added by translation from the pieces `String.split` returns. */
    private withoutExtraGroups;
    /** Returns whether the string matched the regex or not */
    private readonly isMatch;
    /** Returns an array of matches */
    private readonly match;
    /** Returns a new string with first match replaced */
    private readonly replace;
    /** Returns a new string with all matches replaced */
    private readonly replaceAll;
    /** An roList of substrings of str that were separated by strings which match the pattern in the CreateObject call. */
    private readonly split;
    /** Returns an array of array with all matches found */
    private readonly matchAll;
}
/**
 * Creates a roRegex for CreateObject. Like the device, an invalid pattern prints an error and
 * returns invalid instead of raising a runtime error.
 */
export declare function createRegex(interpreter: Interpreter, expression: BrsType, flags: BrsType): BrsInvalid | RoRegex;
