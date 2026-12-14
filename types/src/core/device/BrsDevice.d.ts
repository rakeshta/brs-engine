import { KeyEvent, DeviceInfo, RegistryData, AppPayload, TaskPayload, TaskPrepPayload, TaskData, BufferType, ObjectCount, AppData, NodeCall } from "../common";
import SharedObject from "../SharedObject";
import { FrameImage } from "../FrameBuffer";
import { FileSystem } from "./FileSystem";
import { OutputProxy } from "./OutputProxy";
import type { Lexeme } from "../lexer/Lexeme";
/** A screen that can own the display: an `roScreen`, or a SceneGraph screen registered by its extension. */
export interface DisplayScreen {
    /** False once the screen is closed or released; it then gives the display back. */
    ownsDisplay(): boolean;
    /** Shows this screen's last frame again, when the screen above it gives the display back. */
    restoreDisplay?(): void;
}
export declare class BrsDevice {
    static readonly deviceInfo: DeviceInfo;
    static readonly registry: RegistryData;
    static readonly fileSystem: FileSystem;
    static readonly extVolume: SharedObject;
    static readonly isDevMode: boolean;
    static readonly keysBuffer: KeyEvent[];
    private static readonly displayStack;
    /** `performance.now()` time the app ends at because its last screen closed; 0 is due now. */
    private static appEndAt;
    static readonly terms: Map<string, string>;
    static readonly sfx: string[];
    static readonly bscs: Map<string, number>;
    static readonly stats: Map<Lexeme, number>;
    static readonly nodes: Map<string, {
        name: string;
        count: number;
    }>;
    static stdout: OutputProxy;
    static stderr: OutputProxy;
    static sharedArray: Int32Array;
    private static frameWriter?;
    /** Render-loop figures since the last `perfStats` report. */
    private static readonly perf;
    /** This thread's `sgperf` slot in the shared array, the tag it held when claimed, and the claiming thread. */
    private static sgPerfSlot;
    private static sgPerfTag;
    private static sgPerfThread;
    /** Debug instrumentation / resource tracking enabled (false in production mode).
     * Mirrors `debugOnCrash`: when off, the engine skips counting components/nodes,
     * lexeme stats, the texture registry, and the crash/`bt` backtrace output. */
    static tracking: boolean;
    static displayEnabled: boolean;
    static singleKeyEvents: boolean;
    static useCORSProxy: boolean;
    static multiControllers: boolean;
    static readonly perRemoteState: Map<string, {
        key: number;
        mod: number;
    }>;
    static lastRemote: number;
    static lastKey: number;
    static lastMod: number;
    static lastKeyTime: number;
    static currKeyTime: number;
    /** Current Thread ID for the environment */
    static threadId: number;
    /** True when the engine is running inside a worker thread (Web Worker or Node worker_threads).
     * The Micro Debugger uses it to read commands from the shared array instead of blocking stdin. */
    static isWorkerThread: boolean;
    /** Monotonic counter published to the shared array by the render thread (see bumpRenderHeartbeat) */
    private static renderHeartbeat;
    /** External Storage Volume (ext1:) properties */
    private static extVolVersion;
    private static extVolMounted;
    /** Clock Support properties */
    private static timeZone;
    private static clockFormat;
    private static locale;
    /** Memory Volumes Shared Buffers */
    private static tmpVolume?;
    private static cacheFS?;
    /** Array Buffer to Share the Registry across threads */
    private static registryVersion;
    private static sharedRegistry?;
    /** Channel credential store: the simulated Roku cloud store behind StoreChannelCredData, keyed
     * `developerId.channelId`. Shared across threads through its own buffer and persisted by the host
     * — never part of the registry, which is the app's own storage. */
    private static channelCredentials;
    private static channelCredVersion;
    private static sharedChannelCreds?;
    /**
     * Returns the SharedArrayBuffer used for the tmp: volume.
     * Creates the buffer if it doesn't exist.
     * @returns SharedArrayBuffer for tmp: volume
     */
    static getTmpVolume(): SharedArrayBuffer;
    /**
     * Returns the SharedArrayBuffer used for the cachefs: volume.
     * Creates the buffer if it doesn't exist.
     * @returns SharedArrayBuffer for cachefs: volume
     */
    static getCacheFS(): SharedArrayBuffer;
    /**
     * Sets up the file system with provided application payload and memory volumes.
     * @param payload Partial application/task payload with device and zip information
     */
    static setupFileSystem(payload: Partial<AppPayload & TaskPayload> | TaskPrepPayload): void;
    /**
     * Makes a Task thread's volumes the ones it hands to the Tasks it starts: tmp: and cachefs:
     * are shared by every thread of an app.
     * @param taskData The task's data, holding the volumes' buffers
     */
    private static adoptTaskVolumes;
    /**
     * Mounts the tmp: and cachefs: volumes of the thread that started a prepared Task.
     * @param taskData The task's data, holding the volumes' buffers
     */
    static mountTaskVolumes(taskData: TaskData): void;
    /**
     * Mounts the external storage volume (ext1:) from the provided shared array buffer.
     * @param extData ArrayBufferLike containing the external volume zip data
     * @returns True if mounted successfully, false otherwise
     */
    static mountExtVolume(extData: ArrayBufferLike): boolean;
    /**
     * Mounts the external storage volume (ext1:) from the provided file path.
     * @param extPath Path to the external volume zip file
     * @returns True if mounted successfully, false otherwise
     */
    static mountExtPathVolume(extPath: string): boolean;
    /**
     * Unmounts the external storage volume (ext1:) if it is currently mounted.
     * @returns True if unmounted successfully, false otherwise
     */
    static umountExtVolume(): boolean;
    /**
     * Refreshes the external storage volume (ext1:) if it has been updated.
     * @returns True if the volume was refreshed or unmounted, false otherwise
     */
    static refreshExtVolume(): boolean;
    /**
     * Resets all memory volumes (tmp: and cachefs:) by clearing their buffers.
     * Reinitializes the file system with cleared volumes.
     */
    static resetMemoryVolumes(): void;
    /**
     * Updates the device registry with the provided data.
     * @param data Map or SharedArrayBuffer with registry content
     */
    static setRegistry(data: Map<string, string> | SharedArrayBuffer): void;
    /**
     * Stores the current registry to the shared buffer and notifies the main thread for persistence.
     */
    static flushRegistry(): void;
    /**
     * Refreshes the registry from the shared buffer if a newer version is available.
     */
    static refreshRegistry(): void;
    /**
     * Returns the app currently running, as listed in the device's app list.
     * @returns The running app, or `undefined` when none is listed (e.g. a bare `.brs` run)
     */
    static getRunningApp(): AppData | undefined;
    /**
     * Loads the channel credential store, from the buffer shared with the other threads or from a
     * plain map (a persisted copy, when no buffer is shared).
     * @param data Map or SharedArrayBuffer with the store content
     */
    static setChannelCredentials(data: Map<string, string> | SharedArrayBuffer): void;
    /**
     * Reads an artifact from the channel credential store.
     * @param key Store key (`developerId.channelId`)
     * @returns The stored artifact, or `undefined` when nothing is stored
     */
    static getChannelCredential(key: string): string | undefined;
    /**
     * Writes an artifact to the channel credential store (an empty one clears the entry), then
     * publishes the store to the other threads and to the host, for persistence.
     * @param key Store key (`developerId.channelId`)
     * @param value Artifact to store
     */
    static setChannelCredential(key: string, value: string): void;
    /** Reloads the channel credential store if another thread published a newer version. */
    private static refreshChannelCredentials;
    /**
     * Sets up the device shared array for inter-thread communication.
     * @param sharedArray Int32Array to be used as the shared array
     */
    static setSharedArray(sharedArray: Int32Array): void;
    private static segmentsRead;
    /**
     * Takes the video segment records written since the last call, oldest first. Records the
     * main thread wrote past the ring's capacity in the meantime are lost.
     * @returns Serialized segment records
     */
    static readSegmentRecords(): string[];
    /** Drops the video segment records written so far, which belong to a previous video or content. */
    static skipSegmentRecords(): void;
    /**
     * Sends a rendered frame to the display.
     * @param image The frame to show.
     */
    static postFrame(image: FrameImage): void;
    /**
     * Sets the device info by merging provided values with existing configuration.
     * Normalizes and validates device info values before assignment.
     * @param deviceInfo DeviceInfo object with configuration to set
     */
    static setDeviceInfo(deviceInfo: DeviceInfo): void;
    /**
     * Assigns the device info value to the static deviceInfo object
     * @param key Key of the DeviceInfo
     * @param value Value to be assigned
     */
    private static assignDeviceInfoValue;
    /**
     * Normalizes certain device info values before assignment
     * @param key Key of the DeviceInfo
     * @param value Value to be normalized
     * @returns Normalized value
     */
    private static normalizeDeviceInfoValue;
    /**
     * Loads the localized terms based on the current locale ID to the terms map.
     * Note: Only to be called after filesystem volumes are mounted.
     */
    static loadLocaleTerms(): void;
    /**
     * Gets the current display mode based on device info.
     * @returns Display mode string ("FHD", "HD", or "SD")
     */
    static getDisplayMode(): string;
    /**
     * Returns the translated term based on current locale ID.
     * @param term Term to be translated
     * @returns Translated term or original if not found
     */
    static getTerm(term: string): string;
    /**
     * Returns the configured CORS proxy with the URL if applicable.
     * Skips proxy for localhost and 127.0.0.1.
     * @param url Optional URL to be fetched (defaults to empty string)
     * @returns Proxied URL or original URL
     */
    static getCORSProxy(url?: string): string;
    /**
     * Resolves a content item's stream format. With none set, a device still plays an HLS or DASH
     * manifest, so the format is taken from the url's extension.
     * @param url Content url
     * @param streamFormat The `streamFormat` the app set, if any
     * @returns The lowercase stream format, or an empty string when neither names one
     */
    static streamFormatOf(url: string, streamFormat?: string): string;
    /**
     * Resolves a media content url for the player on the main thread. An http url goes through
     * the CORS proxy; an HLS or DASH manifest on a local volume (e.g. one the app wrote to `tmp:`)
     * carries the file's bytes, as the main thread can't read this thread's file system.
     * @param url Content url
     * @param streamFormat Content stream format
     * @returns The url to play, and the manifest's bytes when it is a local file
     */
    static getMediaSource(url: string, streamFormat?: string): {
        url: string;
        data?: Uint8Array;
    };
    /**
     * Checks if the Break/Pause Command or Debug Thread is set in the shared array.
     * Handles debug pause and continue states.
     * @param debugSession Whether debug session is active
     * @returns Debug command code
     */
    static checkBreakCommand(debugSession: boolean): number;
    /**
     * Publishes the render thread's liveness for threads blocked on a rendezvous. Called from the
     * per-statement poll, so the counter advances whenever the render thread is executing
     * BrightScript — including a long stretch of app code that never returns to the message loop,
     * which is the only place incoming rendezvous requests are served. Task threads never write it:
     * a waiter must not keep its own execution from timing out.
     */
    private static bumpRenderHeartbeat;
    /**
     * Reads the render thread's liveness counter. A change between two reads means the render
     * thread executed BrightScript in the interim, so it is busy rather than stuck.
     * @returns The current heartbeat value (0 when the shared array is not allocated).
     */
    static readRenderHeartbeat(): number;
    /**
     * Blocks the current thread while another thread owns the debug session, mirroring a real
     * device where every thread freezes while the Micro Debugger is active. Used both by the
     * per-statement/message-port poll (`checkBreakCommand`) and by the blocking cross-thread
     * rendezvous waits, which would otherwise keep running (or time out) during a debug session.
     * @returns True if this thread paused waiting for the debug session to end.
     */
    static pauseIfDebugging(): boolean;
    /**
     * Extracts the data buffer from the shared array.
     * Reads characters until null terminator and clears buffer flag.
     * @returns Data buffer content as string
     */
    static readDataBuffer(type: BufferType): string;
    /**
     * Reads an ECP `/input` payload from the shared input ring, leaving it for other readers.
     * @param sequence Payload number, counted by `DataType.INS`
     * @returns Serialized payload
     */
    static readInputBuffer(sequence: number): string;
    private static readString;
    /**
     * Notifies the other threads that debugging has started for this thread.
     */
    static notifyDebugStarted(): void;
    /**
     * Notifies the other threads that debugging has ended for this thread.
     */
    static notifyDebugEnded(): void;
    /**
     * Puts a screen on top of the display: the most recently created screen owns it, and the one below
     * takes it back once that screen is closed or released. Released screens are dropped here, so
     * temporary screens don't accumulate.
     * @param screen the screen just created
     */
    static pushDisplay(screen: DisplayScreen): void;
    /**
     * Returns the screen that owns the display: the most recent one still open.
     * @returns the owner, or undefined when no screen is left
     */
    static displayOwner(): DisplayScreen | undefined;
    /** Forgets every screen and any pending app end, at the start of an app run. */
    static resetDisplay(): void;
    /**
     * Called when a screen closes. With no screen left on the display the app ends, as an `end` statement
     * would (`EXIT_USER_NAV`): at Main's next message-loop pass, or after {@link AppEndDelayMs} if Main
     * never reaches one. Not at once: a device still runs the statements right after `close()`.
     */
    static releaseDisplay(): void;
    /** Main reached its message loop: a pending app end is due now. */
    static onMessageLoop(): void;
    /**
     * Checked before every statement, so with no pending end it is a single field read.
     * @returns True when the app must end now
     */
    static appEndDue(): boolean;
    /**
     * Blocks the thread for `ms`, so a polling loop with nothing to do gives its core back
     * instead of spinning until its next poll. Without shared memory it returns at once.
     */
    static idle(ms: number): void;
    /**
     * Adds a painted frame's timings to the performance report.
     * @param paintMs Time spent drawing the frame
     * @param readMs Time spent reading its pixels back to send them
     */
    static recordPaint(paintMs: number, readMs: number): void;
    /**
     * Counts a SceneGraph node call for the `sgperf` debug command, while it is counting.
     * @param kind Whether the call created a node, operated on one, or (also) rendezvoused
     */
    static countNodeCall(kind: NodeCall): void;
    /** Takes this thread's `sgperf` slot, or the shared last one when every slot is held by another thread. */
    private static claimSgPerfSlot;
    /** Sends the render thread's figures to the display once a period, for the performance overlay. */
    private static reportPerf;
    /**
     * Discards any buffered-but-undelivered key events and resets the press/release
     * debounce state. Call this when a screen closes, so a key event still in flight
     * for that screen (e.g. the release half of a press/release pair) is not later
     * delivered to a different screen that becomes active next, as would never happen
     * on a real device where key events are scoped to the currently displayed screen.
     */
    static resetKeysBuffer(): void;
    /**
     * Updates the control keys buffer from shared array and returns the next key.
     * Handles single key event mode and remote button press/release logic.
     * @returns Next key event to be handled or undefined if queue is empty
     */
    static updateKeysBuffer(): KeyEvent | undefined;
    /**
     * Per-remote counterpart of the single-key debounce logic above, used only when
     * `multiControllers` is enabled. Each remote gets its own `{key, mod}` state, so a press on
     * one controller no longer forces a synthetic release of another controller's held key.
     */
    private static updateKeysBufferPerRemote;
    /**
     * Live analog axis read for the brs-engine `roUniversalControlEvent.GetValue()` extension.
     * Returns `undefined` when `multiControllers` is off, the remote isn't a tracked gamepad, the
     * axis index is out of range, or no analog data has been polled yet for that slot (the shared
     * array's "no data" sentinel, -1, is indistinguishable from a real reading otherwise) - callers
     * should fall back to digital 0/1 semantics in that case.
     * @param remote Remote id string, e.g. "BT:1" (see KeyEvent.remote)
     * @param axis Axis index (see AnalogAxis)
     */
    static getAnalogValue(remote: string, axis: number): number | undefined;
    /**
     * Plays a system navigation sound if it exists in default sounds.
     * @param sound Sound name to play
     */
    static playSound(sound: string): void;
    /**
     * Gets the next available sound effect stream.
     * @param id Sound effect ID
     * @returns Index of the stream or -1 if not available
     */
    static getSfxStream(id: number): number;
    /**
     * Gets the current time in the Roku beacon format.
     * Formats time based on configured clock format (12h/24h) and locale.
     * @returns Formatted time string
     */
    static getTime(): string;
    static sleep(ms: number): void;
    /**
     * Lists the live BrightScript component counts by type (empty unless tracking is on).
     * @returns The types with at least one live instance, sorted by name
     */
    static collectObjectCounts(): ObjectCount[];
    /**
     * Adds/Increments the count for a SceneGraph node type in the statistics map.
     * @param nodeType The type of the node to add/increment
     */
    static addNodeStat(nodeType: string): void;
}
