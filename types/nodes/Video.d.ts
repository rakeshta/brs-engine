import { Group } from "./Group";
import { FieldKind, FieldModel } from "../SGTypes";
import { AAMember, Interpreter, BrsType, FlexObject, IfDraw2D, MediaTrack, SegmentRecord } from "brs-engine";
export declare class Video extends Group {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly titleText;
    private readonly contentTitles;
    private readonly audioTracks;
    private readonly subtitleTracks;
    private readonly clockText;
    /** The sgRoot.clockMinute the clock was last refreshed for. */
    private clockMinute;
    private readonly spinner;
    private readonly pausedIcon;
    private readonly trickPlayBar;
    private readonly bufferingBar;
    private readonly retrievingBar;
    private readonly backgroundOverlay;
    private lastPressHandled;
    private enableUI;
    private enableTrickPlay;
    private showHeader;
    private showPaused;
    private showTrickPlay;
    private trickPlayPos;
    private seekMode;
    private seekLevel;
    private seekTimeout;
    private statusChanged;
    private seeking;
    private hasPresented;
    constructor(members?: AAMember[], name?: string);
    get(index: BrsType): BrsType;
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setState(eventType: number, eventIndex: number): void;
    private resetContent;
    setContentIndex(index: number): void;
    setDuration(duration: number): void;
    setPosition(position: number): void;
    /**
     * Applies a segment record from the player: a segment that started playing, one that finished
     * downloading, or the live playlist's wall-clock offset. Keys, types and order follow a device
     * (video-segment-probe), which differ from the documented ones.
     * @param record Segment record written by the player
     */
    applySegmentRecord(record: SegmentRecord): void;
    setCurrentAudioTrack(trackIdx: number): void;
    setAudioTracks(tracks: MediaTrack[]): void;
    setCurrentSubtitleTrack(trackIdx: number): void;
    setSubtitleTracks(tracks: MediaTrack[]): void;
    setCaptionStyle(styles: FlexObject): void;
    setBufferingStatus(percent: number): void;
    setErrorFields(errorCode: number): void;
    serializesChildren(): boolean;
    private isFullscreen;
    private uiVisible;
    showUI(show: boolean): void;
    handleKey(key: string, press: boolean): boolean;
    private handleLeftRight;
    private handleRewFastForward;
    private updateSeekStep;
    protected renderNodeContent(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    private resetSeeking;
    private checkContentChanged;
    private formatContent;
}
//# sourceMappingURL=Video.d.ts.map