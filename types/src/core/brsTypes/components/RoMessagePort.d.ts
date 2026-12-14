import { BrsValue, ValueKind, BrsInvalid, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsEvent, BrsType } from "..";
import { Interpreter } from "../../interpreter";
/** Sentinel passed as the callback `wait` argument for a non-blocking poll (`GetMessage`/`PeekMessage`).
 *  Distinct from `0`, which by convention (see `wait()` below) means "block indefinitely". */
export declare const PORT_NO_WAIT = -1;
export declare class RoMessagePort extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    private readonly messageQueue;
    private readonly callbackQueue;
    private readonly callbackMap;
    private readonly liveChecks;
    /** No longer reachable by any script (see `detach`): pushed messages are dropped. */
    private detached;
    constructor();
    pushMessage(object: BrsEvent): void;
    /**
     * Marks the port as unreachable by any script, discarding what it holds and dropping every
     * later message, so a registration still pointing at it can't accumulate events nobody reads.
     */
    detach(): void;
    /** Whether the port was detached, so a message built for it would be dropped. */
    isDetached(): boolean;
    /**
     * Removes and returns the queued events matching the predicate, preserving their order.
     * Events not matching stay queued.
     */
    drainMessages(predicate: (event: BrsEvent) => boolean): BrsEvent[];
    pushCallback(callback: Function): void;
    /**
     * Adds a poller for a component's events, called on every pass of `wait()` with its timeout.
     * A poller may sleep up to that timeout (a Task's sleeps until another thread updates it), so a
     * source whose events another thread delivers without waking it (a socket bridged to the host)
     * passes `live`: while it returns true, pollers sleep at most `LIVE_SOURCE_POLL_MS`.
     */
    registerCallback(component: string, callback: Function, key?: string, live?: () => boolean): void;
    unregisterCallback(component: string, key?: string): void;
    asyncCancel(): void;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    wait(interpreter: Interpreter, ms: number): BrsInvalid | BrsEvent;
    /** Lets extensions run work deferred to the message loop, so its events are seen this pass. */
    private runMessageLoopHooks;
    private updateMessageQueue;
    /** The timeout pollers get this pass: `wait`, cut short while any live source is on the port. */
    private pollerWait;
    private getNextMessage;
    /** Waits until an event object is available or timeout milliseconds have passed. */
    private readonly waitMessage;
    /** If an event object is available, it is returned. Otherwise invalid is returned. */
    private readonly getMessage;
    /** Similar to GetMessage() but the returned object (if not invalid) remains in the message queue. */
    private readonly peekMessage;
}
