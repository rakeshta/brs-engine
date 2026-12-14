import { AAMember, Rect } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Node } from "./Node";
/**
 * TargetSet is a simple data container that defines a set of rectangular regions where the items of
 * a {@link TargetGroup} are rendered. It is a plain `Node` (never drawn itself) and is consumed by a
 * TargetGroup via its `targetSet`/`currTargetSet` fields.
 */
export declare class TargetSet extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Returns the target rectangles normalized to `{ x, y, width, height }`. The spec allows each
     * rectangle to be specified either as an associative array (`{ x, y, width, height }`) or as a
     * four-element numeric array (`[x, y, width, height]`); this hides that dual format from callers.
     */
    getTargetRects(): Rect[];
    /** Returns the configured focus index, or -1 when unset (TargetGroup falls back to its default). */
    getFocusIndex(): number;
    /** Returns the debug rectangle color used when a TargetGroup's `showTargetRects` is enabled. */
    getColor(): number;
}
//# sourceMappingURL=TargetSet.d.ts.map