import { AAMember, BrsType, RoFont, BrsInvalid } from "brs-engine";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class Font extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    static readonly DrawFontCache: Map<string, RoFont>;
    private readonly defaultSize;
    private readonly resolution;
    private readonly fontRegistry;
    private systemFont;
    constructor(members?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    getUri(): string;
    getSize(): number;
    setSize(size: number): void;
    setSystemFont(font: string): boolean;
    /**
     * Resolves a font field's value to a draw font. A font field holds invalid once it is set to
     * invalid, to a name that does not resolve, or to anything that is not a Font node; a device then
     * draws no text and measures it as 0x0, so callers take their no-font path on BrsInvalid.
     */
    static drawFontOf(font: BrsType | undefined): RoFont | BrsInvalid;
    createDrawFont(): BrsInvalid | RoFont;
}
//# sourceMappingURL=Font.d.ts.map