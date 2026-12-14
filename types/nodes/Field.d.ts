import { BrsString, BrsType, RoArray, RoMessagePort, Callable, Interpreter } from "brs-engine";
import { Node } from "./Node";
import { BrsCallback, FieldKind } from "../SGTypes";
export declare class Field {
    private readonly name;
    private value;
    private readonly type;
    private readonly alwaysNotify;
    private readonly system;
    private hidden;
    private valueRef;
    private permanentObservers?;
    private unscopedObservers?;
    private scopedObservers?;
    /** True while this field's observers are dispatching, to break re-entrant cascades. */
    private notifying;
    /** Depth of Callable observers currently executing on this thread. */
    private static observerDepth;
    /**
     * >0 while a component's `init()` is running (the `init` hierarchy walk in `initializeNode`).
     * Focus emissions raised during `init` must defer until the OUTERMOST init unwinds — on Roku a
     * `setFocus(true)` in `init()` dispatches its `focusedChild` observers from the message loop
     * after `init` returns, so an observer registered LATER in the same `init` still catches it.
     * Nests: a component's `init` can create/append child components (their own `init` runs
     * reentrantly), so the queue drains only when this returns to 0.
     */
    private static initDepth;
    /**
     * >0 while `Node.setNodeFocus`/`restoreFocusChainOnAttach` is writing `focusedChild` down the
     * ancestor chain. Combined with `initDepth`, this defers ONLY the init-time focus notifications;
     * a focus change outside `init` (normal navigation, or reentrant from inside an observer) is
     * unaffected and still dispatches synchronously.
     */
    private static focusEmissionDepth;
    /**
     * Fields whose focus-chain notification was raised during a component's init() and deferred.
     * The observer that reacts is often registered LATER in the same init (after the setFocus call),
     * so we can't queue a specific callback at emission time — instead we remember the FIELD and
     * re-run notifyObservers() at the outermost init unwind, reading whatever observers exist by then
     * (matching Roku dispatching focus notifications from the message loop after init returns).
     * A Set coalesces repeated writes to one final notification per field, in insertion order.
     */
    private static readonly pendingInitFocusFields;
    /**
     * Callbacks to run once, after the outermost construction unwinds and no observer dispatch is
     * in progress — a generic sibling of `pendingInitFocusFields`, deliberately kept separate from
     * it. `Field` doesn't know or care what a callback does; used by `AnimatedImage.ts` to replay
     * construction-time `state` transitions as separate observer notifications (matching a real,
     * asynchronous device's timing) instead of the focus mechanism's coalesce-to-one-value
     * semantics, which would be wrong for a value with more than two meaningful states.
     */
    private static readonly pendingConstructionCallbacks;
    /** Callbacks queued with `runOnMessageLoop`. */
    private static readonly messageLoopCallbacks;
    /** True when deferred work may be dispatched: not mid-init, not inside another observer. */
    private static canDeliverDeferred;
    /** How many observers are running on this thread: app code a node's own handler may have raised. */
    static currentObserverDepth(): number;
    /** True while inside a component's `init()` hierarchy walk (construction). */
    static isConstructing(): boolean;
    /**
     * Queues a callback to run once, after the outermost construction and observer dispatch unwind
     * (same trigger condition as `deliverPendingInitFocus`).
     */
    static runAfterConstruction(callback: () => void): void;
    /**
     * Sibling of `deliverPendingInitFocus`, called from the same tick site. Cheap no-op unless
     * there is pending work and it is safe to dispatch (not mid-init, not inside another observer).
     */
    static deliverPendingConstructionCallbacks(): void;
    /**
     * Queues a callback to run from this thread's message loop (a `wait()`/`GetMessage` pass, via the
     * extension's `onMessageLoop` hook), after the code that queued it has returned. For a node whose
     * operation completes asynchronously on a device, so its result must not be published (nor its
     * observers run) inside the field write that started it — see `ChannelStore.publish`. Unlike the
     * construction queue this is never drained from `tick`: a statement boundary is not a message-loop
     * boundary (`onKeyEvent`, a `callFunc`'d function, `Main` or a Task body keep running).
     */
    static runOnMessageLoop(callback: () => void): void;
    /**
     * Runs the callbacks queued with `runOnMessageLoop` before this call (a chained command waits for
     * the next pass), one at a time (one that throws leaves the rest queued).
     * @returns True if any callback ran.
     */
    static deliverMessageLoopCallbacks(): boolean;
    /** Marks entry into a component's `init()` (the init hierarchy walk). */
    static enterInit(): void;
    /** Marks exit from a component's `init()`. The pending focus notifications are NOT dispatched
     * here — they are delivered from the next message-loop iteration (see deliverPendingInitFocus),
     * matching Roku, where a `setFocus` in init() fires its observers from the message loop after
     * init returns rather than synchronously at the end of init. */
    static exitInit(): void;
    /**
     * Delivers focus notifications deferred during init(), from the message loop (the extension
     * `tick` hook) once the outermost init has fully unwound. Called on every tick; it is a cheap
     * no-op unless there is pending work and it is safe to dispatch (not mid-init, not inside another
     * observer).
     */
    static deliverPendingInitFocus(): void;
    /**
     * Re-notifies the fields whose focus-chain notification was deferred during init(). Runs each
     * field's observers synchronously (they were never dispatched during init), draining in
     * insertion order and picking up any fields a handler defers in turn, until quiescent.
     */
    private static drainInitFocus;
    /** Marks entry into a focus-chain emission (`focusedChild` writes in setNodeFocus/attach). */
    static enterFocusEmission(): void;
    /** Marks exit from a focus-chain emission. */
    static exitFocusEmission(): void;
    /**
     * Set once any `inheritParentTransform` field holds false, cleared only between app runs, so the render path
     * reads that field on every node only after some node has detached (`Group.isTransformDetached`).
     */
    static transformDetachUsed: boolean;
    /** Resets deferred-dispatch state between app runs so nothing leaks across setups. */
    static resetDispatch(): void;
    constructor(name: string | undefined, value: BrsType, type: FieldKind, alwaysNotify?: boolean, system?: boolean, hidden?: boolean, valueRef?: boolean);
    toString(parent?: BrsType): string;
    /**
     * Returns whether or not the field is "hidden".
     *
     * The reason for this is that some fields (content metadata fields) are
     * by default "hidden". This means they are accessible on the
     * node without an access error, but they don't show up when you print the node.
     */
    isHidden(): boolean;
    setHidden(isHidden: boolean): void;
    isSystem(): boolean;
    isAlwaysNotify(): boolean;
    /**
     * True if this field currently has any observer registered, local (see `isObserved`) or a
     * cross-thread port observer. Used by nodes like `AnimatedImage`/`Poster` to decide whether a
     * construction-time transition needs deferring: if an observer already exists (e.g.
     * `observeField` called before a direct field write, still within the same `init()` — the
     * "preload and swap" pattern), Roku's set-then-read-back contract requires synchronous dispatch
     * regardless of `Field.isConstructing()`; deferral is only for the case where none could
     * possibly exist yet (an XML attribute applied to a node during its own construction).
     */
    hasObservers(): boolean;
    isValueRef(): boolean;
    getName(): string;
    /**
     * Builds an independent Field with this one's metadata and value — every attribute travels by
     * construction, so a newly added one cannot silently vanish from a copy the way hand-passing the
     * 7 positional constructor arguments dropped `valueRef`. A container value is copied so the new
     * Field owns its storage (a by-ref field would otherwise hand the same AA to both
     * `orig.getRef()` and `clone.getRef()`). NOT carried: `container` and the observer collections.
     * @returns An independent Field with this field's name, type, flags and value.
     */
    copy(): Field;
    /**
     * Node this field belongs to, recorded the first time the owning node writes it.
     *
     * A `Field` is otherwise anonymous — it knows its name and value but not who holds it — which
     * is fine for local notification (the observer callbacks carry the node) but not for
     * cross-thread delivery, where the fan-out needs the owner's `syncType` and address. See
     * `ContentNode.notifyParentFields`, the one notification path that starts from a field rather
     * than from a node.
     */
    private container?;
    /**
     * Records the node that holds this field. First writer wins, so a field shared through an
     * alias keeps the node that originally defined it.
     * @param node Node holding this field.
     */
    setContainer(node: Node): void;
    /** Returns the node holding this field, when known. */
    getContainer(): Node | undefined;
    getType(): FieldKind;
    getValue(unhide?: boolean): BrsType;
    setValue(value: BrsType, notify?: boolean, byRef?: boolean): boolean;
    /**
     * Dispatches this field's observers synchronously (depth-first), matching Roku's
     * observer semantics. If an observer mutates other fields whose observers cascade back
     * to this same field while it is still dispatching, the re-entrant notification is
     * suppressed. This preserves ordering and sequential re-notifications (e.g. a field
     * legitimately notified twice within one cascade) while breaking the cyclic ContentNode
     * parentField cascades that overflowed the call stack (#904).
     */
    notifyObservers(): void;
    private dispatchObservers;
    canAcceptValue(value: BrsType): boolean;
    addObserver(mode: "permanent" | "unscoped" | "scoped", interpreter: Interpreter, observer: Callable | RoMessagePort, target: Node, fieldName: BrsString, infoFields?: RoArray): void;
    /**
     * The live port observers `scope` registered on this field (see `isPortObserved`).
     * @param scope Node that registered them.
     */
    getObserversWithPort(scope: Node): BrsCallback[];
    removeUnscopedObservers(): void;
    removeScopedObservers(scope: Node): void;
    clearObservers(): void;
    isObserved(): boolean;
    /**
     * Whether `scope` observes this field through a port.
     *
     * The `hostNode` match matters: an unscoped observer used to answer true for *every* scope, so
     * callers picking cross-thread fan-out targets delivered each update to every active task. The
     * node that registered the observer is recorded on the callback, so attribution is exact — and
     * for a Task that registered in `init()` (on the render thread, never via rendezvous) this is the
     * only record that it is waiting.
     * @param scope Node to test for port observation.
     */
    isPortObserved(scope: Node): boolean;
    /**
     * Task threads that observe this field through an `roMessagePort`.
     *
     * A port cannot cross a thread boundary: `observeField(field, port)` from a task rendezvouses
     * the call here and the port is rebuilt as a fresh, empty one, while the task's real port is
     * registered only on its own copy. So the render side cannot tell *which* thread is waiting by
     * looking at its observer list — and `isPortObserved` answers true for any scope once a single
     * unscoped port observer exists, which would broadcast every update to every task. Recording
     * the originating thread id makes the fan-out exact.
     */
    private remotePortObservers?;
    /**
     * Registers a task thread as a port observer of this field.
     * @param threadId Task thread that called observeField with a port.
     */
    addRemotePortObserver(threadId: number): void;
    /**
     * Removes a task thread's port observation of this field.
     * @param threadId Task thread that called unobserveField.
     */
    removeRemotePortObserver(threadId: number): void;
    /**
     * Checks whether a task thread observes this field through a port.
     * @param threadId Task thread to test.
     */
    hasRemotePortObserver(threadId: number): boolean;
    /** Raises `transformDetachUsed` when this is an `inheritParentTransform` field set to false. */
    private noteTransformDetach;
    private convertValue;
    private convertNumber;
    private convertRect2D;
    /** Stores each number in an int/float/time array as that array's element type, as a device does. */
    private convertNumberArray;
    private convertVector2D;
    private convertVector2DArray;
    /**
     * Normalizes a `colorarray` so every element is stored as a packed `0xRRGGBBAA` integer.
     *
     * BrightScript apps routinely build color lists as hex STRINGS (e.g. an interpolator's
     * `keyValue = [colorBlack + alpha60, colorBackgroundPrimary]`). Without this conversion the
     * strings were stored verbatim, and consumers that do bitwise math on them (e.g.
     * ColorFieldInterpolator's HSV blend, ArrayGrid.resolveColor) relied on JS `ToNumber`
     * coercion instead: a 6-digit `"0x0D1117"` became `0x000D1117`, shifting every lane one byte
     * right so the intended blue became the alpha (0x17, ~9% opaque) and the color was drawn
     * nearly invisible. `convertHexColor` applies the implicit `FF` alpha a device assumes for a
     * 6-digit color, and accepts the `#`/`0x`/`&h` prefixes interchangeably — matching the scalar
     * `color` path (Group.setValue) and the XML attribute path (NodeFactory.parseColorArray).
     */
    private convertColorArray;
    /**
     * Tells whether writing `value` would leave this field as it is.
     * @param value Value about to be written.
     * @returns True if the field already holds an equal value.
     */
    holds(value: BrsType): boolean;
    private isEqual;
    private executeCallbacks;
    /** Builds the event delivered to an observer, snapshotting the field value and info fields. */
    private buildEvent;
    /** Runs a single Callable observer callback with the caller's host node / m scope restored. */
    private invoke;
    /**
     * Decides whether an observer callback receives the event as its argument.
     *
     * Device-measured on Roku OS 15.2: an observer registered by name is invoked with the event
     * ONLY when it declares exactly ONE parameter whose declared type accepts an object. There is
     * no coercion, and no partial binding — a callback declaring more than one parameter never
     * receives the event, even when the extra parameters are optional and the first one is
     * `as object`. A default on the single parameter is irrelevant: it still receives the event.
     *
     * When this returns undefined the caller falls back to a zero-argument call, which succeeds
     * only when no parameter is required; otherwise the callback is not invoked at all (silently,
     * as on device).
     *
     * @param observer the callable registered as the observer
     * @param event the event to be delivered
     * @returns the satisfied signature when the event is to be passed, otherwise undefined
     */
    private static satisfiedByEvent;
    private invokeCallable;
}
/**
 * Commits a value via `commit` immediately — except while construction is in progress and the
 * field has no observer yet, when each value is queued instead and replayed as separate,
 * normally-dispatched `commit` calls once construction unwinds. For a node whose synchronous load
 * finishes before the owning component's `init()` can attach an observer (a real device's async
 * load would still be in progress at that point) — see `AnimatedImage.setState`/
 * `Poster.setLoadStatus`, which share this exact construction-vs-`init()` timing gap.
 *
 * The field is left at its last real value while queued (never pre-committed via `commit`):
 * `Field.setValue` only notifies on an actual change, so pre-committing ahead of the replay would
 * make the replay's own write a no-op.
 */
export declare class DeferredFieldWrites {
    private readonly resolveField;
    private readonly commit;
    private pending;
    constructor(resolveField: () => Field | undefined, commit: (value: string) => void);
    set(value: string): void;
    private flush;
}
//# sourceMappingURL=Field.d.ts.map