import { AAMember, BrsType } from "brs-engine";
import { Interpolator } from "./Interpolator";
import { FieldModel } from "../SGTypes";
/**
 * Interpolates ARGB colors across HSV space to mimic Roku's hue-aware blending.
 * The node reads `key` (fractions) and `keyValue` (colorarray) to emit `Int32`
 * colors that downstream animations apply to their targets.
 */
export declare class ColorFieldInterpolator extends Interpolator {
    readonly interpolationFields: FieldModel[];
    constructor(members?: AAMember[], name?: string);
    /**
     * Produces an ARGB color for the provided fraction by blending between adjacent HSV keyframes.
     */
    interpolate(fraction: number): BrsType | undefined;
    /**
     * Performs hue-aware interpolation between two packed ARGB colors. Hue wrapping is handled so the
     * shortest path is taken across the color wheel.
     */
    private interpolateColor;
    /**
     * Converts a packed ARGB integer into its HSV + alpha representation.
     */
    private toHsv;
    /**
     * Converts HSV + alpha values back into a packed ARGB integer.
     */
    private fromHsv;
}
//# sourceMappingURL=ColorFieldInterpolator.d.ts.map