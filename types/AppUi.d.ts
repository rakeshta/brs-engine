import { Node, UiItem } from "./nodes/Node";
/**
 * Escapes text for an XML attribute value, dropping the characters XML 1.0 does not allow.
 * @param value Text to escape
 * @returns The escaped text
 */
export declare function escapeXml(value: string): string;
export declare function formatNumber(value: number): string;
export declare function formatColor(value: number): string;
/** @returns The focused node and its ancestors. */
export declare function focusChainOf(): Set<Node>;
/** A device reports a plain Group as a RenderableNode. */
export declare function uiTagOf(node: Node): string;
export interface NodeAttributeOptions {
    childCount: number;
    focusChain: Set<Node>;
    /** How a field is read: `query/sgnodes` must not materialize fields the app has not set. */
    read: (node: Node, field: string) => unknown;
    /** Set when a list lists the node as one of its items (see {@link UiItem}). */
    item?: UiItem;
}
/**
 * The attributes a device reports for a node in both `query/app-ui` and `query/sgnodes`, which then
 * add their own: `index` and `bscref`.
 * @param node The node
 * @param options What the attributes depend on besides the node
 * @returns The attributes, as `name="value"` strings
 */
export declare function nodeAttributes(node: Node, options: NodeAttributeOptions): string[];
/**
 * Serializes the scene the way a device answers ECP `query/app-ui`: one element per node, named after
 * its subtype, with the attributes a device reports (`name`, `focused`, `visible`, `translation`,
 * `bounds`, `text`, …). Only the scene element is returned; the host adds the `app-ui` envelope.
 * @returns The scene element, or an empty string when no scene is shown.
 */
export declare function serializeAppUi(): string;
//# sourceMappingURL=AppUi.d.ts.map