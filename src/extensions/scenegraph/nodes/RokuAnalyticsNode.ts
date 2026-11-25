import { AAMember } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { sgRoot } from "../SGRoot";
import { Node } from "./Node";

/** Name of the Roku Analytics Component Library node, created as `Roku_Analytics:AnalyticsNode`. */
export const RokuAnalyticsNodeType = "Roku_Analytics:AnalyticsNode";

/**
 * Mock of the Roku Analytics Component Library (RACL) node. It takes the library's fields, so apps
 * can configure it and fire events, but never sends a beacon to an analytics vendor.
 */
export class RokuAnalyticsNode extends Node {
    readonly defaultFields: FieldModel[] = [
        { name: "init", type: "assocarray" },
        { name: "initVideoPlayer", type: "assocarray" },
        { name: "setContentMetadata", type: "assocarray" },
        { name: "finishedVideoPlayback", type: "assocarray" },
        { name: "trackEvent", type: "assocarray" },
        { name: "debug", type: "boolean", value: "false" },
    ];

    constructor(initializedFields: AAMember[] = [], readonly name: string = RokuAnalyticsNodeType) {
        super([], name);
        this.registerDefaultFields(this.defaultFields);
        this.registerInitializedFields(initializedFields);
    }

    /** The library is only on the device for an app whose manifest lists it in `sg_component_libs_required`. */
    static isRequired(): boolean {
        const libs = sgRoot.interpreter?.manifest.get("sg_component_libs_required") ?? "";
        return libs.split(",").some((lib) => lib.trim().toLowerCase() === "roku_analytics");
    }
}
