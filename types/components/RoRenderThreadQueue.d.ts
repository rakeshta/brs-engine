import { BrsBoolean, BrsComponent, BrsType, BrsValue, Callable, Interpreter, ValueKind } from "brs-engine";
/**
 * `roRenderThreadQueue` component (OS 15+). Queues messages to be consumed by handlers on the render
 * thread, enabling asynchronous (non-blocking) communication from Task threads to the render thread
 * without the overhead/blocking of a rendezvous. See `ifRenderThreadQueue`.
 *
 * It is registered with `CreateObject` by the SceneGraph extension and is a **per-thread singleton**
 * (see `getRenderThreadQueue`), mirroring `roTextureManager`. The render thread's instance holds the
 * registered handlers; a Task thread's instance is used only to `PostMessage`/`CopyMessage`, which are
 * delivered to the render thread with a fire-and-forget `post` thread update and drained during the
 * render loop. Channels are keyed globally by message id, so handler registration and message posting
 * do not need to share object identity across threads.
 *
 * Handler registration and invocation always happen on the render thread; `PostMessage`/`CopyMessage`
 * may be called from any thread.
 */
export declare class RoRenderThreadQueue extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    /** Registered handlers keyed by message id (render-thread only). */
    private readonly handlers;
    /** Messages awaiting delivery to handlers (render-thread only). */
    private readonly pending;
    /** Count of objects copied (rather than moved) when posting. */
    private copyCount;
    constructor();
    equalTo(_other: BrsType): BrsBoolean;
    toString(): string;
    /**
     * Enqueues a serialized message into this (render-thread) instance and registers it for draining.
     * @param messageId Channel id the message was posted to.
     * @param data Serialized (plain JS) message payload.
     * @param fn Name of the BrightScript function that posted the message (for `msgInfo.function`).
     */
    enqueue(messageId: string, data: any, fn?: string): void;
    /**
     * Drains all pending messages, invoking each registered handler on the render thread. Must only
     * be called from a safe (between-handler) point in the render loop to avoid interpreter re-entry.
     * @param interpreter The render-thread interpreter used to invoke handlers.
     * @returns True if any pending messages were drained.
     */
    drain(interpreter: Interpreter): boolean;
    /** Registers a render-thread handler for a message id. */
    protected readonly addMessageHandler: Callable;
    /** Posts a message to the queue, moving the data (non-blocking). */
    protected readonly postMessage: Callable;
    /** Posts a message to the queue, copying the data (non-blocking). */
    protected readonly copyMessage: Callable;
    /**
     * Returns the number of objects that `PostMessage` had to copy instead of move. Per the spec
     * this counts `PostMessage` copies only; `CopyMessage` (which always copies by design) is not
     * counted.
     */
    protected readonly numCopies: Callable;
    /**
     * Serializes the payload and routes it to the render-thread queue, either directly (when already
     * on the render thread) or via a fire-and-forget `post` thread update (when on a Task thread).
     * @param messageId Channel id to post to.
     * @param data Message payload.
     * @param copy Whether the caller requested a copy (CopyMessage) rather than a move (PostMessage).
     * @param fn Name of the BrightScript function posting the message (for `msgInfo.function`).
     */
    private dispatch;
    /**
     * Converts a message payload to a plain JS form suitable for cross-thread delivery. Per the
     * spec, `NumCopies` tracks objects that `PostMessage` had to copy instead of move: a node
     * cannot be exclusively moved across threads, so a `PostMessage` of a node counts as a copy.
     * Movable values (associative arrays, primitives) are moved, and `CopyMessage` is never counted.
     * @param data Message payload.
     * @param copy Whether the caller requested an explicit copy (CopyMessage).
     * @returns The serialized payload.
     */
    private serializeData;
    /**
     * Builds the `msgInfo` metadata associative array passed as the handler's second argument,
     * matching the fields a real Roku device provides: `message_id` (channel id), `created`
     * (roDateTime of creation), `function` (name of the function that posted the message), and
     * `timespan` (roTimespan marked at creation, so a handler can measure how long it waited).
     * @param message The pending message being delivered.
     * @returns The populated metadata associative array.
     */
    private buildMsgInfo;
    /**
     * Invokes a single handler on the render thread, restoring the registering component's scope.
     * @param interpreter The render-thread interpreter.
     * @param entry The handler to invoke.
     * @param data The deserialized message payload.
     * @param msgInfo Metadata (id + creation time) passed as the handler's second argument.
     */
    private invokeHandler;
}
/** Returns the per-thread singleton `roRenderThreadQueue` instance, creating it on first use. */
export declare function getRenderThreadQueue(): RoRenderThreadQueue;
//# sourceMappingURL=RoRenderThreadQueue.d.ts.map