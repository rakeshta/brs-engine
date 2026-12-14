import { BrsComponent } from "..";
import { Callable } from "../Callable";
/**
 * BrightScript Interface ifSetMessagePort
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifsetmessageport.md
 */
export declare class IfSetMessagePort {
    private readonly component;
    private readonly callback?;
    private readonly key?;
    private readonly live?;
    /**
     * @param value Component whose events go to the port
     * @param callback Poller that returns the component's new events
     * @param key Poller's key on the port, unique per component instance
     * @param live Whether events may arrive from another thread right now (see `RoMessagePort.registerCallback`)
     */
    constructor(value: BrsComponent, callback?: Function, key?: string, live?: () => boolean);
    /** Sets the roMessagePort to be used for all events from the component; a non-port value detaches it. */
    private set;
    readonly setMessagePort: Callable;
    readonly setPort: Callable;
}
/**
 * Interface IfGetMessagePort
 * https://developer.roku.com/docs/references/brightscript/interfaces/ifgetmessageport.md
 */
export declare class IfGetMessagePort {
    private readonly component;
    constructor(value: BrsComponent);
    /** Returns the message port (if any) currently associated with the object */
    readonly getMessagePort: Callable;
    /** Returns the message port (if any) currently associated with the object */
    readonly getPort: Callable;
}
