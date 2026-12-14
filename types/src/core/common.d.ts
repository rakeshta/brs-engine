export interface DeviceInfo {
    developerId: string;
    friendlyName: string;
    deviceModel: string;
    firmwareVersion: string;
    serialNumber: string;
    clientId: string;
    RIDA: string;
    customerId: string;
    countryCode: string;
    timeZone: string;
    timeZoneIANA: string;
    timeZoneAuto: boolean;
    timeZoneOffset: number;
    locale: SupportedLocale;
    clockFormat: string;
    displayMode: DisplayMode;
    captionMode: CaptionMode;
    captionStyle: CaptionStyleOption[];
    captionLanguage: SupportedLanguage;
    assets: ArrayBufferLike;
    maxSimulStreams: 1 | 2;
    remoteControls: RemoteControl[];
    customFeatures: string[];
    connectionInfo: ConnectionInfo;
    localIps: string[];
    startTime: number;
    audioVolume: number;
    audioLanguage: SupportedLanguage;
    autoPlayEnabled: boolean;
    maxFps: number;
    minVideoBufferMs?: number;
    tmpVolSize: number;
    cacheFSVolSize: number;
    logLevel: LogLevel;
    registry?: Map<string, string>;
    registryBuffer?: SharedArrayBuffer;
    cacheFSBuffer?: SharedArrayBuffer;
    channelCredentials?: Map<string, string>;
    channelCredBuffer?: SharedArrayBuffer;
    models?: Map<string, string[]>;
    audioCodecs?: string[];
    videoFormats?: Map<string, string[]>;
    drmInfo?: Map<string, DrmInfoEntry>;
    appList?: AppData[];
    entryPoint?: boolean;
    debugOnCrash?: boolean;
    logRendezvous?: boolean;
    /** Plays SceneGraph nodes' intrinsic UI motion (PanelSet slides, list/grid focus scrolling). Default true. */
    uiTransitions?: boolean;
    corsProxy?: string;
    extensions?: Map<SupportedExtension, string>;
}
export declare enum LogLevel {
    Debug = 0,
    Warning = 1,
    Error = 2
}
export type SupportedLocale = "en_US" | "en_GB" | "en_CA" | "en_AU" | "fr_CA" | "es_ES" | "es_MX" | "de_DE" | "it_IT" | "pt_BR";
export type SupportedLanguage = "en" | "es" | "fr" | "de" | "it" | "pt" | "ru" | "tr" | "pl" | "uk" | "rm" | "nl" | "hr" | "hu" | "el" | "cs" | "sv";
export declare const DisplayModes: readonly ["480p", "720p", "1080p"];
export type DisplayMode = (typeof DisplayModes)[number];
export declare const CaptionModes: readonly ["Off", "On", "Instant replay", "When mute"];
export type CaptionMode = (typeof CaptionModes)[number];
/**
 * Parses a caption mode string into a CaptionMode type.
 * @param mode The caption mode string to parse
 * @returns The parsed CaptionMode or undefined if invalid
 */
export declare function parseCaptionMode(mode: string): CaptionMode | undefined;
export declare const DefaultCertificatesFile = "common:/certs/ca-bundle.crt";
export declare const Platform: PlatformInfo;
export declare const DefaultDeviceInfo: DeviceInfo;
export declare const CaptionFonts: Map<string, string>;
export declare const CaptionSizes: Map<string, number[]>;
export declare const CaptionColors: Map<string, string>;
export declare const CaptionOpacities: Map<string, number>;
export declare const CaptionOptions: Map<string, string[]>;
export type CaptionStyleOption = {
    id: string;
    style: string;
};
/**
 * Supported Extensions Enumerator
 *
 * This enumerator is used to define the supported BrightScript extensions
 *
 */
export declare enum SupportedExtension {
    SceneGraph = "brs-scenegraph",
    SDK1 = "brs-sdk1",// Legacy SDK1 extension - planned
    BrightSign = "brs-brightsign"
}
/**
 * Extension Information Type
 */
