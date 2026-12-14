import { AAMember, BrsType, RoArray } from "brs-engine";
import { Node } from "./Node";
import { FieldModel } from "../SGTypes";
/**
 * Base class for all `FieldInterpolator` nodes. It stores keyframe metadata shared by Roku's
 * interpolator family and offers helpers for segment lookup and fraction normalization so that
 * concrete interpolators only need to focus on value-specific math.
 */
export declare abstract class Interpolator extends Node {
    readonly defaultFields: FieldModel[];
    /**
     * Registers common interpolator fields and applies any user-provided initial values.
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Calculates the value for the supplied fraction. Concrete subclasses handle the math for the
     * type they produce.
     */
    abstract interpolate(fraction: number): BrsType | undefined;
    /**
     * Given a normalized fraction, returns the surrounding keyframe indices and a local interpolation
     * parameter. This matches the behavior of Roku's Segment data structure.
     *
     * Each keyframe pairs `key[i]` (its position on the 0-1 progress axis) with `keyValue[i]` (the value
     * at that position) BY ARRAY INDEX, so the animation fraction is compared DIRECTLY against the key
     * positions — it is never remapped into the key domain. The `key` array is normally ascending, but
     * apps also express a reversed sequence with a descending array (e.g. `key="[1.0,0.0]"` with
     * `keyValue="[0,1]"` for a fade-out); handling each segment by its own direction supports both.
     */
    protected resolveSegment(fraction: number): {
        index: number;
        localT: number;
    };
    /**
     * Resolves the pair of `RoArray` keyframes surrounding `fraction` from a `keyValue` field whose
     * entries are themselves `RoArray`s (Vector2DFieldInterpolator's pairs, FloatArrayFieldInterpolator's
     * float arrays). Returns the sole keyframe directly when there is only one (held constant for any
     * fraction), or `undefined` when `keyValue` is empty/malformed.
     */
    protected resolveArrayKeyframePair(keyValue: BrsType, fraction: number): RoArray | {
        start: RoArray;
        end: RoArray;
        localT: number;
    } | undefined;
    /**
     * Returns the keyframe array in numeric form; missing or invalid data yields an empty list.
     */
    protected getKeyframes(): number[];
    /**
     * Clamps the fraction to 0-1 and optionally mirrors it when the `reverse` flag is set.
     */
    private normalizeFraction;
}
//# sourceMappingURL=Interpolator.d.ts.map