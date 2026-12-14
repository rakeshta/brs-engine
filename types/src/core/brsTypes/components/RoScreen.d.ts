import { BrsValue, ValueKind, BrsInvalid, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { Int32 } from "../Int32";
import { BrsCanvas, BrsCanvasContext2D, BrsDraw2D } from "../interfaces/IfDraw2D";
import { DisplayScreen } from "../../device/BrsDevice";
export declare class RoScreen extends BrsComponent implements BrsValue, BrsDraw2D, DisplayScreen {
    readonly kind = ValueKind.Object;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    private readonly doubleBuffer;
    private readonly maxMs;
    private readonly valid;
    private alphaEnable;
    private currentBuffer;
    private lastBuffer;
    private canvas;
    private context;
    private port?;
    private isDirty;
    private lastMessage;
    scaleMode: number;
    constructor(doubleBuffer?: BrsBoolean, width?: Int32, height?: Int32);
    createDisplayBuffer(): void;
    getCanvas(): BrsCanvas;
    getRgbaCanvas(_: number): BrsCanvas;
    getContext(): BrsCanvasContext2D;
    clearCanvas(rgba: number): void;
    drawImage(object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number): boolean;
    drawImageToContext(image: BrsCanvas, x: number, y: number): boolean;
    setCanvasAlpha(enable: boolean): BrsInvalid;
    getCanvasAlpha(): boolean;
    isDrawable(): boolean;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    makeDirty(): void;
    finishDraw(): void;
    dispose(): void;
    isValid(): boolean;
    /** Owns the display while referenced: a temporary that was never stored is released at once. */
    ownsDisplay(): boolean;
    /** Posts the frame on display again: the front buffer, or the only one when single-buffered. */
    restoreDisplay(): void;
    private getNewEvents;
    /** Real devices return Invalid for a live roScreen (only roBitmap/roRegion return pixel data). */
    private readonly getByteArray;
    /** If the screen is double buffered, SwapBuffers swaps the back buffer with the front buffer */
    private readonly swapBuffers;
}
export declare function createScreen(doubleBuffer?: BrsBoolean, width?: Int32, height?: Int32): BrsInvalid | RoScreen;
