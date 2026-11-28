import {
    AAMember,
    Interpreter,
    Float,
    RoBitmap,
    IfDraw2D,
    BrsCanvas,
    BrsCanvasContext2D,
    Rect,
    createNewCanvas,
    releaseCanvas,
    drawCanvasRegion,
} from "brs-engine";
import { FieldModel } from "../SGTypes";
import { SGNodeType } from ".";
import { Group } from "./Group";
import { ArrayGrid } from "./ArrayGrid";
import { Node } from "./Node";
import { brsValueOf } from "../factory/Serializer";
import { invertSceneMap } from "../SGUtil";

/** Pixels kept around the children's scene rect, for antialiased edges drawn just past it. */
const CONTENT_PAD = 2;

/** The scene-sized canvases a MaskGroup renders through: its children, and the mask laid over them. */
interface MaskScratch {
    content: RoBitmap;
    draw: IfDraw2D;
    mask: BrsCanvas;
}

/**
 * Reused across frames and MaskGroups, one per nesting depth (a MaskGroup inside another renders while
 * the outer one still holds its own): allocating scene-sized canvases per group per frame dominated
 * rendering a screen of masked cards.
 */
const scratchPool: MaskScratch[] = [];
let scratchDepth = 0;

function acquireScratch(width: number, height: number): MaskScratch {
    let scratch = scratchPool[scratchDepth];
    if (scratch?.content.width !== width || scratch?.content.height !== height) {
        if (scratch) {
            releaseCanvas(scratch.content.getCanvas());
            releaseCanvas(scratch.mask);
        }
        const content = new RoBitmap(brsValueOf({ width, height, alphaEnable: true }));
        scratch = { content, draw: new IfDraw2D(content), mask: createNewCanvas(width, height) };
        scratchPool[scratchDepth] = scratch;
    }
    scratchDepth++;
    const ctx = scratch.content.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return scratch;
}

/** Releases the scratch canvases, as when the screen closes: they are scene-sized. */
export function releaseMaskScratch() {
    for (const scratch of scratchPool.splice(0)) {
        releaseCanvas(scratch.content.getCanvas());
        releaseCanvas(scratch.mask);
    }
}

/**
 * Whether a node in the subtree draws past the bounds it reports: a list or grid draws its rows out
 * to the screen's edge and its focus indicator outside the list.
 */
function drawsPastBounds(node: Node): boolean {
    return (
        node instanceof ArrayGrid ||
        node.getNodeChildren().some((child) => child instanceof Node && drawsPastBounds(child))
    );
}

