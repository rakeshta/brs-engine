/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { sgRoot } from "./SGRoot";
import { Node, UiChild, UiElement, UiItem } from "./nodes/Node";
import { Poster } from "./nodes/Poster";
import { isSubtypeCheck } from "./factory/NodeFactory";

/** A Poster's `loadStatus` as a device's app-ui reports it (appui-poster-status-probe); "none" is left out. */
const LOAD_STATUS_CODES: Record<string, string> = { loading: "1", failed: "2", ready: "3" };

const XML_ESCAPES: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
    // Kept as references: a parser normalizes raw whitespace in an attribute value to spaces, and the
    // hosts indent the document line by line.
    "\n": "&#10;",
    "\r": "&#13;",
    "\t": "&#9;",
};

/**
 * Escapes text for an XML attribute value, dropping the characters XML 1.0 does not allow.
 * @param value Text to escape
 * @returns The escaped text
 */
export function escapeXml(value: string) {
    return value.replaceAll(
        // eslint-disable-next-line no-control-regex
        /[&<>"'\t\n\r]|[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
        (char) => XML_ESCAPES[char] ?? ""
    );
}

export function formatNumber(value: number) {
    return Number.isInteger(value) ? value.toString() : Number.parseFloat(value.toFixed(3)).toString();
}

export function formatColor(value: number) {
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
    const state = { index: 0, depth: 0, focusChain, visited: new Set<Node>(), lines };
    serializeNode(scene, state, children);
    return lines.join("\n");
}

interface SerializeState {
    index: number;
    depth: number;
    focusChain: Set<Node>;
    visited: Set<Node>;
    lines: string[];
    /** Set when a list lists the node as one of its items (see {@link UiItem}). */
    item?: UiItem;
}

function isUiElement(child: UiChild): child is UiElement {
    return !(child instanceof Node) && "tag" in child;
}

function nodeOf(child: UiChild): Node | undefined {
    if (child instanceof Node) {
        return child;
    }
    return "node" in child ? child.node : undefined;
}

/** A device lists only renderable nodes; synthetic elements are always listed. */
function listedChildren(children: UiChild[], visited: Set<Node>) {
    return children.filter((child) => {
        const node = nodeOf(child);
        return node === undefined || (!visited.has(node) && isSubtypeCheck(node.nodeSubtype, "Group"));
    });
}

function serializeNode(node: Node, state: SerializeState, children?: UiChild[]) {
    const { index, focusChain, visited, item } = state;
    visited.add(node);
    const uiChildren = listedChildren(children ?? node.getUiChildren(), visited);
    // A device reports a plain Group as a RenderableNode.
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
    if (focusChain.has(node) || item?.focused) {
        attrs.push(`focused="true"`);
    }
    // A list's items take focus from the list, so a device reports them all focusable.
    if (node.isFocusable() || item) {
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
    const rect = item?.rect ?? node.rectToParent;
    if (rect.width > 0 || rect.height > 0) {
        const bounds = [rect.x, rect.y, rect.width, rect.height].map(formatNumber).join(", ");
        attrs.push(`bounds="{${bounds}}"`);
    }
    for (const [name, value] of Object.entries(node.getUiAttrs())) {
        attrs.push(`${name}="${escapeXml(value)}"`);
    }
    // A component's own interface field named "text" is not reported by a device.
    if (node.hasSystemField("text")) {
        attrs.push(`text="${escapeXml(String(node.getValueJS("text") ?? ""))}"`);
    }
    const uri = node.getValueJS("uri");
    if (typeof uri === "string" && uri !== "") {
        attrs.push(`uri="${escapeXml(uri)}"`);
    }
    const loadStatus = node instanceof Poster ? LOAD_STATUS_CODES[String(node.getValueJS("loadStatus"))] : undefined;
    if (loadStatus) {
        attrs.push(`loadStatus="${loadStatus}"`);
    }
    const color = node.getValueJS("color");
    if (typeof color === "number") {
        attrs.push(`color="${formatColor(color)}"`);
    }
    attrs.push(`index="${item?.index ?? index}"`);
    writeElement(tag, attrs, uiChildren, state);
}

function serializeElement(element: UiElement, state: SerializeState) {
    const uiChildren = listedChildren(element.children, state.visited);
    const attrs: string[] = [];
    if (uiChildren.length > 0) {
        attrs.push(`children="${uiChildren.length}"`);
    }
    for (const [name, value] of Object.entries(element.attrs)) {
        attrs.push(`${name}="${escapeXml(value)}"`);
    }
    if (!("index" in element.attrs)) {
        attrs.push(`index="${state.index}"`);
    }
    writeElement(element.tag, attrs, uiChildren, state);
}

function writeElement(tag: string, attrs: string[], uiChildren: UiChild[], state: SerializeState) {
    const { depth, lines } = state;
    const indent = "\t".repeat(depth);
    const open = `${indent}<${tag} ${attrs.join(" ")}`;
    if (uiChildren.length === 0) {
        lines.push(`${open} />`);
        return;
    }
    lines.push(`${open}>`);
    const indexByTag = new Map<string, number>();
    for (const child of uiChildren) {
        const node = nodeOf(child);
        const childTag = node?.nodeSubtype ?? (child as UiElement).tag;
        const childIndex = indexByTag.get(childTag) ?? 0;
        indexByTag.set(childTag, childIndex + 1);
        const childState: SerializeState = { ...state, index: childIndex, depth: depth + 1, item: undefined };
        if (isUiElement(child)) {
            serializeElement(child, childState);
        } else if (node) {
            childState.item = child instanceof Node ? undefined : child;
            serializeNode(node, childState);
        }
    }
    lines.push(`${indent}</${tag}>`);
}
