import { BrsEvent, BrsString, BrsType, RoAssociativeArray } from "brs-engine";
import { RoSGNode } from "../components/RoSGNode";
export declare class RoSGNodeEvent extends BrsEvent {
    readonly node: RoSGNode;
    readonly fieldName: BrsString;
    readonly fieldValue: BrsType;
    readonly infoFields?: RoAssociativeArray | undefined;
    constructor(node: RoSGNode, fieldName: BrsString, fieldValue: BrsType, infoFields?: RoAssociativeArray | undefined);
    /** Retrieves the new field value at the time of the change. */
    private readonly getData;
    /** Retrieves the name of the field that changed. */
    private readonly getField;
    /** Retrieves a pointer to the node. This can be used for nodes without an ID. */
    private readonly getRoSGNode;
    /** Retrieves the ID of the node that changed. */
    private readonly getNode;
    /** Retrieves an AA that contains the values of selected "context" fields. */
    private readonly getInfo;
}
//# sourceMappingURL=RoSGNodeEvent.d.ts.map