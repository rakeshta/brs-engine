/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { SgNodesData } from "brs-engine";
import { sgRoot } from "./SGRoot";
import { Node } from "./nodes/Node";
import { ContentNode } from "./nodes/ContentNode";
import { escapeXml, formatColor, formatNumber } from "./AppUi";
import { jsValueOf } from "./factory/Serializer";

/**
 * Lists SceneGraph nodes the way a device answers ECP `query/sgnodes`, one element per node named
 * after its subtype. The engine keeps no registry of every node, so only nodes reachable from the
 * scene are listed: through children, and through a `content` field the way a device nests a list's
 * content under it. Only the node elements are returned; the host adds the `sgnodes` envelope.
 * @param scope `all` (the scene tree), `roots` (nodes without a parent; here only the scene), or
 *              `nodes:<id>` (every node in the scene tree whose id is `<id>`, without children)
 * @returns The node elements and how many there are.
 */
export function serializeSgNodes(scope: string): SgNodesData {
    const scene = sgRoot.scene;
    if (!scene) {
        return { xml: "", count: 0 };
    }
    const focusChain = new Set<Node>();
    let focused: unknown = sgRoot.focused;
    while (focused instanceof Node) {
        focusChain.add(focused);
        focused = focused.getNodeParent();
    }
    const lines: string[] = [];
    if (scope === "roots") {
        lines.push(`<${tagOf(scene)} ${attributesOf(scene, 0, focusChain).join(" ")} />`);
    } else if (scope.startsWith("nodes:")) {
        const id = scope.slice("nodes:".length);
        walk(scene, new Set(), (node) => {
            if (node.getId() === id) {
                lines.push(`<${tagOf(node)} ${attributesOf(node, 0, focusChain).join(" ")} />`);
            }
        });
    } else {
        writeTree(scene, 0, new Set(), focusChain, lines);
    }
    const count = lines.filter((line) => !/^\s*<(\/|ContentMetaData )/.test(line)).length;
    return { xml: lines.join("\n"), count };
}

function childNodesOf(node: Node, visited: Set<Node>) {
    const children: Node[] = [];
    const field = node.getNodeFields().get("content");
    const content = field && !field.isHidden() ? field.getValue() : undefined;
    if (content instanceof Node && !visited.has(content)) {
        children.push(content);
    }
    for (const child of node.getNodeChildren()) {
        if (child instanceof Node && !visited.has(child) && !children.includes(child)) {
            children.push(child);
        }
    }
    return children;
}

function walk(node: Node, visited: Set<Node>, visit: (node: Node) => void) {
    visited.add(node);
    visit(node);
    for (const child of childNodesOf(node, visited)) {
        walk(child, visited, visit);
    }
}

function writeTree(node: Node, depth: number, visited: Set<Node>, focusChain: Set<Node>, lines: string[]) {
    visited.add(node);
    const children = childNodesOf(node, visited);
    const indent = "\t".repeat(depth);
    const open = `${indent}<${tagOf(node)} ${attributesOf(node, children.length, focusChain).join(" ")}`;
    const metadata = node instanceof ContentNode ? contentMetaDataOf(node) : undefined;
    if (children.length === 0 && !metadata) {
        lines.push(`${open} />`);
        return;
    }
    lines.push(`${open}>`);
    if (metadata) {
        lines.push(`${indent}\t${metadata}`);
    }
    for (const child of children) {
        if (!visited.has(child)) {
            writeTree(child, depth + 1, visited, focusChain, lines);
        }
    }
    lines.push(`${indent}</${tagOf(node)}>`);
}

/**
 * A device lists a ContentNode's metadata as a `ContentMetaData` child, ahead of (and not counted
 * with) its children, holding the metadata fields the app set.
 * @param node A ContentNode
 * @returns The `ContentMetaData` element
 */
function contentMetaDataOf(node: ContentNode) {
    const attrs: string[] = [];
    for (const model of node.defaultFields) {
        // The metadata fields are the ones a ContentNode hides until they are set.
        if (!model.hidden) {
            continue;
        }
        const value = peek(node, model.name.toLowerCase());
        if ((typeof value === "string" && value !== "") || typeof value === "number" || typeof value === "boolean") {
            attrs.push(`${model.name}="${escapeXml(String(value))}"`);
        }
    }
    return attrs.length > 0 ? `<ContentMetaData ${attrs.join(" ")} />` : "<ContentMetaData />";
}

/** A device reports a plain Group as a RenderableNode. */
function tagOf(node: Node) {
    return node.nodeSubtype === "Group" ? "RenderableNode" : node.nodeSubtype;
}

function attributesOf(node: Node, childCount: number, focusChain: Set<Node>) {
    const attrs: string[] = [];
    if (childCount > 0) {
        attrs.push(`children="${childCount}"`);
    }
    const parentType = sgRoot.nodeDefMap.get(node.nodeSubtype.toLowerCase())?.extends;
    if (parentType) {
        attrs.push(`extends="${escapeXml(parentType)}"`);
    }
    const id = node.getId();
    if (id) {
        attrs.push(`name="${escapeXml(id)}"`);
    }
    if (focusChain.has(node)) {
        attrs.push(`focused="true"`);
    }
    if (node.isFocusable()) {
        attrs.push(`focusable="true"`);
    }
    if (peek(node, "visible") === false) {
        attrs.push(`visible="false"`);
    }
    const translation = peek(node, "translation");
    if (Array.isArray(translation) && (translation[0] || translation[1])) {
        attrs.push(`translation="{${formatNumber(translation[0])}, ${formatNumber(translation[1])}}"`);
    }
    const rect = node.rectToParent;
    if (rect.width > 0 || rect.height > 0) {
        const bounds = [rect.x, rect.y, rect.width, rect.height].map(formatNumber).join(", ");
        attrs.push(`bounds="{${bounds}}"`);
    }
    const text = peek(node, "text");
    if (typeof text === "string") {
        attrs.push(`text="${escapeXml(text)}"`);
    }
    const uri = peek(node, "uri");
    if (typeof uri === "string" && uri !== "") {
        attrs.push(`uri="${escapeXml(uri)}"`);
    }
    const color = peek(node, "color");
    if (typeof color === "number") {
        attrs.push(`color="${formatColor(color)}"`);
    }
    // The engine's reference counting is approximate and can dip below zero.
    attrs.push(`bscref="${Math.max(0, node.getReferenceCount())}"`);
    return attrs;
}

/**
 * Reads a field without side effects: a debug query must not materialize or un-hide a ContentNode's
 * metadata fields, which would change what the app sees in `getFields()`.
 */
function peek(node: Node, name: string) {
    const field = node.getNodeFields().get(name);
    return field && !field.isHidden() ? jsValueOf(field.getValue()) : undefined;
}
