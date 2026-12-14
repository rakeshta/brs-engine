import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Dialog } from "./Dialog";
export declare class ProgressDialog extends Dialog {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    protected readonly minHeight: number;
    private readonly spinner;
    constructor(initializedFields?: AAMember[], name?: string);
    protected updateChildren(): void;
}
//# sourceMappingURL=ProgressDialog.d.ts.map