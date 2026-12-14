import { AAMember, BrsType } from "brs-engine";
import { Interpolator } from "./Interpolator";
import { FieldModel } from "../SGTypes";
/**
 * Interpolates fields that hold arrays of floats, such as `Effect.borderRadius`. Each `keyValue` entry
 * is itself an array of floats; interpolation is performed piecewise, blending each entry independently
 * against its counterpart in the adjacent keyframe.
 */
export declare class FloatArrayFieldInterpolator extends Interpolator {
    readonly interpolationFields: FieldModel[];
    constructor(members?: AAMember[], name?: string);
    /**
     * Blends the two float arrays surrounding the current fraction, element by element. Keyframes with
     * mismatched array lengths are an error condition on real hardware, so the update is skipped.
     */
    interpolate(fraction: number): BrsType | undefined;
}
//# sourceMappingURL=FloatArrayFieldInterpolator.d.ts.map