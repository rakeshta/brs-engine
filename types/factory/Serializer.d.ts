import { BrsType, FlexObject, RoAssociativeArray, RoMessagePort } from "brs-engine";
import { ContentNode, Node } from "../nodes";
/**
 * Converts a BrsType value to its representation as a JavaScript type.
 * @param {BrsType} value Some BrsType value.
 * @param {boolean} deep Whether to recursively convert nested structures. Defaults to true.
 * @param {Node} host Optional host node for observing context.
 * @param {WeakSet<object>} visited Optional set tracking visited nodes and containers for circular
 * reference detection. Nodes stay in the set for the whole pass (deduped as `_circular_` stubs);
 * arrays/AAs are tracked per-path (entered on descent, released on return) so a container referenced
 * twice still serializes both times, while a container reachable from itself serializes as `null`.
 * @return {any} The JavaScript representation of `x`.
 */
export declare function jsValueOf(value: BrsType, deep?: boolean, host?: Node, visited?: WeakSet<object>): any;
/**
 * Converts a value to its representation as a BrsType. If no such
 * representation is possible, throws an Error.
 * @param {any} value Some value.
 * @param {boolean} cs Whether to return an AA as case sensitive.
 * @param {Map<string, Node>} nodeMap Optional map to track nodes by ID for resolving circular references.
 * @return {BrsType} The BrsType representation of `x`.
 * @throws {Error} If `x` cannot be represented as a BrsType.
 */
export declare function brsValueOf(value: any, cs?: boolean, nodeMap?: Map<string, Node>): BrsType;
/**
 * Converts a RoAssociativeArray to a JavaScript object, converting each property to the corresponding JavaScript type.
 * @param aa The RoAssociativeArray to convert.
 * @param deep Whether to recursively convert nested structures. Defaults to true.
 * @param host Optional host node for observing context.
 * @param visited Optional set tracking visited nodes and containers for circular reference detection.
 * @returns A JavaScript object with the converted properties.
 */
export declare function fromAssociativeArray(aa: RoAssociativeArray, deep?: boolean, host?: Node, visited?: WeakSet<object>): FlexObject;
/**
 * Converts a JavaScript object or Map to a RoAssociativeArray, converting each property or entry to the corresponding BrightScript type.
 * @param input The JavaScript object or Map to convert.
 * @param {boolean} cs Whether to return an AA as case sensitive.
 * @param {Map<string, Node>} nodeMap Optional map to track nodes by ID for resolving circular references.
 * @returns A RoAssociativeArray with the converted properties or entries.
 */
export declare function toAssociativeArray(input: Map<string, any> | FlexObject, cs?: boolean, nodeMap?: Map<string, Node>): RoAssociativeArray;
export declare function toSGNode(obj: any, type: string, subtype: string, child?: boolean, nodeMap?: Map<string, Node>): Node;
/**
 * Retrieves the serialized node type and subtype information from a serialized node object.
 * @param value The serialized node object.
 * @returns An object containing the type and subtype, or undefined if not found or invalid.
 */
export declare function getSerializedNodeInfo(value: any): {
    type: string;
    subtype: string;
} | undefined;
/**
 * Updates an existing RoSGNode tree in-place by matching serialized addresses.
 * Falls back to creating a new node when it can't find a matching instance.
 * @param obj Serialized node representation (from fromSGNode).
 * @param targetNode Existing node instance to reconcile against.
 * @param nodeMap Optional address map containing existing nodes to be updated.
 * @returns The updated (or newly created) node instance.
 */
export declare function updateSGNode(obj: any, targetNode: Node, nodeMap?: Map<string, Node>): Node;
/** Options controlling how a node is serialized for another thread. */
export interface SerializeOptions {
    /**
     * Include the node's script-scope `m` (`_m_`). Only correct for an ownership transfer — a node
     * keeping its owner is read back through a rendezvous to that owner, whose `m` is authoritative.
     */
    scriptScope?: boolean;
    /**
     * Emit this node's node-valued fields as address-only proxy references instead of recursing
     * into them. Applies to the node's own fields only, not to anything nested below them.
     */
    shallowRefs?: boolean;
}
/**
 * Serializes a node as an address-only reference: enough for the receiving thread to hold it and
 * rendezvous to the owner on access, without shipping its subtree.
 *
 * The stub is flagged `_proxy_` so the rebuilt node knows its field list is incomplete. Normally
 * the first read of the field holding it rendezvouses and replaces the stub with a full copy, but
 * in `fastFieldReads` mode that read can be served from the local cache and hand the stub itself
 * to the app — at which point a read of any field on it must still reach the owner rather than
 * answer `invalid`.
 * @param node Node to reference.
 * @returns A minimal serialized node stub: type, address, owner, and the proxy flag.
 */
