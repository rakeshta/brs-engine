import { BrsValue, ValueKind, BrsInvalid, BrsBoolean, isInvalid } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsEvent, BrsType } from "..";
import { Callable, StdlibArgument } from "../Callable";
import { DebugMode, Interpreter } from "../../interpreter";
import { Int32 } from "../Int32";
import { DebugCommand } from "../../common";
import { BrsDevice } from "../../device/BrsDevice";
import { sweepIdleTints } from "./TintCache";

/** Sentinel passed as the callback `wait` argument for a non-blocking poll (`GetMessage`/`PeekMessage`).
 *  Distinct from `0`, which by convention (see `wait()` below) means "block indefinitely". */
export const PORT_NO_WAIT = -1;

/** Longest a poller may sleep while a live source is on the port (see `registerCallback`). */
const LIVE_SOURCE_POLL_MS = 10;

/** Shortest a `wait()` pass may take: an event arriving mid-pass is seen at most this late. */
const IDLE_PASS_MS = 1;

export class RoMessagePort extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    private readonly messageQueue: BrsEvent[];
    private readonly callbackQueue: Function[];
    private readonly callbackMap: Map<string, Function>;
    private readonly liveChecks = new Map<string, () => boolean>();
    /** No longer reachable by any script (see `detach`): pushed messages are dropped. */
    private detached = false;

    constructor() {
        super("roMessagePort");
        this.registerMethods({
            ifMessagePort: [this.waitMessage, this.getMessage, this.peekMessage],
        });
        this.messageQueue = [];
        this.callbackQueue = [];
        this.callbackMap = new Map();
    }

    pushMessage(object: BrsEvent) {
        if (!this.detached) {
            this.messageQueue.push(object);
        }
    }

    /**
     * Marks the port as unreachable by any script, discarding what it holds and dropping every
     * later message, so a registration still pointing at it can't accumulate events nobody reads.
     */
    detach() {
        this.detached = true;
        this.messageQueue.length = 0;
    }

    /** Whether the port was detached, so a message built for it would be dropped. */
    isDetached() {
        return this.detached;
    }

    /**
     * Removes and returns the queued events matching the predicate, preserving their order.
     * Events not matching stay queued.
     */
    drainMessages(predicate: (event: BrsEvent) => boolean): BrsEvent[] {
        const drained: BrsEvent[] = [];
        for (let i = 0; i < this.messageQueue.length; i++) {
            if (predicate(this.messageQueue[i])) {
                drained.push(...this.messageQueue.splice(i, 1));
                i--;
            }
        }
        return drained;
    }

    pushCallback(callback: Function) {
        this.callbackQueue.push(callback);
    }

    /**
     * Adds a poller for a component's events, called on every pass of `wait()` with its timeout.
     * A poller may sleep up to that timeout (a Task's sleeps until another thread updates it), so a
     * source whose events another thread delivers without waking it (a socket bridged to the host)
     * passes `live`: while it returns true, pollers sleep at most `LIVE_SOURCE_POLL_MS`.
     */
    registerCallback(component: string, callback: Function, key: string = component, live?: () => boolean) {
        this.addReference();
        this.callbackMap.set(key, callback);
        if (live) {
            this.liveChecks.set(key, live);
        } else {
            this.liveChecks.delete(key);
        }
    }

    unregisterCallback(component: string, key: string = component) {
        this.removeReference();
        this.callbackMap.delete(key);
        this.liveChecks.delete(key);
    }

    asyncCancel() {
        this.callbackQueue.length = 0;
    }

    toString(parent?: BrsType): string {
        return "<Component: roMessagePort>";
    }

    equalTo(other: BrsType) {
        return BrsBoolean.False;
    }

    wait(interpreter: Interpreter, ms: number) {
        const loop = ms === 0;
        const timeout = ms + performance.now();

        while (loop || performance.now() < timeout) {
            const passStart = performance.now();
            if (interpreter.debugMode === DebugMode.EXIT) {
                return BrsInvalid.Instance;
            }
            this.runMessageLoopHooks(interpreter);
            if (BrsDevice.appEndDue()) {
                return BrsInvalid.Instance;
            }
            const msg = this.getNextMessage();
            if (msg instanceof BrsEvent) {
                return msg;
            }
            this.updateMessageQueue(interpreter, ms);
            const inDebugSession = interpreter.debugMode !== DebugMode.NONE;
            const cmd = BrsDevice.checkBreakCommand(inDebugSession);
            if (cmd === DebugCommand.BREAK || cmd === DebugCommand.EXIT) {
                if (cmd === DebugCommand.EXIT) {
                    interpreter.debugMode = DebugMode.EXIT;
                } else if (interpreter.debugMode === DebugMode.NONE) {
                    interpreter.debugMode = DebugMode.DEBUG;
                }
                return BrsInvalid.Instance;
            }
            // Most pollers return at once, and a port whose sources are all polled (an roInput, a
            // socket) would otherwise spin a core for the whole wait: idle out the rest of the pass.
            const now = performance.now();
            const idle = IDLE_PASS_MS - (now - passStart);
            BrsDevice.idle(loop ? idle : Math.min(idle, timeout - now));
        }
        return BrsInvalid.Instance;
    }

    /** Lets extensions run work deferred to the message loop, so its events are seen this pass. */
    private runMessageLoopHooks(interpreter: Interpreter) {
        BrsDevice.onMessageLoop();
        sweepIdleTints();
        for (const ext of interpreter.extensions.values()) {
            ext.onMessageLoop?.(interpreter);
        }
    }

    private updateMessageQueue(interpreter?: Interpreter, wait?: number) {
        BrsDevice.refreshExtVolume();
        if (this.callbackMap.size > 0) {
            const sleep = this.pollerWait(wait);
            for (const [_, callback] of this.callbackMap.entries()) {
                // With an event already queued, no poller may block this pass.
                const events = callback(interpreter, this.messageQueue.length > 0 ? PORT_NO_WAIT : sleep);
                // Runs on every poll of the busy loop: push in place, never build a filtered copy
                for (const event of events) {
                    if (event instanceof BrsEvent) {
                        this.messageQueue.push(event);
                    }
                }
            }
        }
    }

    /** The timeout pollers get this pass: `wait`, cut short while any live source is on the port. */
    private pollerWait(wait?: number) {
        if (wait === undefined || wait === PORT_NO_WAIT) {
            return wait;
        }
        for (const live of this.liveChecks.values()) {
            if (live()) {
                return wait === 0 ? LIVE_SOURCE_POLL_MS : Math.min(wait, LIVE_SOURCE_POLL_MS);
            }
        }
        return wait;
    }

    private getNextMessage() {
        if (this.messageQueue.length > 0) {
            return this.messageQueue.shift();
        } else if (this.callbackQueue.length > 0) {
            const callback = this.callbackQueue.shift();
            if (typeof callback === "function") {
                return callback();
            }
        }
        return BrsInvalid.Instance;
    }

    // ifMessagePort ------------------------------------------------------------------------------------

    /** Waits until an event object is available or timeout milliseconds have passed. */
    private readonly waitMessage = new Callable("waitMessage", {
        signature: {
            args: [new StdlibArgument("timeout", ValueKind.Int32)],
            returns: ValueKind.Object,
        },
        impl: (interpreter: Interpreter, timeout: Int32) => {
            return this.wait(interpreter, timeout.getValue());
        },
    });

    /** If an event object is available, it is returned. Otherwise invalid is returned. */
    private readonly getMessage = new Callable("getMessage", {
        signature: {
            args: [],
            returns: ValueKind.Dynamic,
        },
        impl: (interpreter: Interpreter) => {
            this.runMessageLoopHooks(interpreter);
            this.updateMessageQueue(interpreter, PORT_NO_WAIT);
            return this.getNextMessage();
        },
    });

    /** Similar to GetMessage() but the returned object (if not invalid) remains in the message queue. */
    private readonly peekMessage = new Callable("peekMessage", {
        signature: {
            args: [],
            returns: ValueKind.Dynamic,
        },
        impl: (interpreter: Interpreter) => {
            this.runMessageLoopHooks(interpreter);
            this.updateMessageQueue(interpreter, PORT_NO_WAIT);
            if (this.messageQueue.length > 0) {
                return this.messageQueue[0];
            }
            if (this.callbackQueue.length > 0) {
                const callback = this.callbackQueue.shift();
                if (typeof callback === "function") {
                    const msg = callback();
                    if (!isInvalid(msg)) {
                        this.messageQueue.push(msg);
                        return msg;
                    }
                }
            }
            return BrsInvalid.Instance;
        },
    });
}