export type ExtensionInfo = {
    name: string;
    library: string;
    version: string;
};
/**
 * Returns the cachefs: volume buffer shared by every app the host runs, replaced with an empty one
 * when the configured volume size changes. Unlike a device, it is not segregated by developer ID.
 * @param device Device configuration with the volume size
 * @returns SharedArrayBuffer backing the cachefs: volume
 */
export declare function getCacheVolume(device: DeviceInfo): SharedArrayBuffer;
/** Type guard to check if a value is an ExtensionInfo object.
 * @param value the value to check
 * @returns true if the value is an ExtensionInfo object, false otherwise
 */
export declare function isExtensionInfo(value: any): value is ExtensionInfo;
/**
 * Posted by a Node worker thread once the engine bundle, including its native modules, has loaded.
 * A host must not terminate a worker before this: see `src/node/workerLoad.ts`.
 */
export interface WorkerReady {
    workerReady: true;
}
/** Type guard to check if a value is a WorkerReady message.
 * @param value the value to check
 * @returns true if the value is a WorkerReady message, false otherwise
 */
export declare function isWorkerReady(value: any): value is WorkerReady;
/**
 * Frame (screen pixels) data wrapper used to send ImageData across Node worker_threads.
 * node-canvas `ImageData` exposes width/height as prototype getters, which are lost by the
 * structured clone, so the worker flattens frames into this plain shape and the host revives
 * them into a real ImageData instance.
 */
export type FrameData = {
    frameData: Uint8ClampedArray;
    frameWidth: number;
    frameHeight: number;
};
/** Type guard to check if a value is a FrameData object.
 * @param value the value to check
 * @returns true if the value is a FrameData object, false otherwise
 */
export declare function isFrameData(value: any): value is FrameData;
/**
 * Realm-safe type-brand check: `instanceof` fails for objects deserialized from another JS
 * realm (e.g. worker_threads messages received while running under a VM-sandboxed test
 * runner pool, such as Vitest's `vmThreads`), so
 * built-in kinds are matched by their `Object.prototype.toString` brand instead.
 * @param value the value to check
 * @param brand the built-in type name (e.g. "SharedArrayBuffer", "Map", "Uint8ClampedArray")
 * @returns true if the value is of the given built-in kind, false otherwise
 */
export declare function isTypeOf(value: any, brand: string): boolean;
/**
 * Registry Data Interface
 */
export interface RegistryData {
    readonly current: Map<string, string>;
    readonly removed: string[];
    isDirty: boolean;
}
/**
 * Channel credential store contents (see `BrsDevice.channelCredentials`), posted to the host whenever
 * an app stores an artifact, so it can persist the store.
 */
export interface ChannelCredData {
    readonly channelCredentials: Map<string, string>;
}
/**
 * Type guard to check if a value is a ChannelCredData object.
 * @param value the value to check
 * @returns true if the value is a ChannelCredData object, false otherwise
 */
export declare function isChannelCredData(value: any): value is ChannelCredData;
/**
 * Type guard to check if a value is a RegistryData object.
 * @param value the value to check
 * @returns true if the value is a RegistryData object, false otherwise
 */
export declare function isRegistryData(value: any): value is RegistryData;
/**
 * Graphics (texture memory) debug data, modeling Roku's internal `roGraphics`
 * object exposed via ECP `query/r2d2-bitmaps` and telnet `r2d2_bitmaps`. It lists
 * every bitmap currently loaded into texture memory (and the registered fonts),
 * plus the system/texture memory totals.
 */
export interface GraphicsBitmap {
    address: string;
    width: number;
    height: number;
    bpp: number;
    size: number;
    name: string;
}
export interface GraphicsData {
    timestamp: number;
    channelId: string;
    systemMemory: {
        used: number;
    };
    textureMemory: {
        used: number;
        available: number;
        max: number;
    };
    bitmaps: GraphicsBitmap[];
}
/**
 * Type guard to check if a value is a graphics debug message ({ graphics: GraphicsData }).
 * @param value the value to check
 * @returns true if the value wraps a GraphicsData object, false otherwise
 */
