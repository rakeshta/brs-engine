import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
/**
 * The title row at the top of a StandardDialog. Renders `primaryTitle` through a Label using the
 * dialog palette's DialogTitleColor, followed by a thin horizontal divider (a 9-patch image tinted
 * with the palette's DialogSecondaryItemColor). (Icon fields are accepted for fidelity but not yet
 * drawn.)
 */
export declare class StdDlgTitleArea extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly dividerUri;
    private readonly title;
    private readonly divider;
    private readonly dividerGap;
    private readonly dividerThickness;
    constructor(initializedFields?: AAMember[], name?: string);
    /** Positions/sizes the title + divider for the given content width and returns the total height (0 when empty). */
    layoutTitle(width: number): number;
}
//# sourceMappingURL=StdDlgTitleArea.d.ts.map