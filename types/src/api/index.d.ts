import { SubscribeCallback } from "./util";
import { AppExitReason, DeviceInfo, RemoteType, GraphicsData, SgNodesData, ObjectCount, RendezvousEvent } from "../core/common";
export { deviceData, loadAppZip, updateAppZip, getSerialNumber, mountExt, umountExt } from "./package";
export { encryptPackage, decryptPackage, isEncryptedPackage } from "../core/packageEncryption";
export { setControlMode, getControlMode, setCustomKeys, setCustomPadButtons, setCustomExtendedPadButtons, sendInput, setDebugState, getDebugState, } from "./control";
export { setDisplayMode, getDisplayMode, setOverscanMode, getOverscanMode, setCaptionMode, getCaptionMode, setCaptionStyle, enableStats, getScreenshot, setFrameNotify, getDisplayBuffer, } from "./display";
export { getMediaPlayerInfo } from "./video";
export type { MediaPlayerInfo } from "./video";
export { setStreamSocketProvider, deliverStreamSocketEvent } from "./streamSocketHost";
export type { StreamSocketCommand, StreamSocketProvider } from "./streamSocketHost";
export { DeviceInfo, DefaultDeviceInfo, Platform, AppExitReason, SupportedExtension } from "../core/common";
/**
 * Initializes the BrightScript engine with device configuration and options.
 * Sets up display, control, video, sound, and task modules.
 * @param customDeviceInfo Optional partial DeviceInfo to customize device configuration
 * @param options Optional configuration object with flags for debugging, stats, etc.
 */
export declare function initialize(customDeviceInfo?: Partial<DeviceInfo>, options?: any): Promise<void>;
/**
 * Subscribes an observer to receive events from the BrightScript engine.
 * @param observerId Unique identifier for the observer
 * @param observerCallback Callback function to receive events
 */
export declare function subscribe(observerId: string, observerCallback: SubscribeCallback): void;
/**
 * Unsubscribes an observer from receiving engine events.
 * @param observerId Unique identifier of the observer to remove
 */
export declare function unsubscribe(observerId: string): void;
/**
 * Executes a BrightScript application from a zip package or source file.
 * @param filePath Path to the file (used for identification)
 * @param fileData File data (Blob or similar)
 * @param options Optional execution options (clearDisplayOnExit, password, etc.)
 * @param deepLink Optional deep link parameters to pass to the app
 */
export declare function execute(filePath: string, fileData: any, options?: any, deepLink?: Map<string, string>): void;
/**
 * Terminates the currently running BrightScript application.
 * Cleans up resources, updates app state, and notifies observers.
 * @param reason Reason for termination (defaults to Unknown)
 */
export declare function terminate(reason?: AppExitReason): void;
/**
 * Returns the current version of the BrightScript engine API.
 * @returns Version string
 */
export declare function getVersion(): string;
/**
 * Requests a redraw of the display canvas.
 * @param fullScreen Whether to render in fullscreen mode
 * @param width Optional canvas width
 * @param height Optional canvas height
 * @param dpr Optional device pixel ratio
 */
export declare function redraw(fullScreen: boolean, width?: number, height?: number, dpr?: number): void;
/**
 * Gets the current audio mute state (both sound and video).
 * @returns True if audio is muted
 */
export declare function getAudioMute(): boolean;
/**
 * Sets the audio mute state for both sound and video.
 * @param mute True to mute audio, false to unmute
 */
export declare function setAudioMute(mute: boolean): void;
/**
 * Gets whether SceneGraph cross-thread rendezvous tracing is enabled.
 * @returns True if rendezvous tracing is on
 */
export declare function getRendezvousLog(): boolean;
/**
 * Enables or disables SceneGraph cross-thread rendezvous tracing — the equivalent of Roku's
 * `logrendezvous` and of the CLI's `-z` flag. Each crossing then reports a pair of `debug` events to
 * subscribers, mirroring Roku's own console lines: a `[sg.node.BLOCK] Rendezvous[N] at <file>(<line>)`
 * when the wait begins, and a `[sg.node.UNBLOCK] Rendezvous[N] completed in X.XXX s` when it ends
 * (the duration clause is omitted when it rounds to zero). `N` is a monotonic id shared by every
 * thread. When `deviceInfo.logLevel` is `LogLevel.Debug`, both lines also carry the action and
 * target (`get`/`set`/`call` and the `type.key` accessed) — detail Roku's own console does not show.
 *
 * Takes effect immediately, including on Task threads already running: the flag lives in the shared
 * control array, which every thread reads. It is also recorded on the device info so a Task started
 * later inherits the current setting, and it persists across `execute()` calls until changed.
 *
 * Tracing is verbose on task-heavy apps — expect a BLOCK/UNBLOCK pair per field read, write and
 * method call that crosses a thread.
 * @param enable True to trace rendezvous, false to stop
 */
export declare function setRendezvousLog(enable: boolean): void;
/**
 * Gets whether ECP-style SceneGraph rendezvous tracking is enabled — the equivalent of Roku's
 * `sgrendezvous/track` state. Independent of {@link getRendezvousLog}.
 * @returns True if rendezvous events are being tracked
 */