/** The scene pixels `bounds` covers, padded and kept within the scene; the whole scene if unknown. */
function contentRegion(bounds: Rect, sceneW: number, sceneH: number): Rect {
    const { x, y, width, height } = bounds;
    if (![x, y, width, height].every(Number.isFinite)) {
        return { x: 0, y: 0, width: sceneW, height: sceneH };
    }
    const left = Math.max(0, Math.floor(x) - CONTENT_PAD);
    const top = Math.max(0, Math.floor(y) - CONTENT_PAD);
    const right = Math.min(sceneW, Math.ceil(x + width) + CONTENT_PAD);
    const bottom = Math.min(sceneH, Math.ceil(y + height) + CONTENT_PAD);
    return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

export class MaskGroup extends Group {
    readonly defaultFields: FieldModel[] = [
        { name: "maskUri", type: "uri", value: "" },
        { name: "maskSize", type: "vector2d", value: "[0, 0]" },
        { name: "maskOffset", type: "vector2d", value: "[0, 0]" },
        { name: "maskBitmapWidth", type: "float", value: "0" },
        { name: "maskBitmapHeight", type: "float", value: "0" },
    ];
    constructor(initializedFields: AAMember[] = [], readonly name: string = SGNodeType.MaskGroup) {
        super([], name);
        this.setExtendsType(SGNodeType.MaskGroup, SGNodeType.Group);

        this.registerDefaultFields(this.defaultFields);
        this.registerInitializedFields(initializedFields);
    }

    protected renderNodeContent(
        interpreter: Interpreter,
        origin: number[],
        angle: number,
        opacity: number,
        draw2D?: IfDraw2D
    ) {
        if (this.skipRender(draw2D)) {
            return;
        }
        const maskUri = this.getValueJS("maskUri") as string;
        const maskBitmap = maskUri ? this.loadBitmap(maskUri) : undefined;
        this.updateMaskBitmapFields(maskBitmap);

        // Fallback path: with no draw target, no/invalid mask, or an empty scene, behave like a
        // plain Group. This mirrors the documented behavior on Roku players without OpenGL, where
        // a MaskGroup just renders its children without applying the alpha mask.
        // The `!draw2D` term is load-bearing beyond the layout-pass case, and must stay FIRST: a fully
        // transparent subtree also arrives here with its draw target dropped, and the offscreen path below
        // would allocate a scene-sized bitmap and build a REAL IfDraw2D over it — re-injecting a live draw
        // target into a subtree the template just decided must not paint. Do not relax this to
        // `isLayoutPass`, and do not hoist the allocation above it.
        if (!draw2D || !maskBitmap?.isValid() || this.sceneRect.width <= 0 || this.sceneRect.height <= 0) {
            super.renderNodeContent(interpreter, origin, angle, opacity, draw2D);
            return;
        }

        // Render children into a scene-sized offscreen bitmap so their pixel coordinates line up
        // 1:1 with the screen, then knock out alpha with the mask and composite the result back.
        const scratch = acquireScratch(this.sceneRect.width, this.sceneRect.height);
        try {
            this.renderMasked(interpreter, origin, angle, opacity, draw2D, maskBitmap, scratch);
        } finally {
            scratchDepth--;
        }
    }

    private renderMasked(
        interpreter: Interpreter,
        origin: number[],
        angle: number,
        opacity: number,
        draw2D: IfDraw2D,
        maskBitmap: RoBitmap,
        scratch: MaskScratch
    ) {
        const offscreen = scratch.content;
        // The offscreen bitmap is in screen pixels, while the children draw in this node's parent
        // units: give it the ancestors' scale the main canvas already carries.
        const map = this.sceneMap;
        offscreen.getContext().setTransform(map.sx, 0, 0, map.sy, map.bx, map.by);
        // Group.renderNode handles transforms, child rendering, bounding rects, and render tracking.
        super.renderNodeContent(interpreter, origin, angle, opacity, scratch.draw);
        offscreen.getContext().setTransform(1, 0, 0, 1, 0, 0);

        // Only the pixels the children drew need the mask: the rest of the offscreen stays clear.
        const region = drawsPastBounds(this)
            ? { x: 0, y: 0, width: offscreen.width, height: offscreen.height }
            : contentRegion(this.rectToScene, offscreen.width, offscreen.height);
        if (region.width === 0 || region.height === 0) {
            return;
        }
        // The mask coordinate system origin is the group origin in scene space (translation applied).
        // Note: any rotation on the MaskGroup itself rotates the children (handled above) but the mask
        // is applied in axis-aligned scene space, which is an accepted limitation of the simulation.
        // DEVICE-OBSERVED (Roku OS 16, probe `test/simulator/probes/group-scale-probe` S8): an
        // ancestor's scale moves the mask with the content but leaves `maskSize` unscaled, so a
        // 200x200 round mask over content scaled to 100x100 shows a quarter circle.
        const nodeTrans = this.getTranslation();
        const maskX = (origin[0] + nodeTrans[0]) * map.sx + map.bx;
        const maskY = (origin[1] + nodeTrans[1]) * map.sy + map.by;
        this.applyMask(offscreen, scratch.mask, maskBitmap, maskX, maskY, region);

        // Children were already drawn at the group opacity, so composite the masked result as-is,
        // undoing the ancestors' scale on the main canvas so offscreen pixels land 1:1 on screen.
        const inverse = invertSceneMap(map);
        if (inverse) {
            const dest = {
                x: inverse.bx + region.x * inverse.sx,
                y: inverse.by + region.y * inverse.sy,
                width: region.width * inverse.sx,
                height: region.height * inverse.sy,
            };
            draw2D.doDrawCroppedBitmap(offscreen, region, dest);
        }
    }

    /** Reports the loaded mask bitmap's actual dimensions through the read-only fields. */
    private updateMaskBitmapFields(maskBitmap?: RoBitmap) {
        const width = maskBitmap?.isValid() ? maskBitmap.width : 0;
        const height = maskBitmap?.isValid() ? maskBitmap.height : 0;
        if ((this.getValueJS("maskBitmapWidth") as number) !== width) {
            super.setValue("maskBitmapWidth", new Float(width));
        }
        if ((this.getValueJS("maskBitmapHeight") as number) !== height) {
            super.setValue("maskBitmapHeight", new Float(height));
        }
    }

    /**
     * Multiplies the alpha of the already-rendered offscreen bitmap by the alpha of the mask bitmap.
     * The mask is scaled by maskSize (a 0 element means "use the bitmap's actual size in that
     * dimension") and offset by maskOffset relative to the group origin. Where the transformed mask
     * does not cover the group, the nearest edge row/column of the mask is repeated (edge-clamp).
     * Only `region` of the offscreen is masked, and only it is read back by the caller.
     */
    private applyMask(
        offscreen: RoBitmap,
        maskLayer: BrsCanvas,
        maskBitmap: RoBitmap,
        originX: number,
        originY: number,
        region: Rect
    ) {
        const maskSize = this.getValueJS("maskSize") as number[];
        const maskOffset = this.getValueJS("maskOffset") as number[];
        const bw = maskBitmap.width;
        const bh = maskBitmap.height;
        if (bw <= 0 || bh <= 0) {
            return;
        }
        const mw = maskSize[0] > 0 ? maskSize[0] : bw;
        const mh = maskSize[1] > 0 ? maskSize[1] : bh;
        const mx = originX + maskOffset[0];
        const my = originY + maskOffset[1];
        const sceneW = offscreen.width;
        const sceneH = offscreen.height;

        // Build the mask alpha layer over the region, edge-clamping outside the mask rect.
        const mctx = maskLayer.getContext("2d") as BrsCanvasContext2D;
        mctx.save();
        mctx.clearRect(region.x, region.y, region.width, region.height);
        mctx.beginPath();
        mctx.rect(region.x, region.y, region.width, region.height);
        mctx.clip();
        mctx.imageSmoothingEnabled = true;
        const src = maskBitmap.getCanvas();

        const blit = (
            sx: number,
            sy: number,
            sw: number,
            sh: number,
            dx: number,
            dy: number,
            dw: number,
            dh: number
        ) => {
            if (dw > 0 && dh > 0) {
                drawCanvasRegion(mctx, src, sx, sy, sw, sh, dx, dy, dw, dh);
            }
        };
        const rightX = mx + mw;
        const bottomY = my + mh;
        const rightW = sceneW - rightX;
        const bottomH = sceneH - bottomY;
        // Center (the transformed mask itself).
        blit(0, 0, bw, bh, mx, my, mw, mh);
        // Edge strips (1px source slices stretched to the gap).
        blit(0, 0, 1, bh, 0, my, mx, mh); // left
        blit(bw - 1, 0, 1, bh, rightX, my, rightW, mh); // right
        blit(0, 0, bw, 1, mx, 0, mw, my); // top
        blit(0, bh - 1, bw, 1, mx, bottomY, mw, bottomH); // bottom
        // Corners (1px source slices stretched to fill).
        blit(0, 0, 1, 1, 0, 0, mx, my); // top-left
        blit(bw - 1, 0, 1, 1, rightX, 0, rightW, my); // top-right
        blit(0, bh - 1, 1, 1, 0, bottomY, mx, bottomH); // bottom-left
        blit(bw - 1, bh - 1, 1, 1, rightX, bottomY, rightW, bottomH); // bottom-right
        mctx.restore();

        // Multiply the offscreen alpha by the mask alpha.
        const octx = offscreen.getContext();
        octx.save();
        octx.globalCompositeOperation = "destination-in";
        const { x, y, width, height } = region;
        drawCanvasRegion(octx, maskLayer, x, y, width, height, x, y, width, height);
        octx.restore();
        offscreen.makeDirty();
    }
}
