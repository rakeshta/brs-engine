import { AAMember } from "brs-engine";
import { AnimationBase } from "./AnimationBase";
/**
 * Mirrors Roku's `ParallelAnimation` container. It relays control commands to each child animation so
 * they start and stop in unison while sgRoot tracks their individual progress.
 */
export declare class ParallelAnimation extends AnimationBase {
    /**
     * Registers required default fields through the base class.
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Forwards every acting `control` command to the children.
     *
     * DEVICE-MEASURED (Streaming Stick, Roku OS 15.2): a container relays the whole control
     * vocabulary, not just start/stop.
     *
     * - `finish` sets EVERY child's animated field to its final value, synchronously — matching the
     *   reference ("All animated fields will be immediately set to their final values as if the
     *   animation had completed"). Forwarding only start/stop meant a container `finish` flipped the
     *   container's own `state` and touched no field at all, because a container's `updateAnimation`
     *   is a no-op.
     * - `pause` pauses the children, and each child's own `state` reads "paused".
     * - `resume` CONTINUES from where the children paused; it does not restart them.
     *
     * `none` is deliberately absent: it is inert on a device (see AnimationBase.handleControl).
     */
    setValue(index: string, value: any, alwaysNotify?: boolean): void;
    /** This node overrides tick() and never counts its own `delay` down — see AnimationBase. */
    protected countsOwnDelay(): boolean;
    /**
     * Container nodes do not interpolate their own fields, so this method is intentionally a no-op.
     */
    protected updateAnimation(fraction: number): void;
    /**
     * Advances the container lifecycle by checking whether all child animations have stopped. When
     * configured to repeat, restarting the children happens automatically.
     */
    tick(): boolean;
    /**
     * Stops every child animation before invoking the base stop logic, matching Roku's behavior.
     */
    stop(): void;
    /**
     * Sends the provided control string to all descendant animations.
     */
    private propagateControl;
}
//# sourceMappingURL=ParallelAnimation.d.ts.map