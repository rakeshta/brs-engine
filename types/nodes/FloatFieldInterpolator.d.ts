import { AAMember, BrsType } from "brs-engine";
import { Interpolator } from "./Interpolator";
import { FieldModel } from "../SGTypes";
/**
 * Performs piecewise-linear interpolation between numeric keyframes. This mirrors Roku's
 * `FloatFieldInterpolator`, emitting a `Float` value for each animation tick.
 */
export declare class FloatFieldInterpolator extends Interpolator {
    readonly interpolationFields: FieldModel[];
    constructor(members?: AAMember[], name?: string);
    /**
     * Calculates the interpolated float for the provided fraction, falling back to the nearest keyframe
     * when only a single value exists.
     */
    interpolate(fraction: number): BrsType | undefined;
}
//# sourceMappingURL=FloatFieldInterpolator.d.ts.map