export declare function isGraphicsData(value: any): value is {
    graphics: GraphicsData;
};
/**
 * Type guard to check if a value is a SceneGraph UI tree message ({ appUi: string }), the scene
 * element the render thread serializes for ECP `query/app-ui`.
 * @param value the value to check
 * @returns true if the value wraps the UI tree XML, false otherwise
 */
export declare function isAppUiData(value: any): value is {
    appUi: string;
};
/** SceneGraph nodes as ECP `query/sgnodes` lists them: the node elements and how many there are. */
export type SgNodesData = {
    xml: string;
    count: number;
};
/**
 * Type guard to check if a value is a SceneGraph nodes message ({ sgNodes: SgNodesData }), which the
 * render thread serializes for ECP `query/sgnodes`.
 * @param value the value to check
 * @returns true if the value wraps the node list, false otherwise
 */
export declare function isSgNodesData(value: any): value is {
    sgNodes: SgNodesData;
};
/** Live BrightScript component counts by type, as ECP `query/app-object-counts` reports them. */
export type ObjectCount = {
    type: string;
    count: number;
};
/**
 * Type guard to check if a value is an object counts message ({ objectCounts: ObjectCount[] }).
 * @param value the value to check
 * @returns true if the value wraps the object counts, false otherwise
 */
export declare function isObjectCountsData(value: any): value is {
    objectCounts: ObjectCount[];
};
/** Render-thread figures the worker reports once a second, for the performance overlay. */
export interface PerfStats {
    /** Length of the period reported, in seconds. */
    seconds: number;
    /** Frames sent to the display. */
    frames: number;
    /** Frames replaced by the next one before the display drew them. */
    dropped: number;
    /** Time spent painting the frames sent, and reading their pixels back, in ms. */
    paintMs: number;
    readMs: number;
    /** Share of the period the thread was running rather than idle (0-1). */
    busy: number;
}
/**
 * Type guard for the performance report message.
 * @param value Message received from the worker.
 * @returns True when the message carries a performance report.
 */
export declare function isPerfStatsData(value: any): value is {
    perfStats: PerfStats;
};
export declare const MaxTextureMemory = 100000000;
/**
 * A single cross-thread SceneGraph rendezvous, as reported by ECP `query/sgrendezvous`. Collected at
 * the same instrumentation points as the `logrendezvous` console trace, but only when ECP tracking
 * (`sgrendezvous/track`) is active.
 */
export interface RendezvousEvent {
    id: number;
    startTm: number;
    endTm: number;
    line: number;
    file: string;
}
/**
 * Type guard to check if a value is a rendezvous debug message ({ rendezvous: RendezvousEvent }).
 * @param value the value to check
 * @returns true if the value wraps a RendezvousEvent object, false otherwise
 */
export declare function isRendezvousEvent(value: any): value is {
    rendezvous: RendezvousEvent;
};
export type AppPayload = {
    device: DeviceInfo;
    launchTime: number;
    manifest: Map<string, string>;
    deepLink: Map<string, string>;
    paths: PkgFilePath[];
    source: string[];
    extensions?: SupportedExtension[];
    pkgZip?: ArrayBuffer;
    extZip?: SharedArrayBuffer;
    password?: string;
    root?: string;
    ext?: string;
};
/**
 * Type guard to check if a value is an AppPayload object.
 * @param value The value to check
 * @returns True if the value is a valid AppPayload
 */
