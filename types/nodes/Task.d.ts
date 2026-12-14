import { AAMember, Interpreter, BrsEvent, BrsType, SharedObject, ThreadUpdate, SyncType, RoAssociativeArray, RoMessagePort } from "brs-engine";
import { FieldKind, FieldModel, MethodCallPayload } from "../SGTypes";
import { Node } from "./Node";
import type { Field } from "..";
/**
 * Countdown for a blocking rendezvous wait, measured against the render thread's liveness rather
 * than wall time.
 *
 * Incoming requests are only served when the render thread reaches its message loop
 * (`sgRoot.processTasks`), so app code that runs for longer than the timeout inside a single
 * callback — a screen building hundreds of components, say — would otherwise fail a request the
 * render thread has not had a chance to answer yet. The countdown therefore restarts whenever the
 * render thread's heartbeat advances, and only expires when the render thread stops executing
 * BrightScript altogether: dead, or blocked waiting on this thread. That is the deadlock the
 * timeout exists to report; a busy render thread is a device-faithful wait, not a failure.
 * @param timeoutMs Milliseconds of render-thread silence tolerated before the wait fails.
 * @param label Describes the pending rendezvous for the one-shot "still waiting" warning.
 * @param waiter Describes who is waiting, for the one-shot warning. Defaults to the render thread.
 * @returns A countdown exposing the remaining time and a restart for uncounted pauses.
 */
export declare function rendezvousDeadline(timeoutMs: number, label: () => string, waiter?: string): {
    /**
     * @returns Milliseconds left before the wait fails; positive while the render thread runs.
     */
    remaining(): number;
    /** Restarts the countdown, for time that must not be counted (e.g. a debug session). */
    restart(): void;
};
/**
 * SceneGraph `Task` node implementation responsible for executing BrightScript in a worker thread.
 * Manages control/state fields, SharedArrayBuffer message passing, and thread synchronization.
 */
