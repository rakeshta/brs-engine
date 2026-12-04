/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { DataType, KeyArraySpots, KeyBufferSize } from "../core/common";

/** Most key events held back while the shared key buffer is full; past it the oldest are dropped. */
const MaxPendingKeyEvents = 64;
/** Modifier of a key release; a key press has 0. */
const KeyUp = 100;

/**
 * The character of an ECP `Lit_` key. Codes below 32 stand for remote buttons in the key buffer, so a
 * control character (e.g. a decoded `Lit_%0A`) is refused rather than delivered as one.
 * @param key Key name, e.g. `Lit_a`
 * @returns The code point of its one printable character, or undefined
 */
export function literalKeyCode(key: string): number | undefined {
    if (key.slice(0, 4).toLowerCase() !== "lit_" || Array.from(key.slice(4)).length !== 1) {
        return undefined;
    }
    const code = key.codePointAt(4)!;
    return code < 32 || code === 127 ? undefined : code;
}

/**
 * Hands key events to the interpreter. The shared buffer holds only a few events, so when the app
 * reads them slower than they arrive the rest wait here, in order, rather than pushing out unread ones.
 */
export class KeyEventQueue {
    /** Key events waiting for a free slot, oldest first, as [remote id, key, mod]. */
    private readonly pending: [number, number, number][] = [];
    private timer: ReturnType<typeof setTimeout> | undefined;

    constructor(private readonly sharedArray: () => Int32Array) {}

    /**
     * Queues a key event and moves what fits into the shared key buffer.
     * @param remoteId Remote type plus remote index
     * @param key Key code plus modifier
     * @param mod Modifier value (0 for press, 100 for release)
     */
    store(remoteId: number, key: number, mod: number) {
        this.pending.push([remoteId, key, mod]);
        if (this.pending.length > MaxPendingKeyEvents) {
            this.dropOldest();
        }
        this.flush();
    }

    /** Drops the events still waiting, so they can't reach the next app. */
    reset() {
        this.pending.length = 0;
        clearTimeout(this.timer);
        this.timer = undefined;
    }

    /** Drops the oldest event, and with a press its release, so the app never sees a lone key up. */
    private dropOldest() {
        const [remoteId, key, mod] = this.pending.shift()!;
        if (mod === 0) {
            const release = this.pending.findIndex(([r, k, m]) => r === remoteId && k === key + KeyUp && m === KeyUp);
            if (release >= 0) {
                this.pending.splice(release, 1);
            }
        }
    }

    /** Moves waiting key events into free slots of the shared key buffer, retrying until all are in. */
    private flush() {
        const sharedArray = this.sharedArray();
        while (this.pending.length > 0) {
            const slot = freeKeySlot(sharedArray);
            if (slot === undefined) {
                this.timer ??= setTimeout(() => {
                    this.timer = undefined;
                    this.flush();
                }, 10);
                return;
            }
            const [remoteId, key, mod] = this.pending.shift()!;
            Atomics.store(sharedArray, DataType.RID + slot, remoteId);
            Atomics.store(sharedArray, DataType.MOD + slot, mod);
            Atomics.store(sharedArray, DataType.KEY + slot, key);
        }
    }
}

/** The offset of the first free slot in the shared key buffer, or undefined when it is full. */
function freeKeySlot(sharedArray: Int32Array) {
    for (let i = 0; i < KeyBufferSize; i++) {
        const slot = i * KeyArraySpots;
        if (Atomics.load(sharedArray, DataType.KEY + slot) < 0) {
            return slot;
        }
    }
    return undefined;
}

/** Sends ECP key presses: a key down now and its key up after a hold, as a remote does. */
export class KeyPresser {
    /** The key up a key press has not sent yet. */
    private pendingUp: { timer: ReturnType<typeof setTimeout>; send: () => void } | undefined;

    /**
     * Sends a key down now and its key up after the hold.
     * @param sendKey Sends the key with a modifier (0 for down, 100 for up)
     * @param holdMs Milliseconds between the key down and up
     */
    press(sendKey: (mod: number) => void, holdMs: number) {
        this.release();
        const send = () => sendKey(KeyUp);
        const timer = setTimeout(() => {
            this.pendingUp = undefined;
            send();
        }, holdMs);
        this.pendingUp = { timer, send };
        sendKey(0);
    }

    /**
     * Sends the pending key up now. A remote releases a key before the next one goes down; a second
     * press arriving inside the first one's hold would otherwise be read as the same press and dropped.
     */
    release() {
        const pending = this.pendingUp;
        this.cancel();
        pending?.send();
    }

    /** Drops the pending key up, as when the app it was meant for ends. */
    cancel() {
        clearTimeout(this.pendingUp?.timer);
        this.pendingUp = undefined;
    }
}