export declare function isAppPayload(value: any): value is AppPayload;
export type TaskPayload = {
    device: DeviceInfo;
    manifest: Map<string, string>;
    taskData: TaskData;
    extensions?: SupportedExtension[];
    paths: PkgFilePath[];
    pkgZip?: ArrayBuffer;
    extZip?: SharedArrayBuffer;
    password?: string;
    root?: string;
    ext?: string;
};
/**
 * Type guard to check if a value is a TaskPayload object.
 * @param value The value to check
 * @returns True if the value is a valid TaskPayload
 */
export declare function isTaskPayload(value: any): value is TaskPayload;
/**
 * An app's task payload without its task: a worker given one loads the app ahead of time, then runs
 * the first TaskPayload it receives.
 */
export type TaskPrepPayload = Omit<TaskPayload, "taskData"> & {
    prepare: true;
};
/**
 * Type guard to check if a value is a TaskPrepPayload object.
 * @param value The value to check
 * @returns True if the value is a valid TaskPrepPayload
 */
export declare function isTaskPrepPayload(value: any): value is TaskPrepPayload;
export declare enum TaskState {
    INIT = 0,
    RUN = 1,
    STOP = 2,
    DONE = 3
}
export type TaskData = {
    id: number;
    name: string;
    state: TaskState;
    buffer?: SharedArrayBuffer;
    /** Phase 3a: dedicated buffer for direct render→task rendezvous responses (bypasses the broker). */
    directToTask?: SharedArrayBuffer;
    /** Phase 3b: dedicated buffer for direct render→task fan-out of observed-field updates. */
    fanout?: SharedArrayBuffer;
    /** Dedicated buffer for replies to a render-initiated `callFunc` request. See `Task.requestTaskMethodCall`. */
    callBack?: SharedArrayBuffer;
    tmp?: SharedArrayBuffer;
    cacheFS?: SharedArrayBuffer;
    m?: any;
    /** roSGNodeEvents queued on ports held by the task's `m` before launch, keyed by m entry name. */
    portEvents?: Record<string, any[]>;
    render?: string;
};
/**
 * Type guard to check if a value is a TaskData object.
 * @param value The value to check
 * @returns True if the value is a valid TaskData
 */
export declare function isTaskData(value: any): value is TaskData;
export type SyncAction = "set" | "get" | "nil" | "ack" | "call" | "resp" | "post";
export declare function isSyncAction(value: any): value is SyncAction;
export type SyncType = "global" | "task" | "scene" | "node";
export declare function isSyncType(value: any): value is SyncType;
export type ThreadUpdate = {
    id: number;
    action: SyncAction;
    type: SyncType;
    address: string;
    key: string;
    value: any;
    requestId?: number;
    /** Marks a request/reply that must travel over the dedicated `callBackBuffer`, not the broker. */
    direct?: true;
};
/**
 * Type guard to check if a value is a ThreadUpdate object.
 * @param value The value to check
 * @returns True if the value is a valid ThreadUpdate
 */
export declare function isThreadUpdate(value: any): value is ThreadUpdate;
/**
 * Generates a unique hexadecimal address.
 *
 * The address combines a 24-bit random prefix with a monotonic per-process sequence suffix. The
 * sequence guarantees uniqueness within a single thread/worker, while the random prefix makes
 * collisions across threads (each of which has its own sequence) astronomically unlikely. This
 * replaces the previous 24-bit random-only scheme, whose ~16M space risked birthday-paradox
 * collisions in large, long-lived scenes.
 * @returns A unique hex string in uppercase format (e.g., "A1B2C3000001").
 */
