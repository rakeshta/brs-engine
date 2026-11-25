/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { sgRoot } from "./SGRoot";
import { Node } from "./nodes/Node";
import { isSubtypeCheck } from "./factory/NodeFactory";

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

function escapeXml(value: string) {
    return value.replaceAll(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

function formatNumber(value: number) {
    return Number.isInteger(value) ? value.toString() : Number.parseFloat(value.toFixed(3)).toString();
}

function formatColor(value: number) {
    return `#${(value >>> 0).toString(16).padStart(8, "0")}`;
}

/**
 * Serializes the scene the way a device answers ECP `query/app-ui`: one element per node, named after
 * its subtype, with the attributes a device reports (`name`, `focused`, `visible`, `translation`,
 * `bounds`, `text`, …). Only the scene element is returned; the host adds the `app-ui` envelope.
 * @returns The scene element, or an empty string when no scene is shown.
 */
export function serializeAppUi(): string {
    const scene = sgRoot.scene;
    if (!scene) {
        return "";
    }
    const focusChain = new Set<Node>();
    let node: unknown = sgRoot.focused;
    while (node instanceof Node) {
        focusChain.add(node);
        node = node.getNodeParent();
    }
    const lines: string[] = [];
    const children = scene.getUiChildren();
    if (scene.dialog instanceof Node && !children.includes(scene.dialog)) {
        children.push(scene.dialog);
    }
    serializeNode(scene, { index: 0, depth: 0, focusChain, visited: new Set(), lines }, children);
    return lines.join("\n");
}

interface SerializeState {
    index: number;
    depth: number;
    focusChain: Set<Node>;
    visited: Set<Node>;
    lines: string[];
}

function serializeNode(node: Node, state: SerializeState, children?: Node[]) {
    const { index, depth, focusChain, visited, lines } = state;
    visited.add(node);
    // A device lists only renderable nodes, and reports a plain Group as a RenderableNode.
    const uiChildren = (children ?? node.getUiChildren()).filter(
        (child) => !visited.has(child) && isSubtypeCheck(child.nodeSubtype, "Group")
    );
    const tag = node.nodeSubtype === "Group" ? "RenderableNode" : node.nodeSubtype;
    const attrs: string[] = [];
    if (uiChildren.length > 0) {
        attrs.push(`children="${uiChildren.length}"`);
    }
    const parentType = sgRoot.nodeDefMap.get(tag.toLowerCase())?.extends;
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
    if (node.getValueJS("visible") === false) {
        attrs.push(`visible="false"`);
    }
    const opacity = node.getValueJS("opacity");
    if (typeof opacity === "number" && opacity !== 1) {
        attrs.push(`opacity="${formatNumber(opacity)}"`);
    }
    const translation = node.getValueJS("translation");
    if (Array.isArray(translation) && (translation[0] || translation[1])) {
        attrs.push(`translation="{${formatNumber(translation[0])}, ${formatNumber(translation[1])}}"`);
    }
    const rect = node.rectToParent;
    if (rect.width > 0 || rect.height > 0) {
        const bounds = [rect.x, rect.y, rect.width, rect.height].map(formatNumber).join(", ");
        attrs.push(`bounds="{${bounds}}"`);
    }
    if (node.hasNodeField("text")) {
        attrs.push(`text="${escapeXml(String(node.getValueJS("text") ?? ""))}"`);
    }
    const uri = node.getValueJS("uri");
    if (typeof uri === "string" && uri !== "") {
        attrs.push(`uri="${escapeXml(uri)}"`);
    }
    const color = node.getValueJS("color");
    if (typeof color === "number") {
        attrs.push(`color="${formatColor(color)}"`);
    }
    attrs.push(`index="${index}"`);
    const indent = "\t".repeat(depth);
    const open = `${indent}<${tag} ${attrs.join(" ")}`;
    if (uiChildren.length === 0) {
        lines.push(`${open} />`);
        return;
    }
    lines.push(`${open}>`);
    const indexBySubtype = new Map<string, number>();
    for (const child of uiChildren) {
        const childIndex = indexBySubtype.get(child.nodeSubtype) ?? 0;
        indexBySubtype.set(child.nodeSubtype, childIndex + 1);
        serializeNode(child, { ...state, index: childIndex, depth: depth + 1 });
    }
    lines.push(`${indent}</${tag}>`);
}
