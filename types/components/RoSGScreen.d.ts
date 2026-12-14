import { BrsComponent, ValueKind, BrsValue, BrsBoolean, Interpreter, BrsType, BrsEvent, BrsCanvas, BrsCanvasContext2D, BrsDraw2D, DisplayScreen } from "brs-engine";
/**
 * Message callback of every main-thread port, including the ones given to `setMessagePort`: whatever
 * port Main reads, the pass runs on the current screen, so a screen created after another one closed
 * renders no matter which port Main waits on.
 */
export declare function pollCurrentScreen(interpreter: Interpreter): BrsEvent[];
export declare class RoSGScreen extends BrsComponent implements BrsValue, BrsDraw2D, DisplayScreen {
    readonly kind = ValueKind.Object;
    readonly x: number;
    readonly y: number;
    private readonly draw2D;
    private readonly maxMs;
    private readonly canvas;
    private readonly context;
    private readonly textureManager;
    private readonly fontRegistry;
    private readonly port?;
    private sceneType?;
    private alphaEnable;
    private lastMessage;
    private rendering;
    private closed;
    /** Set while a screen above holds the display, so the Scene repaints once it is back on top. */
    private suspended;
    /** The canvas holds a frame painted since the last one sent to the display. */
    private frameUnsent;
    width: number;
    height: number;
    scaleMode: number;
    isDirty: boolean;
    constructor();
    /** Owns the display until closed, unless a screen created later sits on top of it. */
    ownsDisplay(): boolean;
    clearCanvas(rgba: number): void;
    getContext(): BrsCanvasContext2D;
    getCanvas(): BrsCanvas;
    getRgbaCanvas(rgba: number): BrsCanvas;
    setCanvasAlpha(alphaEnable: boolean): void;
    getCanvasAlpha(): boolean;
    isDrawable(): boolean;
    drawImage(object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number): boolean;
    makeDirty(): void;
    finishDraw(): void;
    equalTo(other: BrsType): BrsBoolean;
    toString(): string;
    dispose(): void;
    getDebugData(): {
        textures: number;
        fonts: number;
    };
    /**
     * Handles control keys and renders the Scene, only while this screen owns the display: the Scene
     * is suspended under a screen created later (e.g. an `roScreen`), as on a device.
     */
    getNewEvents(interpreter: Interpreter): BrsEvent[];
    /** Handle control keys */
    private handleNextKey;
    /** Play the navigation sound effect based on key type and handled flag */
    private playNavigationSound;
    /** Returns a global reference object for the SceneGraph application. */
    private readonly getGlobalNode;
    /** Renders the SceneGraph scene defined by the roSGScreen object on the display screen. */
    private readonly show;
    /** Removes the SceneGraph scene from the display screen. */
    private readonly close;
    /** Creates the SceneGraph scene object based on the specified sceneType object. */
    private readonly createScene;
    /** Returns the roSGScene object associated with the screen. */
    private readonly getScene;
}
//# sourceMappingURL=RoSGScreen.d.ts.map