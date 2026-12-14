import { AAMember, BrsInvalid } from "brs-engine";
import { Node } from "./Node";
export declare class Global extends Node {
    constructor(members?: AAMember[]);
    setOwner(_threadId: number): void;
    /**
     * On a device the global node is parented to the Scene — `m.global.getParent()` returns it —
     * which is what puts the Scene in reach of `m.global.findNode()`: the Scene becomes the global
     * node's nearest component ancestor, so the ordinary `ifSGNodeDict` search covers the scene
     * tree. The link is resolved on demand rather than stored, so it follows the current Scene and
     * leaves no stale pointer when the app swaps screens.
     *
     * The global node deliberately stays out of the Scene's *children*, matching the device: a node
     * appended to `m.global` is not reachable from `m.top.findNode()` (nor from `m.global`'s own
     * search, which runs against the Scene), and the render pass never walks into it.
     */
    getNodeParent(): Node | BrsInvalid;
}
//# sourceMappingURL=Global.d.ts.map