/** A rendered frame, from the browser's canvas or node-canvas. */
export type FrameImage = {
    data: Uint8ClampedArray<ArrayBufferLike>;
    width: number;
    height: number;
};
/** Message posted by the worker for each frame: the buffer itself only when it is new. */
export type FrameMessage = {
    frameReady: true;
    frameBuffer?: SharedArrayBuffer;
};
/**
 * Type guard for the frame-ready message.
 * @param value Message received from the worker.
 * @returns True when the message announces a frame.
 */
export declare function isFrameMessage(value: any): value is FrameMessage;
/** Worker side: copies each frame into the shared buffer. */
export declare class FrameWriter {
    private header?;
    private pixels?;
    /** Frames replaced before the reader took them. */
    dropped: number;
    /**
     * Stores a frame for the reader, replacing one it hasn't taken yet.
     * @param image The rendered frame.
     * @returns The message to post to the reader.
     */
    write(image: FrameImage): FrameMessage;
}
/** Main-thread side: takes the pending frame into one reused `ImageData`. */
export declare class FrameReader {
    private header?;
    private pixels?;
    private image?;
    /**
     * Switches to the buffer the writer allocated.
     * @param buffer The shared frame buffer.
     */
    attach(buffer: SharedArrayBuffer): void;
    /**
     * Takes the pending frame, if any.
     * @returns The frame, valid until the next call, or undefined when it was already taken.
     */
    read(): ImageData | undefined;
}