export declare function genHexAddress(): string;
export type PkgFilePath = {
    id: number;
    url: string;
    type: "source" | "pcode";
};
export declare enum AppExitReason {
    Unknown = "EXIT_UNKNOWN",
    Crashed = "EXIT_BRIGHTSCRIPT_CRASH",
    Stopped = "EXIT_BRIGHTSCRIPT_STOP",
    UnkFunction = "EXIT_BRIGHTSCRIPT_UNK_FUNC",
    UserNav = "EXIT_USER_NAV",
    Settings = "EXIT_SETTINGS_UPDATE",
    PowerMode = "EXIT_POWER_MODE",
    Packaged = "EXIT_PACKAGER_DONE",
    Invalid = "EXIT_INVALID_PCODE",
    NoPassword = "EXIT_MISSING_PASSWORD",
    UnpackFail = "EXIT_UNPACK_FAILED"
}
export type AppData = {
    id: string;
    title: string;
    subtitle?: string;
    version: string;
    path?: string;
    icon?: string;
    password?: string;
    exitReason?: AppExitReason;
    exitTime?: number;
    params?: Map<string, string>;
    running?: boolean;
};
/**
 * Type guard to check if a value is an AppData object.
 * @param value The value to check
 * @returns True if the value is a valid AppData
 */
export declare function isAppData(value: any): value is AppData;
/**
 * NDK Start Interface
 */
export type NDKStart = {
    app: "roku_browser" | "SDKLauncher";
    params: string[];
    env: string[];
};
/**
 * Type guard to check if a value is an NDKStart object.
 * @param value The value to check
 * @returns True if the value is a valid NDKStart
 */
export declare function isNDKStart(value: any): value is NDKStart;
export type RemoteControl = {
    model: number;
    features: string[];
};
export type PlatformInfo = {
    inBrowser: boolean;
    inChromium: boolean;
    inFirefox: boolean;
    inSafari: boolean;
    inElectron: boolean;
    inAndroid: boolean;
    inIOS: boolean;
    inMacOS: boolean;
    inWindows: boolean;
    inLinux: boolean;
    inChromeOS: boolean;
};
export type ConnectionInfo = {
    type: "WiFiConnection" | "WiredConnection" | "";
    name: string;
    ip: string;
    gateway: string;
    quality: "Excellent" | "Good" | "Fair" | "Poor";
    dns?: string[];
    protocol?: string;
    ssid?: string;
};
export declare enum DataType {
    DBG = 0,// Debug Command
    DBT = 1,// Debug Thread Id
    BUF = 2,// Buffer flag
    VDO = 3,// Video Event
    VDX = 4,// Video Event Index
    VSE = 5,// Video Selected
    VLP = 6,// Video Load Progress
    VPS = 7,// Video Position
    VDR = 8,// Video Duration
    VAT = 9,// Video Audio Track
    VTT = 10,// Video Text Track
    SND = 11,// Sound Event
    SDX = 12,// Sound Event Index
    SPS = 13,// Sound Position
    SDR = 14,// Sound Duration
    WAV = 15,// Wave Audio
    WAV1 = 16,// Reserved for second stream
    WAV2 = 17,// Reserved for third stream
    EVE = 18,// External Volume Event
    MUHS = 19,// Memory Used Heap Size
    MHSL = 20,// Memory Heap Size Limit
    MBWD = 21,// Measured Bandwidth
    CEC = 22,// Consumer Electronics Control
    HDMI = 23,// HDMI Status
    RHB = 24,// Render Thread Heartbeat (statement counter, render thread writes only)
    RDN = 25,// Rendezvous sequence Number (monotonic id shared by all threads for logRendezvous tracing)
    RDT = 26,// Rendezvous Data Tracking (0/1), ECP `sgrendezvous` track/untrack state
    RDZ = 27,// Rendezvous Logging (0/1), enable/disable logRendezvous console trace
    GPX = 28,// Multiple Controllers Support (0/1), mirrors the `multi_controllers` manifest flag
    TID = 29,// Task Thread Id (last id assigned, shared by all threads so nested Tasks never collide)
    INS = 30,// Input Sequence (count of ECP /input payloads stored in the input ring)
    RID = 31,// Remote Id
    KEY = 32,// Key Code
    MOD = 33
}
export declare const ExtVolInitialSize: number;
export declare const ExtVolMaxSize: number;
export declare const RegistryInitialSize: number;
export declare const RegistryMaxSize: number;
export declare const ChannelCredInitialSize: number;
export declare const ChannelCredMaxSize: number;
/** Largest artifact a single app may store, in UTF-8 bytes (an engine limit; Roku documents none). */
export declare const ChannelCredMaxDataSize: number;
export declare const KeyBufferSize = 5;
export declare const KeyArraySpots = 3;
export declare const MaxControllers = 4;
export declare const AnalogAxesPerController = 6;
export declare const AnalogBufferIndex: number;
export declare const AnalogBufferSize: number;
export declare const DataBufferIndex: number;
export declare const DataBufferSize = 1024;
export declare const InputBufferIndex: number;
export declare const InputSlots = 8;
export declare const InputSlotSize = 1024;
export declare const InputBufferSize: number;
export declare const SegmentBufferIndex: number;
export declare const SegmentSlots = 8;
export declare const SegmentSlotSize = 4096;
export declare const SgPerfBufferIndex: number;
export declare const SgPerfSlots = 64;
export declare const SgPerfSlotSize = 4;
export declare const SgPerfOtherThreads = 2147483647;
/** The kinds of node call `sgperf` counts, as offsets into a thread's slot. */
export declare enum NodeCall {
    Create = 1,
    Operation = 2,
    Rendezvous = 3
}
export declare const SharedArraySize: number;
export declare enum RemoteType {
    IR = 10,// Infra Red (default)
    WD = 20,// Wifi Direct (keyboard simulation)
    BT = 30,// Bluetooth (gamepad simulation)
    SIM = 40,// Simulated
    ECP = 50,// External Control Protocol
    RMOB = 60
}
export interface KeyEvent {
    remote: string;
    key: number;
    mod: number;
}
export declare enum AnalogAxis {
    LeftX = 0,
    LeftY = 1,
    RightX = 2,
    RightY = 3,
    LeftTrigger = 4,
    RightTrigger = 5
}
/**
 * Shared-array base index for a remote's analog state slice, or -1 when not applicable (only
 * Bluetooth gamepad remotes within `MaxControllers` get one). Shared by the writer
 * (src/api/control.ts, main thread) and the reader (BrsDevice, worker thread) so both sides
 * agree on the wire layout.
 */
