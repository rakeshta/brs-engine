import { SubscribeCallback } from "./util";
import { DeviceInfo, DisplayMode, CaptionStyleOption, PerfStats } from "../core/common";
/** OS 15.3 `Video.captionRenderArea` — where/how captions are rendered on screen. */
export interface CaptionRenderArea {
    mode: "fullscreen" | "auto" | "override";
    overridePlacement: boolean;
    scaleFonts: "off" | "by-width" | "by-height";
    keepSafeMargins: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
}
/**
 * Initializes the display module with canvas and device configuration.
 * Sets up rendering context, aspect ratio, and video subscriptions.
 * @param deviceInfo Device information including display mode
 * @param perfStats Whether to enable performance statistics (defaults to false)
 */
export declare function initDisplayModule(deviceInfo: DeviceInfo, perfStats?: boolean): void;
/**
 * Subscribes an observer to display events.
 * @param observerId Unique identifier for the observer
 * @param observerCallback Callback function to receive events
 */
export declare function subscribeDisplay(observerId: string, observerCallback: SubscribeCallback): void;
/**
 * Unsubscribes an observer from display events.
 * @param observerId Unique identifier of the observer to remove
 */
export declare function unsubscribeDisplay(observerId: string): void;
/**
 * Redraws the display canvas with specified dimensions and settings.
 * @param running Whether the app is currently running
 * @param fullScreen Whether to render in fullscreen mode
 * @param width Optional canvas width
 * @param height Optional canvas height
 * @param dpr Optional device pixel ratio
 */
export declare function redrawDisplay(running?: boolean, fullScreen?: boolean, width?: number, height?: number, dpr?: number): void;
/**
 * Draws a splash screen image on the display canvas.
 * @param imgBmp Image bitmap to display
 * @param icon Whether this is an icon (defaults to false)
 */
export declare function drawSplashScreen(imgBmp: ImageBitmap, icon?: boolean): void;
/**
 * Draws an icon as a splash screen.
 * @param imgBmp Image bitmap to display as icon
 */
export declare function drawIconAsSplash(imgBmp: ImageBitmap): void;
/**
 * Gets a screenshot of the current display buffer.
 * @returns ImageData of the display or null if unavailable
 */
export declare function getScreenshot(): ImageData | null;
/**
 * Enables or disables the `framePainted` and `frameCleared` events.
 *
 * The engine only repaints when the application actually draws something, so a settled app can go a
 * long time without producing a frame. An embedder that mirrors the display elsewhere (for example to
 * a video stream) cannot poll for that efficiently, so these events tell it exactly when the display
 * changed. Disabled by default: when no one is listening the notification costs nothing.
 * @param enabled True to report every display repaint, false to stop
 */
export declare function setFrameNotify(enabled: boolean): void;
/**
 * Gets the display buffer canvas, the source the visible display is drawn from.
 *
 * Unlike the visible `#display` canvas, this carries no overscan guidelines and is at the resolution
 * the app actually renders at, so it is the canvas to copy when mirroring the screen. That resolution
 * is the app's screen size (`roScreen`/`roSGScreen`), which is not necessarily the display mode's:
 * `CreateObject("roScreen", true, 640, 480)` renders 640x480 in any mode. It is the live buffer and
 * must be treated as read-only; the returned object stays valid for the session, but its dimensions
 * change whenever the app's screen does, so re-read them on each frame (a `resolution` event is
 * raised before every change).
 * @returns The display buffer, or null if the display module is not initialized
 */
export declare function getDisplayBuffer(): OffscreenCanvas | null;
/**
 * Updates the display buffer with new image data.
 * @param buffer ImageData to render on the display
 */
export declare function updateBuffer(buffer: ImageData): void;
/**
 * Loads closed caption fonts from the Common FS assets.
 * @param assets ArrayBuffer containing the zipped font assets
 */
export declare function loadCaptionsFonts(assets: ArrayBufferLike): Promise<void>;
/**
 * Marks the beginning or end of the frame to measure performance statistics.
 * @param start True to mark the beginning of the frame, false to mark the end
 */