export declare function proxyNodeRef(node: Node): FlexObject;
/**
 * Serializes a Task node's script-scope `m` for launch, shipping the render-owned `global` node
 * with its node-valued fields as proxy references instead of deep copies.
 *
 * On a device `m.global` is shared; here every Task worker gets a copy, and apps keep most of their
 * state as node-valued global fields (managers, config, caches), so a deep copy made each Task
 * payload carry the whole global tree — a dominant memory cost when many tasks run at once. Those
 * fields rendezvous on read from a Task anyway (`Node.get`), which materializes the real value on
 * first access, so the launch payload only has to carry the reference. `m.top` and every other
 * entry stay deep: the task owns them and reads them locally.
 * @param m The Task node's script-scope `m`.
 * @param host The Task node (observer context for serialization).
 * @returns The serialized `m`, with `global` shallow-referenced.
 */
export declare function serializeTaskM(m: RoAssociativeArray, host: Node): FlexObject;
/**
 * Converts a RoSGNode to a JavaScript object, converting each field to the corresponding JavaScript type.
 * @param node The RoSGNode to convert.
 * @param deep Whether to recursively convert child nodes. Defaults to true.
 * @param host Optional host node for observing context.
 * @param visited Optional WeakSet to track visited nodes and prevent circular references.
 * @returns A JavaScript object with the converted fields.
 */
export declare function fromSGNode(node: Node, deep?: boolean, host?: Node, visited?: WeakSet<object>, options?: SerializeOptions): FlexObject;
/** Serialized form of a roSGNodeEvent queued on a task's port before the task thread launched. */
export interface SerializedPortEvent {
    /** Address of the node the event originated from. */
    node: string;
    field: string;
    value: any;
    info?: any;
}
/**
 * Drains the roSGNodeEvents queued on message ports held directly by a task's `m` and serializes
 * them for the launching task thread. On a device the task's copied `m` references the same native
 * port, so events queued before `control = "RUN"` (e.g. a field set right before launch, observed
 * by the port in init()) are seen by the task function's wait(); the simulator must carry them
 * across explicitly or the task blocks forever on a wait for an event that already fired.
 * @param m The task node's script-scope `m`.
 * @param host The task node (observer context for value serialization).
 * @returns Events keyed by the `m` entry holding the port, or undefined when none are queued.
 */
export declare function collectPortNodeEvents(m: RoAssociativeArray, host: Node): Record<string, SerializedPortEvent[]> | undefined;
/**
 * Hands a task's message ports over to the thread being launched. On a device the launched thread
 * receives the original `m` and the render thread keeps a clone without the ports, so they read
 * `invalid` there and on any later run of the same task. Each port is detached, since the field
 * observers registered with it still notify on the render thread and nothing would drain it.
 * @param m The task node's render-side script-scope `m`, after its launch payload was built.
 * @returns The ports handed over.
 */
export declare function detachLaunchedPorts(m: RoAssociativeArray): Set<RoMessagePort>;
/**
 * Replays pre-launch port events (see `collectPortNodeEvents`) into the task thread's restored
 * ports, re-targeting each event's node to its task-side instance. Events from nodes other than
 * the task node or the global node can't be resolved this early and are dropped with a warning.
 * @param portEvents Serialized events keyed by the `m` entry holding the port.
 * @param m The task-side `m` holding the restored ports.
 * @param taskNode The task node on the task thread.
 * @param globalNode The task thread's global node.
 */
export declare function replayPortNodeEvents(portEvents: Record<string, SerializedPortEvent[]>, m: RoAssociativeArray, taskNode: Node, globalNode: Node): void;
/**
 * Converts a roAssociativeArray to a ContentNode component
 * @param associativeArray The RoAssociativeArray to convert.
 * @returns A ContentNode object with the converted fields.
 */
export declare function toContentNode(associativeArray: RoAssociativeArray): ContentNode;
/**
 * Converts a ContentNode component into a roAssociativeArray
 * @param contentNode The content node to be converted
 * @returns An associative array with the converted data
 */
export declare function fromContentNode(contentNode: ContentNode): RoAssociativeArray;
//# sourceMappingURL=Serializer.d.ts.map