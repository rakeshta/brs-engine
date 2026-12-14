import { AAMember, Interpreter, IfDraw2D } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Group } from "./Group";
/** Releases the scratch canvases, as when the screen closes: they are scene-sized. */
export declare function releaseMaskScratch(): void;
export declare class MaskGroup extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private renderMasked;
    /** Reports the loaded mask bitmap's actual dimensions through the read-only fields. */
    private updateMaskBitmapFields;
    /**
     * Multiplies the alpha of the already-rendered offscreen bitmap by the alpha of the mask bitmap.
     * The mask is scaled by maskSize (a 0 element means "use the bitmap's actual size in that
     * dimension") and offset by maskOffset relative to the group origin. Where the transformed mask
     * does not cover the group, the nearest edge row/column of the mask is repeated (edge-clamp).
     * Only `region` of the offscreen is masked, and only it is read back by the caller.
     */
    private applyMask;
}
//# sourceMappingURL=MaskGroup.d.ts.map