export declare function getRendezvousTracking(): boolean;
/**
 * Enables or disables ECP-style SceneGraph rendezvous tracking — the equivalent of Roku's
 * `sgrendezvous/track` and `sgrendezvous/untrack` ECP commands. Unlike {@link setRendezvousLog} (which
 * prints console lines), enabling this collects structured `RendezvousEvent` records for
 * {@link requestRendezvousEvents} and the `rendezvous` event, so a host application can implement its
 * own ECP `sgrendezvous` route by calling into this API. Enabling clears any previously queued events,
 * matching Roku's "tracking a different app clears any queued rendezvous events" behavior.
 * @param enable True to start tracking, false to stop
 */
export declare function setRendezvousTracking(enable: boolean): void;
/**
 * Returns the rendezvous events queued since tracking was enabled or the previous call to this
 * function, then drains the queue and drop count for the next window — mirroring the "since tracking
 * was enabled, or since the previous call" semantics of Roku's `query/sgrendezvous`.
 * @returns The queued events and the count of events dropped because the queue exceeded its cap
 */
export declare function requestRendezvousEvents(): {
    events: RendezvousEvent[];
    dropCount: number;
};
/**
 * Sends a key down event to the running application.
 * @param key Key name (e.g., "up", "select", "back")
 * @param remote Optional remote type (defaults to ECP)
 * @param index Optional remote index
 */
export declare function sendKeyDown(key: string, remote?: RemoteType, index?: number): void;
/**
 * Sends a key up event to the running application.
 * @param key Key name (e.g., "up", "select", "back")
 * @param remote Optional remote type (defaults to ECP)
 * @param index Optional remote index
 */
export declare function sendKeyUp(key: string, remote?: RemoteType, index?: number): void;
/**
 * Sends a key press (down + up) event to the running application.
 * @param key Key name (e.g., "up", "select", "back")
 * @param delay Delay in milliseconds between key down and up (defaults to 300ms)
 * @param remote Optional remote type (defaults to ECP)
 * @param index Optional remote index
 */
export declare function sendKeyPress(key: string, delay?: number, remote?: RemoteType, index?: number): void;
/**
 * Sends a debug command to the running application.
 * Supports debugger commands like "break", "pause", or expressions.
 * @param command Debug command string
 * @returns True if the command was handled
 */
export declare function debug(command: string): boolean;
/**
 * Requests the current graphics/texture-memory state (r2d2-bitmaps) from the running app.
 * Sets the request flag in the shared buffer; the worker collects the data and posts it
 * back, which also dispatches a "bitmaps" event to subscribers.
 * @param timeoutMs How long to wait for a response before resolving with undefined
 * @returns A promise resolving with the graphics data, or undefined on timeout
 */
export declare function requestBitmaps(timeoutMs?: number): Promise<GraphicsData | undefined>;
/**
 * Requests the running app's SceneGraph UI tree, as ECP `query/app-ui` reports it on a device.
 * Sets the request flag in the shared buffer; the render thread serializes the scene from its
 * message loop and posts it back.
 * @param timeoutMs How long to wait for a response before resolving with undefined
 * @returns A promise resolving with the scene element XML (empty when no scene is shown, as for an
 *          app without SceneGraph), or undefined when no app is running or the render thread did not
 *          answer in time
 */
export declare function requestAppUi(timeoutMs?: number): Promise<string | undefined>;
/**
 * Requests the running app's SceneGraph nodes, as ECP `query/sgnodes` lists them on a device.
 * @param scope `all` (the scene and everything under it), `roots` (nodes without a parent), or
 *              `nodes:<id>` (every node whose id is `<id>`)
 * @param timeoutMs How long to wait for a response before resolving with undefined
 * @returns A promise resolving with the node elements and their count, or undefined
 */
export declare function requestSgNodes(scope: string, timeoutMs?: number): Promise<SgNodesData | undefined>;
/**
 * Requests the running app's live BrightScript component counts (ECP `query/app-object-counts`).
 * The engine only counts components while resource tracking (`debugOnCrash`) is on.
 * @param timeoutMs How long to wait for a response before resolving with undefined
 * @returns A promise resolving with the counts by type, or undefined
 */
export declare function requestObjectCounts(timeoutMs?: number): Promise<ObjectCount[] | undefined>;
/**
 * Returns the running app's rendering frame rate (ECP `query/graphics-frame-rate`), measured over
 * the engine's last one-second performance report. An app that is not drawing reports 0.
 * @returns Frames per second, or 0 when no app is running
 */
export declare function getFrameRate(): number;
/**
 * Runs the `sgperf` debug command: counts the SceneGraph node calls each thread makes (nodes created,
 * operations on existing nodes, and how many of those rendezvoused with another thread).
 * @param command `start` enables counting, `stop` disables it, `clear` resets the counters and
 *   `report` returns them
 * @returns The report's lines for `report`, an empty string for the other commands, or a usage
 *   line for an unknown one
 */
export declare function sgPerf(command: string): string;
/**
 * Updates the app in the device app list with current app state.
 * Synchronizes currentApp object with deviceData.appList.
 */
export declare function updateAppList(): void;
/**
 * Updates memory usage information in the shared array.
 * Uses provided values or queries Chromium performance.memory API.
 * @param usedMemory Optional used memory in KB
 * @param totalMemory Optional total memory in KB
 */
export declare function updateMemoryInfo(usedMemory?: number, totalMemory?: number): void;
