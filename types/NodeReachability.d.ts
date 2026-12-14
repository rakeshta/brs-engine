import { BrsType, Environment } from "brs-engine";
import type { Node } from "./nodes";
/**
 * A device frees a node as soon as nothing holds it, and its Timers and Animations stop with it.
 * Here script memory is the JS heap, so this answers the same question by marking what BrightScript
 * can still reach. Device-measured (test/simulator/probes/detached-timer-probe): a parent holds its
 * children, but a child held by a variable does not keep its removed parent alive, and an observer a
 * removed node registered on `m.global` or the Scene does not keep it running.
 */
export declare class NodeReachability {
    private reachable;
    private markedAt;
    private stale;
    /**
     * Whether `target` is a value of `container`, or of the associative arrays and arrays nested in it
     * up to `depth` levels, without looking inside nodes.
     */
    static holds(container: BrsType, target: Node, depth?: number): boolean;
    /** A node left its parent: anything under it, or held by it, may be unreachable now. */
    invalidate(): void;
    /** Script just started this Timer or Animation, so it can reach it, even if it is newer than the mark. */
    retain(node: Node): void;
    /**
     * Whether `node`, or a node that holds it as a child, is still reachable from `roots`.
     * @param node Node off the scene tree
     * @param roots Nodes always alive (the Scene, `m.global`, running Tasks, …)
     * @param environments Environments whose variables are live
     */
    isRetained(node: Node, roots: Iterable<Node | undefined>, environments: Iterable<Environment>): boolean;
    private mark;
}
//# sourceMappingURL=NodeReachability.d.ts.map