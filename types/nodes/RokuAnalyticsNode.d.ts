import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Node } from "./Node";
/** Name of the Roku Analytics Component Library node, created as `Roku_Analytics:AnalyticsNode`. */
export declare const RokuAnalyticsNodeType = "Roku_Analytics:AnalyticsNode";
/**
 * Mock of the Roku Analytics Component Library (RACL) node. It takes the library's fields, so apps
 * can configure it and fire events, but never sends a beacon to an analytics vendor.
 */
export declare class RokuAnalyticsNode extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    /** The library is only on the device for an app whose manifest lists it in `sg_component_libs_required`. */
    static isRequired(): boolean;
}
//# sourceMappingURL=RokuAnalyticsNode.d.ts.map