/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { BrsType, Environment, isSceneGraphNode, RoArray, RoAssociativeArray, RoList, Scope } from "brs-engine";
import { sgClock } from "./SGClock";
import type { Node } from "./nodes";

/**
 * How long a mark is trusted when nothing was detached since. Dropping the last variable that
 * holds a removed node is not tracked, so its Timers can run this long after it.
 */
const MARK_MAX_AGE_MS = 2000;

/**
 * Least time between two marks. Apps detach nodes on most frames (screen stacks, rows rebuilt on
 * focus), and a mark walks the whole app, so a Timer or Animation can outlive its last holder by this
 * long before it stops.
 */
const MARK_MIN_INTERVAL_MS = 500;

/**
 * A device frees a node as soon as nothing holds it, and its Timers and Animations stop with it.
 * Here script memory is the JS heap, so this answers the same question by marking what BrightScript
 * can still reach. Device-measured (test/simulator/probes/detached-timer-probe): a parent holds its
 * children, but a child held by a variable does not keep its removed parent alive, and an observer a
 * removed node registered on `m.global` or the Scene does not keep it running.
 */
export class NodeReachability {
    private reachable = new Set<Node>();
    private markedAt = -Infinity;
    private stale = true;

    /**
     * Whether `target` is a value of `container`, or of the associative arrays and arrays nested in it
     * up to `depth` levels, without looking inside nodes.
     */
    static holds(container: BrsType, target: Node, depth = 2): boolean {
        let values: Iterable<BrsType>;
        if (container instanceof RoAssociativeArray) {
            values = container.elements.values();
        } else if (container instanceof RoArray || container instanceof RoList) {
            values = container.elements;
        } else {
            return false;
        }
        for (const value of values) {
            if (value === target || (depth > 1 && NodeReachability.holds(value, target, depth - 1))) {
                return true;
            }
        }
        return false;
    }

    /** A node left its parent: anything under it, or held by it, may be unreachable now. */
    invalidate() {
        this.stale = true;
    }

    /** Script just started this Timer or Animation, so it can reach it, even if it is newer than the mark. */
    retain(node: Node) {
        this.reachable.add(node);
    }

    /**
     * Whether `node`, or a node that holds it as a child, is still reachable from `roots`.
     * @param node Node off the scene tree
     * @param roots Nodes always alive (the Scene, `m.global`, running Tasks, …)
     * @param environments Environments whose variables are live
     */
    isRetained(node: Node, roots: Iterable<Node | undefined>, environments: Iterable<Environment>): boolean {
        const now = sgClock.perfNow();
        const age = now - this.markedAt;
        if ((this.stale && age >= MARK_MIN_INTERVAL_MS) || age > MARK_MAX_AGE_MS) {
            this.mark(roots, environments);
            this.markedAt = now;
            this.stale = false;
        }
        // A parent holds a node even where it keeps it outside `getHeldNodes`.
        let current: Node | undefined = node;
        while (current) {
            if (this.reachable.has(current)) {
                return true;
            }
            const parent = current.getNodeParent();
            current = isSceneGraphNode(parent) ? (parent as Node) : undefined;
        }
        return false;
    }

    private mark(roots: Iterable<Node | undefined>, environments: Iterable<Environment>) {
        const reachable = new Set<Node>();
        const containers = new Set<RoAssociativeArray | RoArray | RoList>();
        const pending: Node[] = [];
        const visitNode = (node: Node) => {
            if (!reachable.has(node)) {
                reachable.add(node);
                pending.push(node);
            }
        };
        const visitValue = (value: BrsType | undefined) => {
            if (isSceneGraphNode(value)) {
                visitNode(value as Node);
            } else if (value instanceof RoAssociativeArray) {
                if (!containers.has(value)) {
                    containers.add(value);
                    for (const element of value.elements.values()) {
                        visitValue(element);
                    }
                }
            } else if (value instanceof RoArray || value instanceof RoList) {
                if (!containers.has(value)) {
                    containers.add(value);
                    for (const element of value.elements) {
                        visitValue(element);
                    }
                }
            }
        };

        for (const root of roots) {
            if (root) {
                visitNode(root);
            }
        }
        for (const environment of environments) {
            visitValue(environment.getM());
            visitValue(environment.getRootM());
            for (const value of environment.getList(Scope.Function).values()) {
                visitValue(value);
            }
        }
        let node: Node | undefined;
        while ((node = pending.pop())) {
            for (const held of node.getHeldNodes()) {
                visitNode(held);
            }
            // A component keeps the nodes its XML created: findNode() still returns them once removed.
            for (const xmlNode of node.xmlNodes ?? []) {
                visitNode(xmlNode);
            }
            for (const field of node.getNodeFields().values()) {
                visitValue(field.getValue(false));
            }
            visitValue(node.m);
        }
        this.reachable = reachable;
    }
}
