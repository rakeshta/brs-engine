import { BrsValue, ValueKind, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsEvent, BrsType, RoInputEvent, RoMessagePort, toAssociativeArray } from "..";
import { Callable, StdlibArgument } from "../Callable";
import { Interpreter } from "../../interpreter";
import { DataType, InputSlots } from "../../common";
import { IfSetMessagePort, IfGetMessagePort } from "../interfaces/IfMessagePort";
import { BrsDevice } from "../../device/BrsDevice";

export class RoInput extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    private port?: RoMessagePort;
    /** The last input payload delivered; each roInput delivers every payload sent after it was created. */
    private inputSequence: number;

    constructor() {
        super("roInput");
        this.inputSequence = RoInput.storedCount();
        // ECP input lands in shared memory without waking a Task sleeping on its port.
        const setPortIface = new IfSetMessagePort(this, this.getNewEvents.bind(this), undefined, () => true);
        const getPortIface = new IfGetMessagePort(this);
        this.registerMethods({
            ifInput: [
                this.enableTransportEvents,
                this.eventResponse,
                setPortIface.setMessagePort,
                getPortIface.getMessagePort,
            ],
        });
    }

    toString(parent?: BrsType): string {
        return "<Component: roInput>";
    }

    equalTo(other: BrsType) {
        return BrsBoolean.False;
    }

    dispose() {
        this.port?.unregisterCallback(this.getComponentName());
    }

    // Input Event -------------------------------------------------------------------------------

    /** Payloads stored so far; the counter reads -1 until the first, as the shared array starts. */
    private static storedCount() {
        return Math.max(Atomics.load(BrsDevice.sharedArray, DataType.INS), 0);
    }

    private getNewEvents() {
        const events: BrsEvent[] = [];
        const sequence = RoInput.storedCount();
        // Payloads older than the ring holds were overwritten; a lower count means the array was reset.
        const first = sequence < this.inputSequence ? sequence : Math.max(this.inputSequence, sequence - InputSlots);
        for (let n = first; n < sequence; n++) {
            try {
                const input = JSON.parse(BrsDevice.readInputBuffer(n));
                events.push(new RoInputEvent(toAssociativeArray(input)));
            } catch (e: any) {
                if (BrsDevice.isDevMode) {
                    BrsDevice.stdout.write(`warning,[roSystemLog] Error parsing Input buffer: ${e.message}`);
                }
            }
        }
        this.inputSequence = sequence;
        return events;
    }

    // ifInput ------------------------------------------------------------------------------------

    /** Registers an app to receive roInput events, which are voice commands sent via the Roku remote control. */
    private readonly enableTransportEvents = new Callable("enableTransportEvents", {
        signature: {
            args: [],
            returns: ValueKind.Boolean,
        },
        impl: (_: Interpreter) => {
            // Voice commands are not supported
            return BrsBoolean.False;
        },
    });

    /** Marks a transport command as handled, unhandled, or handled with an error. */
    private readonly eventResponse = new Callable("eventResponse", {
        signature: {
            args: [new StdlibArgument("aa", ValueKind.Object)],
            returns: ValueKind.Boolean,
        },
        impl: (_: Interpreter, aa: BrsComponent) => {
            // Voice commands are not supported
            return BrsBoolean.False;
        },
    });
}
