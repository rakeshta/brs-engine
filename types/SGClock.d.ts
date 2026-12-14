/** Replaceable time source backing every render-path clock read in the SceneGraph extension. */
export interface SGClockSource {
    /** Wall-clock milliseconds (Date.now semantics). */
    now(): number;
    /** Monotonic high-resolution milliseconds (performance.now semantics). */
    perfNow(): number;
}
/**
 * The SceneGraph clock. Time-driven nodes (animations, spinners, marquees, cursor blink, seek
 * repeat, timers) read the clock through this object instead of `Date.now()`/`performance.now()`
 * so tests can substitute a deterministic source through the built bundle via `setSource` —
 * fake-timer libraries cannot reach into the bundle's captured globals.
 */
export declare const sgClock: {
    now(): number;
    perfNow(): number;
    /** Replaces the time source; call with no argument to restore the real clock. */
    setSource(replacement?: SGClockSource): void;
};
//# sourceMappingURL=SGClock.d.ts.map