export declare function analogSlotBase(remoteType: RemoteType, remoteIdx: number): number;
export declare const DebugPrompt = "Brightscript Debugger> ";
export declare enum DebugCommand {
    BSCS = 0,
    BT = 1,
    CLASSES = 2,
    CONT = 3,
    EXIT = 4,
    EXPR = 5,
    HELP = 6,
    LAST = 7,
    LIST = 8,
    NEXT = 9,
    SGNODES = 10,
    STATS = 11,
    STEP = 12,
    THREAD = 13,
    THREADS = 14,
    VAR = 15,
    BREAK = 16,
    PAUSE = 17
}
export declare enum MediaEvent {
    Selected = 0,
    Full = 1,
    Partial = 2,
    Paused = 3,
    Resumed = 4,
    Finished = 5,
    Failed = 6,
    Loading = 7,
    StartStream = 8,
    StartPlay = 9,
    Position = 10,
    TooMany = 11
}
export declare enum MediaErrorCode {
    Network = 0,
    Http = -1,
    TimeOut = -2,
    Unknown = -3,
    EmptyList = -4,
    Unsupported = -5,
    DRM = -6
}
export interface MediaTrack {
    id: string;
    name: string;
    lang: string;
    codec?: string;
}
/** A segment of a streaming video, as the player saw it. `segType`: 0 mux, 1 audio, 2 video, 3 captions. */
interface SegmentInfo {
    url: string;
    segType: number;
    sequence: number;
    /** Seconds from the start of the video (of the playlist window, on live). */
    start: number;
    bitrate: number;
    width: number;
    height: number;
}
/**
 * Video segment record, passed from the player to the render thread through the segment ring:
 * a segment started playing, a segment finished downloading, or the live playlist's wall-clock
 * offset (`pauseBufferEpochOffset`) changed.
 */
