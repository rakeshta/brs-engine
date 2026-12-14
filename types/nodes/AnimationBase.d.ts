import { AAMember, BrsType } from "brs-engine";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
/**
 * Shared scaffolding for all SceneGraph animation nodes. Handles control-state transitions, repeat/
 * delay bookkeeping, lifecycle scheduling with `sgRoot`, and delegates rendering to subclasses via
 * `updateAnimation`.
 */
export declare abstract class AnimationBase extends Node {
    readonly defaultFields: FieldModel[];
    /** The component (`m.top`) whose script created this animation, where an unparented one resolves ids. */
    creatorScope?: Node;
    protected _state: "stopped" | "running" | "paused";
    private lastUpdateTime;
    protected elapsedTime: number;
    private delayRemaining;
    /**
     * Registers default animation fields and captures the initial delay so derived classes start with the
     * same state Roku devices expect.
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Intercepts writes to `control` so lifecycle changes flow through `handleControl` before updating the
     * stored value. All other fields defer to the base `Node` implementation.
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Centralized handler for Roku's animation control strings.
     */
    protected handleControl(control: string): void;
    /**
     * Whether this animation has finished, for a CONTAINER's completion polling.
     *
     * Containers must use this and NEVER the public `state` field. An animation with a pending
     * `delay` publishes `state = "stopped"` (device-measured) while it is still live and scheduled,
     * so polling the field makes a container treat a delayed child as already complete — stopping
     * the whole group before it ever runs.
     */
    isSettled(): boolean;
    /** Whether this animation is paused, for a container deciding what `resume` may be sent to. */
    isPaused(): boolean;
    /**
     * Whether this animation counts its own `delay` down in `tick()`.
     *
     * Leaf animations do. The container nodes override `tick()` entirely and never touch
     * `delayRemaining`, so they must not publish the delay-pending `"stopped"` state — nothing would
     * ever flip it back to `"running"` and the container would report stopped forever. (A container's
     * own `delay` is effectively ignored today: it relays `start` to its children immediately. That
     * predates this change and is unmeasured on hardware — don't infer it from here.)
     */
    protected countsOwnDelay(): boolean;
    /**
     * Stops the animation, clears elapsed time/delay, and removes it from the global scheduler.
     */
    stop(): void;
    /**
     * Called by sgRoot every frame. Updates elapsed time, applies delay logic, calls `updateAnimation`,
     * and manages repeat/stop behavior.
     */
    tick(): boolean;
    /**
     * Subclasses must implement their per-frame behavior using the eased fraction.
     */
    protected abstract updateAnimation(fraction: number): void;
    /**
     * Override to provide easing/shaping at the base layer.
     */
    protected shapeFraction(fraction: number): number;
    /**
     * Override to declare the duration (seconds) for concrete animations.
     */
    protected getDurationSeconds(): number;
    /**
     * Determines whether the animation should loop back to the start when it finishes.
     */
    protected shouldRepeat(): boolean;
    /**
     * Reads the `delay` field and normalizes it to seconds.
     */
    protected getDelaySeconds(): number;
    /**
     * Resets timing counters and transitions the animation into the running state.
     */
    protected startFromBeginning(): void;
    /**
     * Continues from a paused state without resetting elapsed time.
     */
    protected resumeFromPause(): void;
    /**
     * Pauses the animation if it is running and removes it from the scheduler queue.
     */
    protected pause(): void;
    /**
     * Immediately jumps to the final eased fraction and stops the animation.
     */
    protected finishImmediately(): void;
    /**
     * Helper to mark the animation running and enqueue it for ticking.
     */
    private enterRunningState;
    /**
     * Registers the instance with sgRoot so it receives `tick()` callbacks.
     */
    private enqueue;
    /**
     * Removes the instance from sgRoot's animation list.
     */
    private dequeue;
    /**
     * Synchronizes the public `state` field so BrightScript observers see the current lifecycle state.
     */
    protected updateStateField(state: "running" | "paused" | "stopped"): void;
}
//# sourceMappingURL=AnimationBase.d.ts.map