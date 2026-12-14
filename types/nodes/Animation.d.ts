import { AAMember, BrsType } from "brs-engine";
import { AnimationBase } from "./AnimationBase";
import { FieldKind } from "../SGTypes";
/**
 * SceneGraph implementation of Roku's `Animation` node. It orchestrates a set of child
 * interpolators, evaluates their values for the current eased fraction, and writes the
 * interpolated results into target fields. Targets are resolved relative to the nearest
 * non-animation ancestor so that identical IDs in separate components do not collide.
 * Optional animations are auto-skipped when the host advertises `skip_optional_animations`.
 */
export declare class Animation extends AnimationBase {
    private readonly targetCache;
    private readonly warnedDescriptors;
    private readonly animationFields;
    /**
     * Registers animation-specific default fields and evaluates whether the instance should be skipped
     * based on host-provided feature flags.
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Handles writes to animation fields, guarding the internal `willBeSkipped` flag and recomputing skip
     * decisions whenever the optional flag toggles.
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Applies Roku's optional animation semantics: optional animations short-circuit when hosts request
     * skipping them, otherwise defer to the base class for the standard control lifecycle.
     */
    protected handleControl(control: string): void;
    /**
     * Steps through child interpolators, asking each to calculate its value for the current fraction and
     * applying the result to the resolved target node field.
     */
    protected updateAnimation(fraction: number): void;
    /**
     * Shapes the raw animation fraction using Roku's supported ease functions.
     */
    protected shapeFraction(fraction: number): number;
    /**
     * Returns the animation duration (in seconds) or 0 for instantaneous animations.
     */
    protected getDurationSeconds(): number;
    /**
     * Maps a normalized fraction through the requested easing curve. Piecewise easing reads this node's
     * ease-in/out percentages; every other Roku ease name is shared through `applyEase`.
     */
    private applyEaseFunction;
    /**
     * Implements Roku's piecewise easing where the ease-in and ease-out percentages carve out quadratic
     * regions at the beginning and end of the animation curve.
     */
    private applyPiecewiseEase;
    /**
     * Normalizes percentage-style field values to the 0-1 range, falling back to Roku's documented defaults
     * whenever the value is missing or invalid.
     */
    private clampPercent;
    /**
     * Reads the requested easing name and falls back to `outCubic` when the field is unset or empty.
     */
    private getEaseFunction;
    /**
     * Updates the cached `willBeSkipped` field to reflect the current optional/feature-flag state.
     */
    private refreshWillBeSkipped;
    /**
     * Determines whether the animation should be skipped based on the optional flag and device features.
     * Optionally writes the derived value back into the `willBeSkipped` field.
     */
    private computeSkipDecision;
    /**
     * Writes the derived skip value into the internal `willBeSkipped` field so BrightScript observers can
     * react just like they would on-device.
     */
    private setWillBeSkippedFlag;
    /**
     * Simulates Roku's behavior for skipped animations: briefly enter the running state, fast-forward to
     * the final eased fraction, and immediately stop.
     */
    private playSkippedAnimation;
    /**
     * Parses an interpolator's `fieldToInterp` descriptor and resolves a cached binding to a node and
     * field. Bindings are scoped to the closest non-animation ancestor to prevent cross-component clashes.
     */
    private resolveTarget;
    /**
     * Reports a device-format `Failed to update interpolator field` warning for an invalid
     * `fieldToInterp` descriptor, deduplicated per interpolator so a value re-checked every tick
     * doesn't reprint the same warning every frame.
     */
    private warnInvalidDescriptor;
    /**
     * Helper that searches for a node ID starting at the animation's scoped root. Returns `undefined`
     * when the ID cannot be resolved within that subtree.
     */
    private findTargetNode;
    /**
     * Walks up the parent chain until the traversal exits nested animation containers. The resulting node
     * becomes the scope root for resolving `findNodeById` lookups.
     */
    private getSearchRoot;
}
//# sourceMappingURL=Animation.d.ts.map