export type SegmentRecord = (SegmentInfo & {
    kind: "streaming";
    latencyMs: number;
}) | (SegmentInfo & {
    kind: "downloaded";
    status: number;
    durationMs: number;
    downloadMs: number;
    size: number;
}) | {
    kind: "offset";
    value: number;
};
/**
 * Type guard to check if a value is a MediaTrack object.
 * @param value The value to check
 * @returns True if the value is a valid MediaTrack
 */
export declare function isMediaTrack(value: any): value is MediaTrack;
export declare enum BufferType {
    DEBUG_EXPR = 0,
    MEDIA_TRACKS = 1,
    SYS_LOG = 2,
    INPUT = 3,
    R2D2 = 4,// Request flag for graphics/texture-memory debug data (r2d2-bitmaps)
    APP_UI = 5,// Request flag for the SceneGraph UI tree (ECP query/app-ui)
    SG_NODES = 6,// Request for SceneGraph nodes (ECP query/sgnodes); the data buffer holds the scope
    OBJ_COUNTS = 7
}
export declare const DefaultSounds: string[];
export declare const MaxSoundStreams = 3;
export declare const AudioExt: Set<string>;
export declare const VideoExt: Set<string>;
export type DrmInfoEntry = {
    multikey: boolean;
    securestop: boolean;
    tee: boolean;
    version: string;
    securityLevel: string;
    keySystem: string;
    robustness: string;
};
/**
 * Detects the platform where the BrightScript engine is running.
 * Checks for browser type, OS, and runtime environment.
 * @returns PlatformInfo object with boolean flags for each platform
 */
export declare function getPlatform(): PlatformInfo;
/**
 * Parses a Roku manifest file into a Map of key-value pairs.
 * Ignores empty lines and comments starting with #.
 * @param contents The manifest file content as a string
 * @returns Map containing the parsed manifest entries
 */
export declare function parseManifest(contents: string): Map<string, string>;
/**
 * Returns the AppExitReason enum value from a string.
 * @param value The exit reason string to parse
 * @returns The corresponding AppExitReason or AppExitReason.Unknown if invalid
 */
export declare function getExitReason(value: string): AppExitReason;
/**
 * Converts a number to an 8-character hexadecimal string.
 * @param value The number to convert
 * @param pad Optional padding character (defaults to "0")
 * @returns Hexadecimal string representation padded to 8 characters
 */
export declare function numberToHex(value: number, pad?: string): string;
/**
 * Parses text file content into an array of lines.
 * @param content Optional text file content as a string
 * @returns Array of lines from the text file (empty array if no content)
 */
export declare function parseTextFile(content?: string): string[];
/**
 * Extracts Roku OS version components from a firmware string.
 * @param firmware The firmware version string (e.g., "48G.04E05531A")
 * @returns Map with keys: major, minor, revision, build, plid
 */
export declare function getRokuOSVersion(firmware: string): Map<string, string>;
/**
 * Builds the user agent a device sends with its HTTP requests from its firmware string.
 * @param firmware The firmware version string (e.g., "48G.04E05531A")
 * @returns The user agent, e.g. "Roku/DVP-15.0 (15.0.4.5531-48)" for firmware "48G.04E05531A"
 */
export declare function getDeviceUserAgent(firmware: string): string;
/**
 * Returns the current UTC timestamp in Roku beacon date format.
 *
 * `Intl.DateTimeFormat`'s `2-digit` style only zero-pads reliably when the field is formatted
 * alongside a full date/time context; requested in isolation (as each component is here, so UTC
 * conversion can be applied per-field) it silently drops the leading zero below 10 — so each part
 * is padded manually instead of trusting the formatter's `2-digit` option.
 * @returns Formatted date string (MM-DD HH:MM:SS.mmm)
 */
export declare function getNow(): string;
export {};
