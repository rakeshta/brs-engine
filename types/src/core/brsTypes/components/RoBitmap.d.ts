import { BrsValue, ValueKind, BrsInvalid, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { BrsCanvas, BrsCanvasContext2D, BrsDraw2D } from "../interfaces/IfDraw2D";
import { DecodedImage } from "../../device/ImageDecoder";
/** Parsed 9-patch (`.9.png`) layout, in source-pixel units (excluding the 1px marker border). */
export interface NinePatch {
    /** Fixed corner insets, derived from the TOP row + LEFT column stretch markers. */
    left: number;
    right: number;
    top: number;
    bottom: number;
    /** Content padding, derived from the RIGHT column + BOTTOM row markers. */
    margins: {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
}
export declare class RoBitmap extends BrsComponent implements BrsValue, BrsDraw2D {
    readonly kind = ValueKind.Object;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly ninePatch: boolean;
    private readonly canvas;
    private readonly context;
    private readonly name;
    private readonly valid;
    private readonly patchSizes?;
    private alphaEnable;
    /** Tinted copies of this bitmap, made on its first tinted draw. */
    private tints?;
    scaleMode: number;
    readonly address: string;
    /** Whether Clear()/the draw functions may modify this bitmap (see `roTextureRequest.SetDrawable`). */
    drawable: boolean;
    /**
     * @param param a file path, an `{width, height, alphaEnable, name}` AA, the encoded image bytes, or
     * already decoded RGBA pixels (from the off-thread decoder)
     */
    constructor(param: BrsType | ArrayBuffer | Buffer | DecodedImage, name?: string);
    /**
     * Built on the first method/interface lookup rather than in the constructor. All but one of a
     * bitmap's methods come from `IfDraw2D` (16 `Callable`s), and the bitmaps the engine mints for
     * SceneGraph textures, 9-patches and `MaskGroup` offscreens are drawn through TypeScript, so most
     * never need the BrightScript surface at all. `MaskGroup.renderNodeContent` is the clearest case: it
     * allocates a scene-sized bitmap every frame and then builds its OWN `IfDraw2D` over it, so the
     * eagerly-registered one was constructed and thrown away.
     */
    protected buildMethods(): void;
    /** Returns whether this bitmap is stored with an alpha channel. */
    hasAlpha(): boolean;
    clearCanvas(rgba: number): BrsInvalid;
    drawImage(object: BrsComponent, x: number, y: number, scaleX?: number, scaleY?: number, rgba?: number, alpha?: number): boolean;
    drawImageToContext(image: BrsCanvas, x: number, y: number): boolean;
    getImageName(): string;
    getCanvas(): BrsCanvas;
    getContext(): BrsCanvasContext2D;
    getRgbaCanvas(rgba: number): BrsCanvas;
    setCanvasAlpha(enable: boolean): void;
    getCanvasAlpha(): boolean;
    isDrawable(): boolean;
    makeDirty(): void;
    finishDraw(): void;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    isValid(): boolean;
    dispose(): void;
    /** Returns the parsed 9-patch layout, or `undefined` for non 9-patch bitmaps. */
    getPatchSizes(): NinePatch | undefined;
    /**
     * Parses the 1px marker border of a `.9.png` image into fixed corner insets and content
     * margins. The TOP row and LEFT column markers define the stretchable region (and thus the
     * fixed corner insets); the RIGHT column and BOTTOM row markers define the content padding.
     *
     * A valid 9-patch needs a stretch marker on at least ONE axis. Some authored `.9.png`s only
     * mark the axis they intend to stretch (e.g. a horizontal pill marks only the top row and
     * leaves the left column blank because its height is fixed). A missing stretch marker means
     * that whole axis is a single stretchable span — fixed insets of 0 on that axis — so the
     * dimension scales uniformly. Requiring both markers rejected such images, and they then
     * rendered as a plain stretched bitmap that scaled the marker border into view (visible black
     * edge lines). Returns `undefined` only when NEITHER axis has a stretch marker.
     */
    private parsePatchSizes;
    /** Return the image name (file name or custom) of the bitmap (this method is not on RBI). */
    private readonly getName;
}
export declare function createBitmap(param: BrsType): BrsInvalid | RoBitmap;
