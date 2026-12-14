import { AAMember, BrsType } from "brs-engine";
import { Interpolator } from "./Interpolator";
import { FieldModel } from "../SGTypes";
/**
 * Interpolates 2D vectors (stored as `RoArray` pairs) so animations can move nodes along a
 * path in SceneGraph space. Produces a new `RoArray` for each frame to avoid mutating inputs.
 */
export declare class Vector2DFieldInterpolator extends Interpolator {
    readonly interpolationFields: FieldModel[];
    constructor(members?: AAMember[], name?: string);
    /**
     * Generates an interpolated 2D point for the supplied fraction. Interpolated points are freshly
     * built; the single-key shortcut returns the cached array itself, because the field write that
     * consumes it copies (`Node.setValue`) and this runs every frame per animated target.
     */
    interpolate(fraction: number): BrsType | undefined;
}
//# sourceMappingURL=Vector2DFieldInterpolator.d.ts.map