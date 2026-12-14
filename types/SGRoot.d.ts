import { Interpreter } from "brs-engine";
import { ComponentDefinition } from "./parser/ComponentDefinition";
import { Global } from "./nodes/Global";
import { ThreadInfo } from "./SGTypes";
import { SceneMap } from "./SGUtil";
import type { SoundEffect } from "./nodes/SoundEffect";
import type { RoSGNode } from "./components/RoSGNode";
import type { RoSGScreen } from "./components/RoSGScreen";
import type { AnimationBase, Audio, Dialog, Node, Poster, Scene, StandardDialog, Task, Timer, Video } from "./nodes";
import type { RoRenderThreadQueue } from "./components/RoRenderThreadQueue";
import type { UITransition } from "./SGTransition";
/**
 * A singleton object that holds the Node that represents the m.global, the root Scene,
 * the currently focused node, the arrays of tasks and timers and sound effects,
 * and a map of node definitions. Optional Audio and Video instances are also included.
 * */
export declare class SGRoot {
    private _interpreter;
    private _mGlobal;
    private _nodeDefMap;
    /** Tracks the load status of component libraries, keyed by library uri. */
    private _componentLibraries;
    /** Deferred ComponentLibrary loadStatus notifications, flushed on the next render frame. */
    private readonly _pendingLibraryNotifications;
    /** Posters whose image is loading in the background (see `Poster.startBackgroundLoad`). */
    private readonly _imageLoads;
    private _screen?;
    private _scene?;
    private _focused?;
    /** The focused node as of the last scene pass (see `processFocusChange`). */
    private _focusNotified?;
    private _chainOwner?;
    private _chainExtension?;
    private _lastFocusTarget?;
    private _pendingPanelFocus?;
    private _threadId;
    private _resolution;
    private readonly _autoSub;
    private readonly _threads;
    private readonly _timers;
    private _walkingTimers;
    private _clockMinute;
    private readonly _animations;
    private _reachability;
    private readonly _transitions;
    private _uiTransitionsEnabled;
    private readonly _sfx;
    private _audio?;
    private _video?;
    private _dirty;
    private _rendering;
    private _measuring;
    private _renderPass;
    /**
     * When `true`, recently-written fields can be re-read from the local copy for a short window,
     * skipping a rendezvous (a performance heuristic). Defaults to `false` so that every Task-thread
     * field get rendezvouses with the owning thread, matching real Roku device behavior.
     */
    fastFieldReads: boolean;
    /** Fallback for `logRendezvous` before the shared control array is available. */
    private localLogRendezvous;
    /**
     * When `true`, each rendezvous logs its action, target, and duration (mirroring the Roku
     * SceneGraph debug console `logrendezvous` command). Defaults to `false`.
     *
     * Backed by the shared control array rather than a per-thread field, because a rendezvous has
     * two ends: tracing only the thread the flag was set on shows half of each exchange. Sharing it
     * also makes the toggle live — a host can turn tracing on mid-run and every existing Task thread
     * picks it up, instead of the value being frozen into each worker's launch payload.
     */
    get logRendezvous(): boolean;
    set logRendezvous(enabled: boolean);
    /** Fallback for `rendezvousTracking` before the shared control array is available. */
    private localRendezvousTracking;
    /**
     * When `true`, each completed rendezvous is reported as a `RendezvousEvent` for ECP
     * `query/sgrendezvous` to collect, independent of {@link logRendezvous}. Toggled by
     * `sgrendezvous/track` and `sgrendezvous/untrack`. Backed by the shared control array for the
     * same reason as `logRendezvous`: the toggle must be live and visible to every Task thread.
     */
    get rendezvousTracking(): boolean;
    set rendezvousTracking(enabled: boolean);
    /**
     * Maximum time (ms) a Task thread will wait for the render thread to serve a rendezvous before
     * treating it as a blocked render thread. On a real device a render-thread block terminates the
     * app (10s for production apps, 3s for sideloaded); on timeout the engine raises an
     * `ExecutionTimeout` runtime error instead of silently returning `invalid`. Defaults to 10s.
     */
    rendezvousTimeout: number;
    /**
     * True while the serializer is rebuilding a node from cross-thread data (`toSGNode`). Media nodes
     * (`Video`/`Audio`) check this in their constructor to skip the render-init that registers them as
     * the singleton `sgRoot.video`/`sgRoot.audio` and posts player-reset messages — a deserialization
     * proxy must never hijack the real player instance the app created.
     */
    deserializing: boolean;
    /**
     * Thread id the data currently being rebuilt came from, or -1 outside a cross-thread rebuild.
     * `toSGNode` uses it to attribute a node's `_observed_` port observations to the thread whose
     * real port is waiting on them (see `Field.remotePortObservers`); passing it through every
     * serializer signature would touch a dozen call sites for one narrow need.
     */
    deserializingThread: number;
    /**
     * Count of field reads and method calls this thread has answered for other threads. Answering
     * one applies no update, so `processTasks` watches this to tell a Task is still calling.
     */
    requestsServed: number;
    /** Milliseconds the screen's last paint took, which sets how long `processTasks` may answer. */
    lastPaintMs: number;
    /** The render thread's roRenderThreadQueue singleton (holds handlers), drained each frame. */
    private _renderQueue?;
    /**
     * Nodes that have crossed the thread boundary (serialized to, or rebuilt from, another thread),
     * keyed by address. A rendezvous update targets a node by this address, and on a real Roku any
     * node the other thread holds a reference to stays reachable — even when it is no longer part of
     * the task/scene/global trees (e.g. a per-request callback node that a field stopped pointing
     * at). WeakRefs keep the registry from retaining nodes; the FinalizationRegistry prunes entries
     * once a node is collected.
     */
    private readonly _crossThreadNodes;
    private readonly _crossThreadCleanup;
    get interpreter(): Interpreter | undefined;
    get mGlobal(): Global;
    get nodeDefMap(): Map<string, ComponentDefinition>;
    get threadTasks(): Task[];
    get screen(): RoSGScreen | undefined;
    get scene(): Scene | undefined;
    get focused(): RoSGNode | undefined;
    /** The node whose path the next focus transaction unsets (see `Node.applyFocus`). */
    get chainOwner(): RoSGNode | undefined;
    /** The node a nested forward extended the chain owner's chain to (see `Node.applyNestedFocus`). */
    get chainExtension(): RoSGNode | undefined;
    /** A panel a PanelSet move is notifying in its first phase (see `Node.announcePanelFocus`). */
    get pendingPanelFocus(): RoSGNode | undefined;
    /**
     * Records the panel a PanelSet move is notifying in its first phase, or clears it.
     * @param node That panel, or undefined to clear it
     */
    setPendingPanelFocus(node?: RoSGNode): void;
    /** The target of the last `setFocus(true)` call to return (see `Node.applyNestedFocus`). */
    get lastFocusTarget(): RoSGNode | undefined;
    get sfx(): (SoundEffect | undefined)[];
    get timers(): readonly Timer[];
    /** The wall-clock minute (ms / 60000) that node clocks (Overhang, Video) should show. */
    get clockMinute(): number;
    get animations(): AnimationBase[];
    /**
     * Whether nodes play their intrinsic UI motion (PanelSet slides, list/grid focus scrolling).
     * When false every such motion settles synchronously, exactly as if it had zero duration.
     * Off through `DeviceInfo.uiTransitions = false` or the `BRS_UI_TRANSITIONS=0` environment variable.
     */
    get uiTransitionsEnabled(): boolean;
    set uiTransitionsEnabled(value: boolean);
    /** Applies the app's DeviceInfo setting at startup; the environment opt-out always wins. */
    configureUiTransitions(deviceSetting: boolean): void;
    get audio(): Audio | undefined;
    get video(): Video | undefined;
    get threadId(): number;
    get resolution(): string;
    get autoSub(): {
        search: string;
        replace: string;
    };
    get isDirty(): boolean;
    /**
     * True while the scene tree is being rendered. Used to suppress re-entrant full-scene
     * re-renders triggered by `localBoundingRect`/`boundingRect` queries that run inside an
     * observer or `init()` during rendering (which would otherwise recurse and overflow the stack).
     */
    get rendering(): boolean;
    set rendering(value: boolean);
    /**
     * True while a bounding-rect query is measuring a single node's subtree from inside an active
     * render (see `Node.getBoundingRect`). A nested query raised during that local measurement pass
     * must return the rects it is computing rather than starting yet another local pass — this flag
     * bounds that recursion, the same way `rendering` bounds full-scene refreshes.
     */
    get measuring(): boolean;
    set measuring(value: boolean);
    /**
     * Which kind of render pass is currently traversing the tree. A `layout` pass (started by
     * `Node.layoutNode` — bounding-rect refreshes, `measureUnsizedChildren`) must be idempotent
     * and clock-free: rects only. A `paint` pass (`Node.paintNode` — the per-frame render) may
     * additionally advance time-based state and draw. Defaults to `paint` so direct `renderNode`
     * calls (external node registrations, tests) keep today's semantics. See
     * `docs/scenegraph-layout-passes.md`.
     */
    get renderPass(): "layout" | "paint";
    set renderPass(value: "layout" | "paint");
    /**
     * True while a full-tree layout refresh may skip settled subtrees (`Node.subtreeStale` false
     * and unchanged origin/angle/opacity). Enabled only around `refreshLayoutFromRoot`'s pass —
     * scoped subtree measurements (the mid-render fallback, `measureUnsizedChildren`) never prune.
     * Sound only because layout passes are pure (see docs/scenegraph-layout-passes.md).
     */
    pruneLayout: boolean;
    /** Set by BRS_PRUNE_DISABLE: turns pruned layout refreshes off entirely (field debugging). */
    pruneDisabled: boolean;
    /** `BRS_UI_TRANSITIONS=0`: intrinsic UI transitions start disabled and DeviceInfo cannot enable them. */
    private readonly transitionsEnvDisabled;
    /**
     * True while `Group.renderNode` has dropped the draw target of a fully transparent subtree, so its
     * descendants see `draw2D === undefined` on what is really a PAINT frame. Read it through
     * `Node.isLayoutPass(draw2D)`, never directly.
     */
    paintSuppressed: boolean;
    /**
     * Map from the coordinates the node being rendered draws in to scene coordinates: the scale of
     * every ancestor Group, which `Group.renderChildren` applies once as a canvas transform. Identity
     * outside a scaled subtree; reset by `Node.layoutNode`/`paintNode` for each traversal.
     */
    sceneMap: SceneMap;
    private audioFlags;
    private audioIndex;
    private audioDuration;
    private audioPosition;
    private videoIndex;
    private videoProgress;
    private videoDuration;
    private videoPosition;
    constructor();
    /**
     * Sets the interpreter and updates resolution and auto substitution parameters based on the manifest.
     * @param interpreter Interpreter instance to set
     */
    setInterpreter(interpreter: Interpreter): void;
    /**
     * Sets the map of component definitions.
     * @param nodeDefMap Map of component names to their definitions
     */
    setNodeDefMap(nodeDefMap: Map<string, ComponentDefinition>): void;
    /**
     * Records the load status of a component library.
     * @param uri Library uri (the ComponentLibrary node's `uri` field)
     * @param status Load status ("none" | "loading" | "ready" | "failed")
     */
    setLibraryStatus(uri: string, status: string): void;
    /**
     * Gets the load status of a previously loaded component library.
     * @param uri Library uri to look up
     * @returns The recorded load status, or undefined if the library was never loaded
     */
    getLibraryStatus(uri: string): string | undefined;
    /**
     * Queues a deferred ComponentLibrary loadStatus notification. Because libraries load
     * synchronously at startup (before the scene exists), the `loadStatus` transition to
     * "ready"/"failed" is deferred to the next render frame so observers attached during a
     * component's `init()` are notified, matching the asynchronous behavior on a Roku device.
     * @param notify Callback that emits the loadStatus change with observer notification
     */
    addPendingLibraryNotification(notify: () => void): void;
    /**
     * Flushes any deferred ComponentLibrary loadStatus notifications.
     * @returns True if any notification was emitted, false otherwise
     */
    processComponentLibraries(): boolean;
    /**
     * Tracks a Poster whose image loads in the background, so each scene pass collects it.
     * @param poster Poster with a background load pending
     */
    trackImageLoad(poster: Poster): void;
    /**
     * Applies the background image loads that settled since the last pass.
     * @returns True if any image finished loading, false otherwise
     */
    processImageLoads(): boolean;
    /**
     * Sets the RoSGScreen instance for the application.
     * @param screen RoSGScreen instance to set
     */
    setScreen(screen: RoSGScreen): void;
    /**
     * Stops the Scene of a closed screen when it is the current one: its timers, animations and
     * transitions don't run again, even under a screen created later.
     * @param screen the screen that was just closed
     */
    closeScreen(screen: RoSGScreen): void;
    /**
     * Sets the root Scene node.
     * @param scene Scene instance to set as root
     */
    setScene(scene: Scene): void;
    /**
     * Removes the dialog if the current one.
     * @param dialog Dialog instance to set
     */
    removeDialog(dialog: Dialog | StandardDialog): void;
    /**
     * Sets the currently focused node.
     * @param node Node to set as focused, or undefined to clear focus (which also drops the chain owner:
     *   with nothing focused there is no path to unset)
     */
    setFocused(node?: RoSGNode): void;
    /**
     * Sets the node whose path the next focus transaction unsets.
     * @param node The chain owner, or undefined to clear it
     */
    setChainOwner(node?: RoSGNode): void;
    /**
     * Records the node a nested forward extended the chain owner's chain to.
     * @param node That node, or undefined to clear it
     */
    setChainExtension(node?: RoSGNode): void;
    /**
     * Records the target of the `setFocus(true)` call that is returning.
     * @param node The call's target, or undefined to clear it
     */
    setLastFocusTarget(node?: RoSGNode): void;
    /**
     * Records a node whose address has crossed the thread boundary, so later rendezvous
     * updates can resolve it even when it is unreachable from the task/scene/global trees.
     * @param node Node being serialized to (or rebuilt from) another thread
     */
    registerCrossThreadNode(node: Node): void;
    /**
     * Resolves a previously registered cross-thread node by address.
     * @param address Node address to look up
     * @returns The live node, or undefined if never registered or already collected
     */
    getCrossThreadNode(address: string): Node | undefined;
    /**
     * Resolves an address to the instance of that node this thread should actually use.
     *
     * Live reachability wins over the cross-thread registry: `toSGNode` copies `_address_` when it
     * rebuilds a node, so repeated serializations of one logical node mint instances sharing its
     * address and the registry keeps only the latest. Walking the trees first means a node still
     * wired into the scene, the global node or a task always resolves to its authoritative copy,
     * with the registry left as the fallback for a true orphan held only by the other thread.
     * Mirrors the ordering in `Task.resolveNode` — see the regression it documents.
     * @param address Node address to resolve.
     * @returns The live node, or undefined when this thread has no instance for that address.
     */
    resolveLiveNode(address: string): Node | undefined;
    /**
     * Adds a new task thread to the SGRoot.
     * @param task Task instance to add
     * @param threadId Optional thread ID (auto-assigned if not provided)
     */
    addTask(task: Task, threadId?: number): void;
    /**
     * Allocates a Task thread id unique across the app. A Task launched from a task thread only knows
     * a few threads locally, so a locally counted id could reuse its own thread's id (or another
     * Task's), replacing that thread's registration and colliding in the host's task map.
     * @returns The new thread id (> 0)
     */
    private nextThreadId;
    /**
     * Sets thread data and optionally makes it the current thread.
     * @param threadId Thread ID (0 for render thread, >0 for task threads)
     * @param address Optional hex address for the thread (auto-generated if not provided)
     * @param task Optional Task instance associated with the thread
     */
    setThread(threadId: number, address?: string, task?: Task): void;
    /** Whether a Task stopped long enough ago for its thread's last updates to have been drained. */
    private stoppedLongAgo;
    /**
     * Lets go of a stopped Task, so the thread table no longer keeps a node the app has dropped
     * alive. The thread's info stays: nodes the Task created may still name it as their owner.
     * A rerun registers the Task again.
     * @param task The Task that stopped
     */
    private releaseTask;
    /**
     * Sets the current thread ID and updates related properties.
     * @param threadId The ID of the thread to set as current
     */
    setCurrentThread(threadId: number): void;
    /**
     * Gets the count of task threads.
     * @param runningOnly If true, counts only active and started tasks
     * @returns The number of task threads
     */
    getTasksCount(runningOnly?: boolean): number;
    /**
     * Logs a fault raised while serving one task from the render loop. Each task is served inside its
     * own try/catch: a fault must never tear down the render thread (which would stall every
     * rendezvous and silently drop in-flight updates).
     * @param task Task being served.
     * @param action What was being done, for the error message.
     * @param err The error thrown.
     */
    private reportTaskError;
    /**
     * Updates all application tasks.
     * Processes task state and checks for active tasks. Once an update arrives, keeps answering for
     * as long as more follow within {@link TASK_BURST_IDLE_MS}, up to {@link TASK_BURST_MS}: a Task
     * blocks on each call into this thread and sends its next one right after, so a Task walking the
     * node tree is a chain of round trips that would otherwise go at one per render pass, paced by
     * the paint and observers in between.
     * @returns True if any tasks were updated, false otherwise
     */
    processTasks(): boolean;
    /**
     * On a Task thread, serves the Tasks it started, as the render thread serves its own: as on a
     * device, a Task can create and run another Task, which it then owns.
     * @returns True if any of them were updated, false otherwise
     */
    processStartedTasks(): boolean;
    /**
     * Whether this is a Task thread serving Tasks it started. Their updates and requests reach it
     * through buffers its idle wait does not watch, so that wait must keep waking to read them.
     * @returns True if a Task thread serves any Task it started
     */
    servesStartedTasks(): boolean;
    /**
     * Whether this thread launches and feeds a Task. A Task thread's own Task is served by its tick,
     * and must never launch itself again; it serves only the Tasks it created, which stay its own
     * even once handed over through a field (the Datadog agents keep their writer in `m.top.writer`).
     * A copy of another thread's Task node (reached through `m.global`, or handed to render through a
     * field) carries no thread id, so running it from here would launch a second instance beside its
     * own; its `control` writes go to the thread that runs it.
     * @param task Task in this thread's table
     * @returns True if this thread serves the Task
     */
    servesTask(task: Task): boolean;
    /**
     * Processes one pending update from each task, and launches or feeds the active ones.
     * @returns True if any tasks were updated, false otherwise
     */
    private processTaskUpdates;
    /**
     * Registers the render-thread roRenderThreadQueue singleton so it is drained each render frame.
     * @param queue The queue singleton holding the registered handlers.
     */
    registerRenderQueue(queue: RoRenderThreadQueue): void;
    /**
     * Enqueues a message (delivered from a Task thread via a `post` update) into the render-thread
     * queue singleton, if registered.
     * @param messageId Channel id the message was posted to.
     * @param data Serialized message payload.
     * @param fn Name of the BrightScript function that posted the message (for `msgInfo.function`).
     */
    enqueueRenderQueueMessage(messageId: string, data: any, fn?: string): void;
    /**
     * Drains the render-thread queue singleton, invoking its handlers. Called from the render loop
     * (a safe, between-handler point) to avoid re-entering the interpreter mid-statement.
     * @returns True if the queue had pending messages drained.
     */
    processRenderQueues(): boolean;
    /**
     * Updates all application timers.
     * Checks which timers should fire and triggers them.
     * @returns True if any timers fired, false otherwise
     */
    processTimers(): boolean;
    /**
     * Advances the wall-clock minute shown by node clocks; each clock refreshes its text when it
     * next paints.
     * @returns True when the minute changed, so the screen repaints
     */
    processClock(): boolean;
    /**
     * Tracks a started Timer so processTimers checks it.
     * @param timer Timer whose control was set to "start"
     */
    trackTimer(timer: Timer): void;
    /**
     * Stops tracking a Timer that was stopped or fired its last time, so it can be freed.
     * During processTimers the removal is deferred to the end of the walk.
     * @param timer Timer that is no longer active
     */
    releaseTimer(timer: Timer): void;
    /**
     * Runs one render pass's scene updates, in the order that leaves every field final for the paint.
     * Animations go LAST: an observer anywhere earlier in the pass (a transition's settle, a Task update,
     * a timer, a media event) may start one, and its first frame must be applied before the scene is
     * painted. Ticked earlier, the paint shows the animated field's stale value for a frame, e.g. a
     * cross-faded image drawn at full opacity before its fade-in starts from 0.
     * Transitions go before timers: a device moves a list's focus every frame, so after a long frame a
     * timer's observer must find the focus where it is now (its in-transit `currFocusRow`, or settled),
     * not where the last frame left it.
     * @returns True if anything changed and the scene must be redrawn
     */
    processScenePass(): boolean;
    /**
     * Tells the nodes that lost and gained the live focus since the last pass. A focus move is a
     * transaction that may pass through several nodes; only where it settled counts.
     * @returns True if the focus moved
     */
    processFocusChange(): boolean;
    /**
     * Updates all application animations.
     * Checks which animations should update and triggers them.
     * @returns True if any animation updated, false otherwise
     */
    processAnimations(): boolean;
    /** Drops the cached reachable set: a node left its parent, so anything under it may be unreachable now. */
    nodeDetached(): void;
    /** Keeps a Timer or Animation that script just started, even if it is newer than the cached reachable set. */
    retainStarted(node: Node): void;
    /**
     * Whether a node is still held by the app, the way a device decides to free it. Nodes in the
     * scene tree always are; for one outside it the reachable set is marked. Task threads hold only
     * copies, so they never free anything here.
     * @param node Timer or Animation about to run
     * @returns False when nothing can reach the node, so its Timers and Animations stop
     */
    isRetained(node: Node): boolean;
    /** Whether a component keeps a node in its `m` or in one of its fields (`m.top.fadeAnim`). */
    private creatorHolds;
    /** The topmost ancestor of a node: the Scene when it is in the scene tree. */
    private treeRoot;
    /** Registers an active intrinsic UI transition so the render loop ticks it every pass. */
    addTransition(transition: UITransition): void;
    /** Drops a transition that settled or was cancelled by its owner. */
    removeTransition(transition: UITransition): void;
    /** Drops every active transition unticked, so a previous app's motions don't run into the next one. */
    clearTransitions(): void;
    /**
     * Advances every active intrinsic UI transition to the current clock. A tick that ends its
     * transition can still start a new one (a settle observer writing `animateToItem`, or appending a
     * panel): the owner re-registers during the tick, and that registration is kept.
     * @returns True when a transition moved or settled this pass (the frame must be redrawn)
     */
    processTransitions(): boolean;
    /**
     * Resets and prepares to track a new Audio instance.
     * Clears audio state flags in shared array.
     * @param audio Audio instance to track
     */
    setAudio(audio: Audio): void;
    /**
     * Updates the Audio instance based on data from render thread.
     * Reads state, index, duration, and position from shared array.
     * @returns True if audio state changed, false otherwise
     */
    processAudio(): boolean;
    /**
     * Resets and prepares to track a new Video instance.
     * Clears video state flags in shared array.
     * @param video Video instance to track
     */
    setVideo(video: Video): void;
    /**
     * Updates the Video instance based on data from render thread.
     * Reads state, index, duration, position, tracks, and other video data from shared array.
     * @returns True if video state changed, false otherwise
     */
    processVideo(): boolean;
    /**
     * Updates all SoundEffects based on data from render thread.
     * Checks sound effect states and triggers playback or cleanup.
     * @returns True if any sound effect state changed, false otherwise
     */
    processSFX(): boolean;
    /**
     * Checks if currently executing in a task thread.
     * @returns True if in a task thread (threadId > 0), false if in render thread
     */
    inTaskThread(): boolean;
    /**
     * Gets the Task instance for the specified task ID.
     * @param threadId Thread ID to get the Task for
     * @returns Task instance if found, otherwise undefined
     */
    getThreadTask(threadId: number): Task | undefined;
    /**
     * Gets the Task instance for the current thread.
     * @returns Task instance if in a task thread, otherwise undefined
     */
    getCurrentThreadTask(): Task | undefined;
    /**
     * Gets thread information for the specified thread ID.
     * Populates thread name from scene or task subtype.
     * @param threadId Thread ID to get info for (0 for render thread)
     * @returns ThreadInfo object with id, type, and name
     */
    getThreadInfo(threadId: number): ThreadInfo;
    /**
     * Gets thread information for the current thread.
     * @returns ThreadInfo object for the current thread
     */
    getCurrentThreadInfo(): ThreadInfo;
    /**
     * Gets thread information for the render thread.
     * @returns ThreadInfo object for the render thread (thread 0)
     */
    getRenderThreadInfo(): ThreadInfo;
    /**
     * Marks the SGRoot as dirty, indicating state changes.
     */
    makeDirty(): void;
    /**
     * Clears the dirty flag on the SGRoot.
     */
    clearDirty(): void;
}
export declare const sgRoot: SGRoot;
//# sourceMappingURL=SGRoot.d.ts.map