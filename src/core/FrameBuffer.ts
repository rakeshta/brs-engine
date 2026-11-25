/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/

/**
 * Display frames shared between the interpreter worker (writer) and the API's main thread (reader).
 *
 * Posting each frame's `ImageData` gives the main thread a new full-screen buffer per frame, and its
 * own heap stays so small that V8 rarely collects them: they pile up into gigabytes. The frame is
 * copied into one shared buffer instead, and the message only says a frame is ready. A frame the
 * reader hasn't taken yet is replaced by the next one, so a busy main thread draws the latest.
 */

/** Header slots, as Int32 indexes. */
const STATE = 0;
const WIDTH = 1;
const HEIGHT = 2;
const HEADER_BYTES = 4 * Int32Array.BYTES_PER_ELEMENT;

/** Values of the `STATE` slot. */
const enum FrameState {
    Idle = 0,
    Ready = 1,
    Reading = 2,
    Writing = 3,
}

/** How long the writer waits (ms) for the reader to finish copying, per check. */
const READ_WAIT_MS = 20;

/** A rendered frame, from the browser's canvas or node-canvas. */
export type FrameImage = { data: Uint8ClampedArray<ArrayBufferLike>; width: number; height: number };

/** Message posted by the worker for each frame: the buffer itself only when it is new. */
export type FrameMessage = { frameReady: true; frameBuffer?: SharedArrayBuffer };

/**
 * Type guard for the frame-ready message.
 * @param value Message received from the worker.
 * @returns True when the message announces a frame.
 */
export function isFrameMessage(value: any): value is FrameMessage {
    return value?.frameReady === true;
}

/** Worker side: copies each frame into the shared buffer. */
export class FrameWriter {
    private header?: Int32Array;
    private pixels?: Uint8ClampedArray;
    /** Frames replaced before the reader took them. */
    dropped = 0;

    /**
     * Stores a frame for the reader, replacing one it hasn't taken yet.
     * @param image The rendered frame.
     * @returns The message to post to the reader.
     */
    write(image: FrameImage): FrameMessage {
        let fresh: SharedArrayBuffer | undefined;
        if (!this.header || !this.pixels || this.pixels.length < image.data.length) {
            fresh = new SharedArrayBuffer(HEADER_BYTES + image.data.length);
            this.header = new Int32Array(fresh, 0, HEADER_BYTES / Int32Array.BYTES_PER_ELEMENT);
            this.pixels = new Uint8ClampedArray(fresh, HEADER_BYTES);
        }
        const header = this.header;
        while (true) {
            const state = Atomics.load(header, STATE);
            if (state === FrameState.Reading) {
                Atomics.wait(header, STATE, FrameState.Reading, READ_WAIT_MS);
            } else if (Atomics.compareExchange(header, STATE, state, FrameState.Writing) === state) {
                if (state === FrameState.Ready) {
                    this.dropped++;
                }
                break;
            }
        }
        header[WIDTH] = image.width;
        header[HEIGHT] = image.height;
        this.pixels.set(image.data);
        Atomics.store(header, STATE, FrameState.Ready);
        return fresh ? { frameReady: true, frameBuffer: fresh } : { frameReady: true };
    }
}

/** Main-thread side: takes the pending frame into one reused `ImageData`. */
export class FrameReader {
    private header?: Int32Array;
    private pixels?: Uint8ClampedArray;
    private image?: ImageData;

    /**
     * Switches to the buffer the writer allocated.
     * @param buffer The shared frame buffer.
     */
    attach(buffer: SharedArrayBuffer) {
        this.header = new Int32Array(buffer, 0, HEADER_BYTES / Int32Array.BYTES_PER_ELEMENT);
        this.pixels = new Uint8ClampedArray(buffer, HEADER_BYTES);
    }

    /**
     * Takes the pending frame, if any.
     * @returns The frame, valid until the next call, or undefined when it was already taken.
     */
    read(): ImageData | undefined {
        const header = this.header;
        if (!header || !this.pixels) {
            return undefined;
        }
        if (Atomics.compareExchange(header, STATE, FrameState.Ready, FrameState.Reading) !== FrameState.Ready) {
            return undefined;
        }
        try {
            const width = header[WIDTH];
            const height = header[HEIGHT];
            if (this.image?.width !== width || this.image?.height !== height) {
                this.image = new ImageData(width, height);
            }
            this.image.data.set(this.pixels.subarray(0, width * height * 4));
        } finally {
            Atomics.store(header, STATE, FrameState.Idle);
            Atomics.notify(header, STATE);
        }
        return this.image;
    }
}
