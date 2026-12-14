import { AAMember } from "brs-engine";
import { AnimationBase } from "./AnimationBase";
/**
 * Implements Roku's `SequentialAnimation`, launching child animations one at a time and waiting for each
 * to stop before advancing to the next.
 */
export declare class SequentialAnimation extends AnimationBase {
    private currentChildIndex;
    /**
     * Registers required default fields through the base class.
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Intercepts `control` writes so `start` initializes the iteration cursor and `stop` cancels any active
     * child animation.
     */
    setValue(index: string, value: any, alwaysNotify?: boolean): void;
    /**
     * Fast-forwards the current child AND every child after it.
     *
     * DEVICE-MEASURED (Streaming Stick, Roku OS 15.2): finishing a sequence mid-way sets the animated
     * field of every remaining child — including ones that never ran — to its final value, matching
     * the reference ("All animated fields will be immediately set to their final values as if the
     * animation had completed"). Previously nothing was forwarded, so a sequence finished after its
     * first child left the later children's targets untouched at their authored values.
     *
     * The base `finishImmediately()` has already run `stop()` by this point, which sends `stop` to the
     * child that was running; sending `finish` afterwards still lands its target on the final value,
     * because `finishImmediately` applies fraction 1 regardless of the child's current state.
     *
     * A sequence that was never started has no cursor (-1); it finishes from the first child, which is
     * the reading consistent with "all animated fields".
     */
    private finishRemaining;
    /** Relays a control command to a single child by index, when that index addresses one. */
    private forwardToChild;
    /**
     * Starts the current child animation or loops/restarts the sequence once every child has completed.
     */
    private playNext;
    /**
     * Issues a stop command to the child at the current index if one is active.
     */
    private stopCurrent;
    /**
     * Advances the sequential controller by monitoring the active child's state and starting the next
     * animation when appropriate. Handles empty child lists gracefully.
     */
    tick(): boolean;
    /**
     * Stops whatever child is running, resets the cursor, and defers to the base implementation for the
     * standard lifecycle cleanup.
     */
    stop(): void;
    /** This node overrides tick() and never counts its own `delay` down — see AnimationBase. */
    protected countsOwnDelay(): boolean;
    /**
     * SequentialAnimation does not animate its own fields, so this remains a no-op.
     */
    protected updateAnimation(fraction: number): void;
}
//# sourceMappingURL=SequentialAnimation.d.ts.map