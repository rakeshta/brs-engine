import { Callable } from "..";
import { BrsComponent } from "../components/BrsComponent";
/**
 * BrightScript Interface ifToStr
 * https://developer.roku.com/docs/references/brightscript/interfaces/iftostr.md
 */
export declare class IfToStr {
    private readonly component;
    private readonly defaultFormat?;
    private readonly defaultRegEx?;
    constructor(value: BrsComponent, format?: string | RegExp);
    /** Returns the object's value formatted as a string according to the specified printf-like format string. */
    readonly toStr: Callable;
}
/**
 * Rejects the conversions and flag the sprintf library accepts but a device does not: `%a`, `%A`, `%i`, `%u` and `#`.
 * @param format the format string.
 * @throws an `Error` with an "unsupported placeholder" message.
 */
export declare function checkFormatSpecifiers(format: string): void;
