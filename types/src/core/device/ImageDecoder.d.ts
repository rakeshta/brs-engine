/** Decoded image as RGBA8 pixels (`width * height * 4` bytes). */
export interface DecodedImage {
    width: number;
    height: number;
    data: Uint8Array;
}
/**
 * Decodes PNG, JPEG, WebP (first frame), GIF (first frame) or BMP into RGBA8 pixels. Returns
 * `undefined` for an unsupported format or an image without pixels (e.g. a 0x0 GIF frame: node-canvas
 * aborts the whole process on Linux when asked for empty image data); throws if the data is corrupt.
 */
export declare function decodeImage(image: Uint8Array): DecodedImage | undefined;
/** Views decoder output as bytes; arrays of wider elements (one byte value each) are converted. */
export declare function toBytes(data: ArrayBufferLike | ArrayBufferView | ArrayLike<number>): Uint8Array;
/** Returns the image type's MIME string, as detected from its header bytes. */
export declare function imageMimeType(image: Uint8Array): string | undefined;
