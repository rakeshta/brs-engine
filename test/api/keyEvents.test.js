// Exercises the key queue and key presses shared by the browser API, the CLI keyboard and both ECP
// front ends, against a bare shared array standing in for the worker's key buffer.
import { KeyEventQueue, KeyPresser, literalKeyCode } from "../../src/api/keyEvents.ts";
import { DataType, KeyArraySpots, KeyBufferSize } from "../../src/core/common.ts";

describe("KeyEventQueue", () => {
    let shared;
    let queue;

    beforeEach(() => {
        vi.useFakeTimers();
        shared = new Int32Array(new SharedArrayBuffer(4 * 1024)).fill(-1);
        queue = new KeyEventQueue(() => shared);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    /** The keys in the shared buffer, in slot order, then frees the slots as the worker would. */
    function readKeys() {
        const keys = [];
        for (let i = 0; i < KeyBufferSize; i++) {
            const slot = DataType.KEY + i * KeyArraySpots;
            if (shared[slot] >= 0) {
                keys.push(shared[slot]);
                shared[slot] = -1;
            }
        }
        return keys;
    }

    it("holds events past the buffer and delivers them in order once slots free", () => {
        for (let key = 0; key < KeyBufferSize + 2; key++) {
            queue.store(11, key, 0);
        }
        expect(readKeys()).toEqual(Array.from({ length: KeyBufferSize }, (_, key) => key));
        vi.advanceTimersByTime(10);
        expect(readKeys()).toEqual([KeyBufferSize, KeyBufferSize + 1]);
    });

    it("drops the waiting events on reset, so they can't reach the next app", () => {
        for (let key = 0; key < KeyBufferSize + 2; key++) {
            queue.store(11, key, 0);
        }
        queue.reset();
        readKeys();
        vi.advanceTimersByTime(50);
        expect(readKeys()).toEqual([]);
    });

    it("drops a key press together with its release when the queue overflows", () => {
        for (let i = 0; i < KeyBufferSize; i++) {
            queue.store(11, 50, 0);
        }
        queue.store(11, 6, 0);
        queue.store(11, 106, 100);
        for (let i = 0; i < 63; i++) {
            queue.store(11, 2, 0);
        }
        readKeys();
        const delivered = [];
        for (let i = 0; i < 20; i++) {
            vi.advanceTimersByTime(10);
            delivered.push(...readKeys());
        }
        expect(delivered).not.toContain(6);
        expect(delivered).not.toContain(106);
        expect(delivered).toHaveLength(63);
    });
});

describe("KeyPresser", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("releases a held key before the next press, and drops it on cancel", () => {
        const sent = [];
        const presser = new KeyPresser();
        presser.press((mod) => sent.push(`up${mod}`), 300);
        presser.press((mod) => sent.push(`down${mod}`), 300);
        expect(sent).toEqual(["up0", "up100", "down0"]);
        presser.cancel();
        vi.advanceTimersByTime(300);
        expect(sent).toEqual(["up0", "up100", "down0"]);
    });
});

describe("literalKeyCode", () => {
    it("returns the code point of one printable character", () => {
        expect(literalKeyCode("Lit_a")).toBe(97);
        expect(literalKeyCode("lit_ ")).toBe(32);
        expect(literalKeyCode("Lit_🔴")).toBe(0x1f534);
    });

    it("refuses control characters, which would read as remote buttons", () => {
        for (const char of ["\n", "\r", "\0", "\b", "\t", "\x7f"]) {
            expect(literalKeyCode(`Lit_${char}`)).toBeUndefined();
        }
    });

    it("refuses other keys and more than one character", () => {
        expect(literalKeyCode("Home")).toBeUndefined();
        expect(literalKeyCode("Lit_ab")).toBeUndefined();
        expect(literalKeyCode("Lit_")).toBeUndefined();
    });
});
