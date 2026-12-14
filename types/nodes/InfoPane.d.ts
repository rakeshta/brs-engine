import { AAMember, BrsType, IfDraw2D, Interpreter } from "brs-engine";
import { Group } from "./Group";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class InfoPane extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly background;
    private readonly infoLabel;
    private readonly bulletLabel;
    private readonly secondaryLabel;
    private readonly paddingX;
    private readonly paddingY;
    private readonly gap;
    private readonly defaultWidth;
    private readonly minHeight;
    private readonly fontSize;
    private readonly lineSpacing;
    private readonly bulletLineSpacing;
    private readonly backgroundUri;
    private readonly layoutFields;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private updateLayout;
    private prepareAndMeasure;
    private resolveWidth;
    private getNumericField;
    private getBooleanField;
    private getTextField;
    private getBulletLines;
    private formatBulletText;
    private updateLabelWidth;
    private createContentLabel;
    private getBlockHeight;
}
//# sourceMappingURL=InfoPane.d.ts.map