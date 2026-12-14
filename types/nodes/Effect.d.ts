import { AAMember, IfDraw2D, Rect } from "brs-engine";
import { FieldModel } from "../SGTypes";
import { Node } from "./Node";
import { Group } from "./Group";
/**
 * Roku OS 16.0 `Effect` node: a data-only node referenced by a Poster/Rectangle's `effect` field
 * that applies rounded corners, a border stroke and a linear/radial gradient to that node's own
 * content. Field spec taken directly from the Roku OS 16.0 Beta release notes
 * (`external/dev-doc/docs/DEVELOPER/release-notes/index.md`) — no dedicated reference page exists
 * yet under `external/dev-doc/docs/REFERENCES/scenegraph/` as of this writing, so several rendering
 * details below are inferences from that prose, not device-measured facts.
 *
 * This engine has no real GPU/shader pipeline, so the effect is approximated with Canvas2D
 * primitives (`IfDraw2D.pushRoundedClip`/`strokeRoundedRect`/`fillEffectGradient`/
 * `strokeEffectGradient`). `supported` is always `true`: the approximation has no device/config
 * gate that could fail it.
 *
 * Declaring an `effect` field on a node is not enough by itself — a node's own `renderNodeContent`
 * must also wrap its content-drawing call in `applyNodeEffect` (see `Rectangle`/`Poster`) for the
 * field to do anything; there is no template-level hook that applies it automatically.
 */
export declare class Effect extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    constructor(initializedFields?: AAMember[], name?: string);
}
/**
 * Remaps Roku's `borderRadius` order (clockwise from top-right: [topRight, bottomRight,
 * bottomLeft, topLeft]) to Canvas2D `roundRect()`'s own order ([topLeft, topRight, bottomRight,
 * bottomLeft]), applying the 0/1/4 truncation rule above.
 */
export declare function normalizeBorderRadius(raw: unknown): [number, number, number, number];
/** "At least 2 and at most 8 color values... Indexes 8 or higher are ignored." */
export declare function resolveGradientColors(raw: unknown): number[];
/**
 * "It should have the same length as gradientColors, and is truncated or ignored if it does not"
 * — a longer array is truncated to the first N stops; any other mismatch (shorter, or empty) falls
 * back to an even distribution across [0, 1].
 */
export declare function resolveGradientStops(colors: number[], raw: unknown): number[];
/**
 * Wraps a Poster/Rectangle's own content-drawing call with its `effect` field's rounded-clip,
 * gradient fill and border stroke, when one is assigned and `Effect.supported` is true. Falls
 * through to `drawContent(rect, rotation, scale)` unmodified otherwise, per the spec: "the node to
 * which it is applied renders as though the Effect were not present."
 *
 * A free function rather than a `Group` method/hook: keeps `Group.renderNode`'s template contract
 * (`.claude/docs/scenegraph-invariants.md`) untouched — this only brackets a node's own "draw my
 * content" step, exactly where `MaskGroup`'s offscreen composite brackets `super.renderNodeContent`.
 *
 * `rotation`/`center`/`scale` are the same values the caller would otherwise hand its own
 * `doDrawRotatedRect`/`doDrawRotatedBitmap` call. When an effect is present, THIS function
 * composes that rotate/scale-around-pivot transform once (via `IfDraw2D.pushRoundedClip`) and
 * calls `drawContent` with an already-local, unrotated/unscaled rect — so the rounded clip, the
 * content, and the border/gradient all rotate and scale together as one rigid shape instead of the
 * effect staying axis-aligned under a rotated/scaled node. `drawContent` must draw using the
 * `rect`/`rotation`/`scale` it is CALLED with, not values captured from its enclosing scope, since
 * they differ between the two branches below.
 */
export declare function applyNodeEffect(node: Group, rect: Rect, draw2D: IfDraw2D | undefined, opacity: number, drawContent: (rect: Rect, rotation: number, scale: [number, number]) => void, rotation?: number, center?: number[], scale?: [number, number]): void;
//# sourceMappingURL=Effect.d.ts.map