export declare function statsUpdate(start: boolean): void;
/**
 * Shows the engine's latest performance report in the statistics overlay.
 * @param stats The render thread's figures for the period reported
 * @param tasks The number of task threads running
 */
export declare function updatePerfStats(stats: PerfStats, tasks: number): void;
/**
 * Returns the frame rate the app rendered at in the engine's last performance report, as ECP
 * `query/graphics-frame-rate` reports it. A render thread that stopped reporting (stopped in the
 * debugger, or stuck outside its message loop) is rendering nothing.
 * @returns Frames per second
 */
export declare function getAppFrameRate(): number;
/** Forgets the last app's frame rate, so the next app doesn't report it before its own first report. */
export declare function resetAppFrameRate(): void;
/**
 * Shows the display canvas and sets focus to it.
 */
export declare function showDisplay(): void;
/**
 * Clears the display canvas and optionally cancels animation frames.
 * @param cancelFrame Whether to cancel pending animation frames
 */
export declare function clearDisplay(cancelFrame?: boolean): void;
/**
 * Sets the display mode (480p, 720p, or 1080p).
 * Updates aspect ratio and screen size accordingly.
 * @param mode Display mode to set
 */
export declare function setDisplayMode(mode: DisplayMode): void;
/**
 * Gets the current display mode.
 * @returns Current DisplayMode
 */
export declare function getDisplayMode(): "480p" | "720p" | "1080p";
/**
 * Sets whether the display is enabled or disabled.
 * @param enabled True to enable display, false to disable
 */
export declare function setDisplayState(enabled: boolean): void;
/**
 * Sets the overscan mode.
 * @param mode Overscan mode string
 */
export declare function setOverscanMode(mode: string): void;
/**
 * Gets the current overscan mode.
 * @returns Current overscan mode string
 */
export declare function getOverscanMode(): string;
/**
 * Sets the closed caption mode.
 * @param mode Caption mode string to parse and set
 * @returns True if mode was valid and set, false otherwise
 */
export declare function setCaptionMode(mode: string): boolean;
/**
 * Gets the current closed caption mode.
 * @returns Current caption mode
 */
export declare function getCaptionMode(): "Off" | "On" | "Instant replay" | "When mute";
/**
 * Sets the OS 15.3 `Video.captionRenderArea`, normalizing its attributes with the documented
 * per-mode defaults. `RoAssociativeArray` literals are case-preserving (see
 * `fromAssociativeArray`), so an app writing the documented camelCase keys (`scaleFonts`,
 * `overridePlacement`, `keepSafeMargins`) arrives here with that exact casing — keys are
 * looked up case-insensitively below rather than assumed lowercase.
 * @param area Render-area object posted from the worker (or a bare `{ mode }` reset)
 */
export declare function setCaptionRenderArea(area: {
    [key: string]: any;
}): void;
/**
 * Gets the current OS 15.3 `Video.captionRenderArea` state.
 * @returns A copy of the current caption render area
 */
export declare function getCaptionRenderArea(): CaptionRenderArea;
/**
 * Sets whether the trick play bar is visible.
 * @param enabled True to show trick play bar
 */
export declare function setTrickPlayBar(enabled: boolean): void;
/**
 * Sets whether the app supports closed captions.
 * @param support True if captions are supported
 */
export declare function setSupportCaptions(support: boolean): void;
/**
 * Sets the closed caption style options.
 * @param style Optional array of CaptionStyleOption
 */
export declare function setCaptionStyle(style?: CaptionStyleOption[]): void;
/**
 * Sets the application-specific caption style.
 * @param style Array of CaptionStyleOption from the app
 */
export declare function setAppCaptionStyle(style: CaptionStyleOption[]): void;
/**
 * Enables or disables performance statistics display.
 * @param show True to show statistics, false to hide
 * @returns Whether statistics are now shown
 */
export declare function enableStats(show: boolean): boolean;