export declare class Task extends Node {
    readonly name: string;
    /** Built-in Task fields defined by Roku (control/state/functionName). */
    readonly defaultFields: FieldModel[];
    /** Shared buffer used to communicate updates between host and task thread (via the broker). */
    private taskBuffer?;
    /**
     * Dedicated buffer carrying rendezvous responses directly between the render thread (writer) and
     * this Task thread (reader), bypassing the main-thread broker. Allocated on the render-thread
     * instance when the task activates.
     */
    private directBuffer?;
    /**
     * Render-side write handle for the dedicated fan-out buffer (render → this task) used to deliver
     * observed-field updates directly. Present only on the render-thread instance.
     */
    private fanoutBuffer?;
    /**
     * Render-side queue of pending fan-out updates for this task, flushed synchronously into
     * `fanoutBuffer` during `processTasks` (the render thread can't rely on async writes — it
     * busy-waits for FPS and doesn't yield its event loop mid-frame).
     */
    private readonly fanoutQueue;
    /**
     * Task thread: items of the last loaded fan-out batch not applied yet, consumed from
     * `pendingFanoutHead` on (see `processThreadUpdate`).
     */
    private pendingFanout;
    private pendingFanoutHead;
    /**
     * Render thread: the ports handed to the task thread by the latest launch. They are detached
     * here, but their observer registrations still mark the fields the running task waits on; a
     * re-run launched from the port-less clone of `m` hands over none.
     */
    private launchedPorts?;
    /** Task thread: a fan-out batch is being applied (see `processThreadUpdate`). */
    private applyingFanout;
    /**
     * Dedicated buffer carrying replies from this Task thread back to a `callFunc` request
     * initiated by whichever thread manages it (typically render — see `requestTaskMethodCall`).
     * The request itself travels over `fanoutBuffer`/`fanoutQueue` (the only channel a Task polls
     * during normal execution, not just while blocked in its own outgoing wait); the reply can't
     * reuse `directBuffer` because a nested task→render rendezvous served while handling the call
     * (e.g. a `m.global` read) could be in flight on it at the same time, in the opposite direction.
     */
    private callBackBuffer?;
    /**
     * Replies read by a `waitForCallReply` they weren't for, kept for the wait they belong to. The
     * render thread serves other threads while it waits on this task, and one of them can call this
     * task again: the nested wait then reads the reply the outer wait is blocked on.
     */
    private readonly strayReplies;
    /**
     * Frozen snapshot of this Task's own `m`, set by `captureCallFuncSnapshot()` — see
     * `.claude/docs/threading-and-rendezvous.md`.
     */
    private callFuncM?;
    /** One-shot signal consumed by `consumeCallFuncMOverride()`. */
    private useCallFuncSnapshot;
    /** Thread identifier assigned by sgRoot once scheduled. */
    threadId: number;
    /** Indicates the task is currently marked as active (control = run). */
    active: boolean;
    /** Whether the task has started execution at least once. */
    started: boolean;
    /** True when this instance runs on a dedicated worker thread. */
    inThread: boolean;
    /** When the task last stopped (performance.now()), or undefined while it has not. */
    stoppedAt?: number;
    /** True when this instance is a copy of a Task node from another thread, not one created here. */
    readonly copied: boolean;
    /** On a copy, the thread that launched the Task, which feeds the Task's own thread its fields. */
    servedBy?: number;
    /** Incrementing identifier for rendezvous acknowledgements. */
    private syncRequestId;
    /** Tracks acknowledgements completed by the main thread. */
    private readonly completedAcks;
    /**
     * Request ids of rendezvous field *reads* still awaiting a response.
     *
     * The owner answers a `get` with an update whose action is `set`, so the reply travels the same
     * path as a genuine push and used to be applied with notification — making a read of a field
     * indistinguishable from a change to it, and firing the reader's own observers. That is never
     * right (a read fires nothing on a device) and it is actively destructive for a port observer:
     * an AA- or array-valued field always compares unequal (`RoAssociativeArray.equalTo` is
     * unconditionally false), so *every* read pushed a phantom event onto the port. An app driving a
     * dispatch loop off such a port sees completions that never happened.
     */
    private readonly pendingReads;
    /**
     * Creates a Task node, registering default and initial fields.
     * @param members AA members originating from XML component instantiation.
     * @param name Specific component type name (defaults to `Task`).
     */
    constructor(members?: AAMember[], name?: string);
    /**
     * Overrides `Node.setValue` to add control/state synchronization semantics.
     * @param index Field name being updated.
     * @param value New BrightScript value.
     * @param alwaysNotify Whether observers should always be notified.
     * @param kind Optional explicit field kind.
     * @param sync When false skips sending thread updates back to the main thread.
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    /**
     * A Task a Task thread started keeps its fields on that thread, which feeds the Task's own, even
     * once a hand-off through a field (`m.top.writer = m.writer`) re-owned the node to render.
     * @returns True if the node is owned by another thread and we are in a task thread.
     */
    shouldRendezvous(): boolean;
    /**
     * A Task thread's writes to its own Task node always reach the thread that launched it.
     * @param field Field that was written.
     * @returns True if the write must be synced.
     */
    protected syncsSameValue(field: Field): boolean;
    /**
     * The thread that launched this Task and feeds the Task's own thread its field changes.
     * @returns The thread id, or undefined while the Task has not been launched.
     */
    getServerThread(): number | undefined;
    /**
     * Sends a field change made on a copy of this Task to the thread that launched it. A hand-off
     * (`m.top.writer = m.writer`) leaves render a copy of a Task an agent thread runs, and render
     * reaches that thread only through the agent's channel.
     * @param key Field name that changed.
     * @param value The field's new value.
     * @param from Thread the change came from, which already has it.
     * @returns True if the change was forwarded.
     */
    forwardToServer(key: string, value: BrsType, from?: number): boolean;
    /**
     * Handles control field updates, toggling thread state and mirroring Roku behavior.
     * @param field Control field instance to mutate.
     * @param control Lowercase control command (`run`, `stop`, etc.).
     * @param sync When true sends updates to the owning thread.
     */
    private setControlField;
    /**
     * Sends a `control` write made on a copy of a Task run by another thread to that thread, which runs
     * or stops its own instance; acting on the copy would launch a duplicate, or nothing at all.
     * @param control Lowercase control command.
     * @returns True if the write was forwarded.
     */
    private forwardControl;
    /**
     * Handles a request from a worker thread to retrieve a field value from the main thread.
     * @param node The node (or Global/Scene) being queried.
     * @param update The thread update request containing the field key.
     */
    private handleGetFieldRequest;
    /**
     * Waits for an acknowledgement from the main thread for a specific field update.
     * @param update The thread update request containing the field key and request ID.
     * @param timeoutMs Time to wait in milliseconds (default 10000).
     * @returns True if acknowledgement was received, false on timeout.
     */
    private waitForFieldAck;
    /**
     * Builds the runtime error raised when a rendezvous is not served within the configured timeout.
     * The countdown tracks the render thread's heartbeat (see {@link rendezvousDeadline}), so this
     * only fires once the render thread has stopped executing BrightScript altogether — never merely
     * because it is slow. On a real device that corresponds to a blocked render thread, which
     * terminates the app; here it surfaces as an `ExecutionTimeout` runtime error instead of silently
     * returning `invalid`.
     * @param action Rendezvous action that timed out (`get`, `set`, or `call`).
     * @param type Sync type domain of the target node.
     * @param key Field or method name involved in the rendezvous.
     * @returns A RuntimeError carrying the ExecutionTimeout errno and a descriptive message.
     */
    private rendezvousTimeoutError;
    /**
     * Marks the task as active and registers it with sgRoot if not already done.
     */
    private activateTask;
    /**
     * Allocates the dedicated render→task rendezvous buffers (direct response + observed-field
     * fan-out + callFunc reply) so the render thread delivers them straight to the Task thread
     * without a main-thread relay hop. Idempotent and render-thread only.
     */
    private ensureDirectBuffers;
    /**
     * Marks the task as inactive and notifies the main thread to stop execution.
     */
    private deactivateTask;
    /**
     * Sends a fire-and-forget roRenderThreadQueue message to the render thread (non-blocking, unlike
     * a rendezvous). Used by `RoRenderThreadQueue.PostMessage`/`CopyMessage` from a Task thread. The
     * render thread routes it to its queue singleton by message id, so no node address is needed;
     * the (otherwise unused) `address` field carries the posting function name for `msgInfo.function`.
     * @param messageId Channel id the message was posted to.
     * @param value Serialized message payload.
     * @param fn Name of the BrightScript function that posted the message.
     */
    postRenderQueueMessage(messageId: string, value: any, fn?: string): void;
    /**
     * Sends a stop command to the worker thread to terminate execution.
     */
    stopTask(): void;
    /**
     * Initializes the shared buffer wrapper from a raw SharedArrayBuffer.
     * @param data Buffer supplied by the scheduler for inter-thread messaging.
     */
    setTaskBuffer(data: SharedArrayBuffer): void;
    /**
     * Initializes the dedicated direct-response buffer on the Task thread (Phase 3a).
     * @param data Buffer the render thread writes rendezvous responses into.
     */
    setDirectBuffer(data: SharedArrayBuffer): void;
    /**
     * Initializes the dedicated callFunc-reply buffer on the Task thread.
     * @param data Buffer this thread writes `callFunc` replies into, for the managing thread
     *   (typically render) that called `requestTaskMethodCall` to read.
     */
    setCallBackBuffer(data: SharedArrayBuffer): void;
    /**
     * Synchronizes a field change back to the owning thread when applicable.
     * @param key Field name to synchronize.
     * @param fieldValue The new value of the field being synchronized.
     * @param type The sync type domain (e.g. "task") for the update message.
     * @param address The address of the node for the update message (defaults to this node's address).
     */
    syncRemoteField(key: string, fieldValue: BrsType, type?: SyncType, address?: string): void;
    /**
     * Flushes queued fan-out updates into the dedicated buffer (render thread only). Writes are
     * synchronous and non-blocking: whenever the single slot is free, consecutive `set` updates are
     * packed into one `{ batch }` payload (bounded by `FANOUT_BATCH_MAX`/`FANOUT_BATCH_MAX_BYTES`),
     * leaving the rest queued for the next render pass so a slow task can never stall the render
     * thread. Batching matters because each slot hand-off costs a render-loop round trip. Other
     * actions (a `callFunc` request) still travel alone.
     *
     * Nothing is handed over until the task has launched: a write between activation and launch is
     * also swept into the launch replay, and `dropFanoutCoveredByReplay` can only discard the fan-out
     * copy while it is still queued. `processTasks` flushes right after `checkTaskRun` launches.
     */
    flushFanout(): void;
    /**
     * Requests a field value from the task thread using the rendezvous mechanism.
     * Blocks until the value is received or timeout occurs.
     * @param type The sync type domain (e.g. "task").
     * @param address The address of the node.
     * @param fieldName The field to retrieve.
     * @param timeoutMs Timeout in milliseconds.
     * @returns True if the value was successfully retrieved.
     */
    requestFieldValue(type: SyncType, address: string, fieldName: string, timeoutMs?: number): boolean;
    /**
     * Shared blocking wait for a method-call reply, used by `requestMethodCall` and
     * `requestTaskMethodCall`.
     * @param rdzCtx Rendezvous tracking context from the caller's `beginRendezvous`.
     * @param responseBuffer Buffer this thread polls for the reply.
     * @param requestId Id the caller's request was tagged with; only a reply carrying it resolves.
     * @param type The sync type domain (for logging/timeout messages only).
     * @param methodName The method name that was called (for logging/timeout messages only).
     * @param timeoutMs Timeout in milliseconds.
     * @param waiter Describes who this thread is waiting on, for the "still waiting" warning.
     * @param pumpTasks Whether to call `sgRoot.processTasks()` every iteration before polling.
     * @returns The method return value, or undefined on a `nil` reply.
     * @throws {@link rendezvousTimeoutError} if no matching reply arrives before the deadline.
     */
    private waitForCallReply;
    /**
     * Reads the next reply off `responseBuffer` for `waitForCallReply`, keeping one meant for
     * another wait in `strayReplies`.
     * @param responseBuffer Buffer the reply arrives on.
     * @param requestId Id of the request being waited on.
     * @returns The `resp`/`nil` reply to `requestId`, once it has arrived.
     */
    private takeCallReply;
    /**
     * Requests a method call on the task thread (or from task to main) using rendezvous.
     * Blocks until the return value is received or timeout occurs.
     * @param type The sync type domain.
     * @param address The address of the target node.
     * @param methodName The method name to call.
     * @param payload Optional arguments and context for the call.
     * @param timeoutMs Timeout in milliseconds.
     * @returns The method return value or undefined on error/timeout.
     */
    requestMethodCall(type: SyncType, address: string, methodName: string, payload?: MethodCallPayload, timeoutMs?: number): BrsType | undefined;
    /**
     * A Task's callable interface functions always run on its own worker thread, regardless of
     * which thread built/owns the node's fields — see `Node.callFuncThread`.
     * @returns This task's thread id when active and scheduled, otherwise undefined (falls back to
     *   ordinary owner-based routing — correctly so for a reconstructed copy of a *foreign* Task
     *   reached via `m.global`/a field, since `active`/`threadId` are never serialized cross-thread).
     */
    protected callFuncThread(): number | undefined;
    /**
     * Captures this Task's `callFuncM` snapshot. Call exactly once, on the task thread itself,
     * right after `init()` completes and before the task function begins running — see
     * `.claude/docs/threading-and-rendezvous.md`. No-op when this Task has no callable interface
     * functions, since `callFunction` can never dispatch to it.
     */
    captureCallFuncSnapshot(): void;
    /**
     * Consumes the one-shot `useCallFuncSnapshot` signal `handleMethodCallRequest` sets
     * immediately before dispatching a render-initiated `callFunc` on this thread.
     * @returns The frozen `callFuncM` snapshot when the signal is set, otherwise undefined (use
     *   the live `this.m`, e.g. for a Task calling `callFunc` on itself directly).
     */
    protected consumeCallFuncMOverride(): RoAssociativeArray | undefined;
    /**
     * Requests a `callFunc`-class method call on this Task's own worker thread. Mirrors
     * `requestMethodCall`'s protocol but travels via `fanoutQueue`/`fanoutBuffer` with the reply
     * on the dedicated `callBackBuffer` — see `.claude/docs/threading-and-rendezvous.md`.
     * @param type The sync type domain.
     * @param address The address of the target node.
     * @param methodName The method name to call.
     * @param payload Optional arguments and context for the call.
     * @param timeoutMs Timeout in milliseconds.
     * @returns The method return value or undefined on error/timeout.
     */
    requestTaskMethodCall(type: SyncType, address: string, methodName: string, payload?: MethodCallPayload, timeoutMs?: number): BrsType | undefined;
    /**
     * MessagePort callback invoked when observers wait on task-owned fields.
     * @param _ Interpreter instance (unused).
     * @param wait Milliseconds to wait for a buffer version change.
     * @returns Array of generated events (empty for Task nodes).
     */
    protected getNewEvents(_: Interpreter, wait: number): BrsEvent[];
    holdsLaunchedPort(port: RoMessagePort): boolean;
    /**
     * Validates readiness and posts task metadata to the scheduler when control becomes `run`.
     */
    checkTaskRun(): void;
    /**
     * Discards the queued fan-out updates that the launch payload's replayed port events already
     * cover, so a single write is not delivered twice.
     *
     * Activation and launch are not the same moment: `control = "run"` runs `activateTask`
     * synchronously, which turns render→task fan-out on, while this method (which posts the payload)
     * only runs on the next `processTasks` pass. A write landing in between is captured by *both*
     * paths — as a queued fan-out update and as an event on the render-side copy of the port that
     * `collectPortNodeEvents` sweeps into the payload — and the task saw it twice.
     *
     * Matching is on the (node, field) pair, not on the value: a field written twice with the same
     * value under `alwaysNotify` notifies twice but only syncs once, so comparing values would keep
     * the wrong number of copies. Events the replay cannot re-target (a node that is neither the task
     * node nor the global node, which `replayPortNodeEvents` drops with a warning) are deliberately
     * left alone — for those the fan-out is the only path that can deliver.
     * @param portEvents Pre-launch port events being shipped with the payload.
     */
    private dropFanoutCoveredByReplay;
    /**
     * Posts a serialized node update to the owning thread.
     * @param update ThreadUpdate containing the details of the field change and optional rendezvous requestId for acknowledgements.
     * @param requestAck When true (default) the method will wait for an acknowledgement from the main thread confirming the update was processed, otherwise it will fire-and-forget without waiting. This should be false for updates originating from the main thread to avoid deadlocks, and can be true for updates originating from the task thread when the caller needs to ensure the main thread has processed the change before proceeding.
     */
    sendThreadUpdate(update: ThreadUpdate, requestAck?: boolean): void;
    /**
     * Marks the start of a rendezvous wait: prints the console `[sg.node.BLOCK]` line (when
     * `sgRoot.logRendezvous` is on) and captures the id/call-site needed to later report the
     * completed rendezvous to ECP `query/sgrendezvous` (when `sgRoot.rendezvousTracking` is on). A
     * no-op (returns `undefined`) when neither consumer is active, so a plain run pays no cost.
     *
     * The BrightScript call site (`file(line)`) comes from this thread's own interpreter location:
     * `requestFieldValue`/`requestMethodCall`/`sendThreadUpdate` run synchronously on the thread whose
     * statement triggered the rendezvous, so `sgRoot.interpreter` here is that statement's interpreter.
     * The id and location are computed once and shared by both consumers.
     * @param action Rendezvous action performed (`get`, `set`, or `call`).
     * @param type Sync type domain of the target (`global`, `task`, `scene`, or `node`).
     * @param key Field or method name involved in the rendezvous.
     * @returns Context to pass to {@link endRendezvous}, or `undefined` if tracing/tracking are off.
     */
    private beginRendezvous;
    /**
     * Marks the end of a rendezvous wait: prints the console `[sg.node.UNBLOCK]` line (when
     * `sgRoot.logRendezvous` is on) and, when `sgRoot.rendezvousTracking` is on, posts the completed
     * `RendezvousEvent` for the host to queue for ECP `query/sgrendezvous`. A no-op when `ctx` is
     * `undefined`, meaning both were off when the matching {@link beginRendezvous} ran.
     * @param ctx The context returned by {@link beginRendezvous}, or `undefined`.
     * @param action Rendezvous action performed (`get`, `set`, or `call`).
     * @param type Sync type domain of the target (`global`, `task`, `scene`, or `node`).
     * @param key Field or method name involved in the rendezvous.
     */
    private endRendezvous;
    /**
     * Applies pending updates stored in the shared buffer that originated from another thread.
     * @param buffer Buffer to read (defaults to the task's own incoming buffer).
     * @param fromWait True when called from a port `wait()` (see below), false from `tick`.
     * @returns The ThreadUpdate that was applied, if any.
     */
    processThreadUpdate(buffer?: SharedObject | undefined, fromWait?: boolean): ThreadUpdate | undefined;
    /**
     * Applies one update loaded from a shared buffer (see `processThreadUpdate`).
     * @param update Deserialized payload; ignored unless it is a ThreadUpdate.
     * @returns The ThreadUpdate that was applied, if any.
     */
    private applyThreadUpdate;
    /**
     * Resolves the node target for an incoming thread update message.
     * @param type Domain identifier (`global`, `task`, or `scene`).
     * @returns Target node, if available.
     */
    private getNodeToUpdate;
    /**
     * Handles field update requests received via thread updates,
     * applying changes to the target node and sending acknowledgements if needed.
     * @param node Target node on which the field update should be applied.
     * @param update Thread update containing field change details and optional rendezvous requestId for acknowledgements.
     * @returns The processed ThreadUpdate for potential further handling, or undefined if the update was fully handled here.
     */
    private handleSetFieldRequest;
    /**
     * Records (or clears) a task thread's port observation when its `observeField`/`unobserveField`
     * call arrives here by rendezvous.
     *
     * The `roMessagePort` argument does not survive serialization — it is rebuilt as a fresh, empty
     * port — so the observer this call is about to register on the render copy can never fire.
     * Remembering *which thread* asked lets `fanOutFieldToObservingTasks` push the value back to
     * that thread, where the real port lives.
     * @param target Node the method was called on.
     * @param update Thread update carrying the originating thread id in `id`.
     * @param args Serialized argument list from the method-call payload.
     */
    private trackRemotePortObserver;
    /**
     * Handles method call requests received via thread updates.
     * @param target Target node on which the method is called.
     * @param update Thread update containing method call details.
     */
    private handleMethodCallRequest;
    /**
     * Runs the method a thread update asks for.
     * @param target Target node on which the method is called.
     * @param update Thread update containing method call details.
     * @returns The method's return value, or undefined if it could not be called.
     */
    private callRequestedMethod;
    /**
     * Handles cases where the target node for an update cannot be found.
     * Sends appropriate error/nil responses back to the caller.
     * @param update The failed update request.
     * @returns True if a response was sent back.
     */
    handleUnresolvedNode(update: ThreadUpdate): boolean;
    /**
     * Resolves the node based on the given address.
     * @param address The address of the node to resolve.
     * @returns The resolved node, or undefined if not found.
     */
    private resolveNode;
}
//# sourceMappingURL=Task.d.ts.map