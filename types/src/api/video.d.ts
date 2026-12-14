import { SubscribeCallback } from "./util";
import { DeviceInfo } from "../core/common";
export declare let player: HTMLVideoElement;
/**
 * Initializes the video module with shared array buffer and device configuration.
 * Sets up video player event listeners and state tracking.
 * @param array Shared Int32Array for inter-thread communication
 * @param deviceInfo Device information including locale and language preferences
 * @param mute Initial mute state (defaults to false)
 */
export declare function initVideoModule(array: Int32Array, deviceInfo: DeviceInfo, mute?: boolean): void;
/**
 * Subscribes an observer to video events.
 * @param observerId Unique identifier for the observer
 * @param observerCallback Callback function to receive events
 */
export declare function subscribeVideo(observerId: string, observerCallback: SubscribeCallback): void;
/**
 * Unsubscribes an observer from video events.
 * @param observerId Unique identifier of the observer to remove
 */
export declare function unsubscribeVideo(observerId: string): void;
/**
 * Handles video playback events from the engine.
 * Processes commands like play, load, stop, pause, resume, mute, loop, next, seek, audio, subtitle.
 * @param eventData Comma-separated event string with command and parameters
 */
export declare function handleVideoEvent(eventData: string): void;
/**
 * Mutes or unmutes video audio output.
 * @param mute True to mute video, false to unmute (defaults to false)
 */
export declare function muteVideo(mute?: boolean): void;
/**
 * Checks if video is currently muted by the UI.
 * @returns True if UI mute is enabled
 */
export declare function isVideoMuted(): boolean;
/** The video player's state as ECP `query/media-player` reports it. */
export interface MediaPlayerInfo {
    /** `play`, `pause`, `buffering`, `finished` or `close`. */
    state: string;
    error: boolean;
    /** Playback position in milliseconds, while a stream is open. */
    position?: number;
    /** Stream duration in milliseconds, when it is known and finite. */
    duration?: number;
    isLive?: boolean;
}
/**
 * Gets the video player's state for ECP `query/media-player`.
 * @returns The player state, position and duration
 */
export declare function getMediaPlayerInfo(): MediaPlayerInfo;
/**
 * Switches video playback state (play/pause).
 * @param play True to resume playback, false to pause
 */
export declare function switchVideoState(play: boolean): void;
/**
 * Gets the list of supported video codecs and containers in the current browser.
 * @returns Map with 'codecs' and 'containers' arrays of supported formats
 */
export declare function videoFormats(): Map<string, string[]>;
/**
 * Adds a video file to the package video registry.
 * @param path Path identifier for the video
 * @param data Blob data for the video file
 */
export declare function addVideo(path: string, data: Blob): void;
/**
 * Sets a new video playlist, stopping any current playback.
 * @param newList Array of video objects with url and format properties
 */
export declare function addVideoPlaylist(newList: any[]): void;
/**
 * Resets all video state and clears the playlist and package videos.
 */
export declare function resetVideo(): void;
/**
 * Returns the text of every active subtitle cue, from both player.textTracks (HLS) and dashActiveCues.
 */
export declare function getActiveSubtitleLines(): string[];
/**
 * Initializes DRM detection asynchronously and updates device data.
 * Should be called during module initialization.
 */
export declare function initDrmDetection(): void;
