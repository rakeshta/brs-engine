import { SgNodesData } from "brs-engine";
/**
 * Lists SceneGraph nodes the way a device answers ECP `query/sgnodes`, one element per node named
 * after its subtype. The engine keeps no registry of every node, so only nodes reachable from the
 * scene are listed: through children, and through a `content` field the way a device nests a list's
 * content under it. Only the node elements are returned; the host adds the `sgnodes` envelope.
 * @param scope `all` (the scene tree), `roots` (nodes without a parent; here only the scene), or
 *              `nodes:<id>` (every node in the scene tree whose id is `<id>`, without children)
 * @returns The node elements and how many there are.
 */
export declare function serializeSgNodes(scope: string): SgNodesData;
//# sourceMappingURL=SgNodes.d.ts.map