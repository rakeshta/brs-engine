import { BrsEvent, BrsBoolean } from "brs-engine";
export declare class RoSGScreenEvent extends BrsEvent {
    readonly closed: BrsBoolean;
    constructor(closed: BrsBoolean);
    /** Checks whether the screen has been closed and is no longer displayed to the user. */
    private readonly isScreenClosed;
}
//# sourceMappingURL=RoSGScreenEvent.d.ts.map