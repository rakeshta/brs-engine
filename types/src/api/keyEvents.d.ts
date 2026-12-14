/**
 * The character of an ECP `Lit_` key. Codes below 32 stand for remote buttons in the key buffer, so a
 * control character (e.g. a decoded `Lit_%0A`) is refused rather than delivered as one.
 * @param key Key name, e.g. `Lit_a`
 * @returns The code point of its one printable character, or undefined
 */
export declare function literalKeyCode(key: string): number | undefined;
/**
 * Hands key events to the interpreter. The shared buffer holds only a few events, so when the app
 * reads them slower than they arrive the rest wait here, in order, rather than pushing out unread ones.
 */
export declare class KeyEventQueue {
    private readonly sharedArray;
    /** Key events waiting for a free slot, oldest first, as [remote id, key, mod]. */
    private readonly pending;
    private timer;
    constructor(sharedArray: () => Int32Array);
    /**
     * Queues a key event and moves what fits into the shared key buffer.
     * @param remoteId Remote type plus remote index
     * @param key Key code plus modifier
     * @param mod Modifier value (0 for press, 100 for release)
     */
    store(remoteId: number, key: number, mod: number): void;
    /** Drops the events still waiting, so they can't reach the next app. */
    reset(): void;
    /** Drops the oldest event, and with a press its release, so the app never sees a lone key up. */
    private dropOldest;
    /** Moves waiting key events into free slots of the shared key buffer, retrying until all are in. */
    private flush;
}
/** Sends ECP key presses: a key down now and its key up after a hold, as a remote does. */
export declare class KeyPresser {
    /** The key up a key press has not sent yet. */
    private pendingUp;
    /**
     * Sends a key down now and its key up after the hold.
     * @param sendKey Sends the key with a modifier (0 for down, 100 for up)
     * @param holdMs Milliseconds between the key down and up
     */
    press(sendKey: (mod: number) => void, holdMs: number): void;
    /**
     * Sends the pending key up now. A remote releases a key before the next one goes down; a second
     * press arriving inside the first one's hold would otherwise be read as the same press and dropped.
     */
    release(): void;
    /** Drops the pending key up, as when the app it was meant for ends. */
    cancel(): void;
}
