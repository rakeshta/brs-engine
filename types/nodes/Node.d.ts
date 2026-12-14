import { AAMember, BrsBoolean, BrsEvent, BrsInvalid, BrsString, BrsType, BrsValue, RoAssociativeArray, RoMessagePort, Rect, IfDraw2D, Interpreter, SyncType } from "brs-engine";
import { FieldAlias, FieldKind, FieldModel, FreshFieldState, ObserverScope, FieldAliasTarget } from "../SGTypes";
import { RoSGNode, SubRectSpace } from "../components/RoSGNode";
import { Field } from "../nodes/Field";
import { SGNodeType } from ".";
import { ComponentDefinition } from "../parser/ComponentDefinition";
export type ChangeOperation = "none" | "insert" | "add" | "remove" | "set" | "clear" | "move" | "setall" | "modify";
/** An element a device lists in ECP `query/app-ui` that is not a node of its own, such as a RowList's rows. */
export interface UiElement {
    tag: string;
    attrs: Record<string, string>;
    children: UiChild[];
}
/**
 * A node a list lists at its own position: its `index` in the list, whether it is the focused item,
 * and where the list last drew it, when the list positions items without moving them.
 */
export interface UiItem {
    node: Node;
    index: number;
    focused: boolean;
    rect?: Rect;
}
/** One entry of {@link Node.getUiChildren}. */
export type UiChild = Node | UiElement | UiItem;
/**
 * Base implementation for a SceneGraph node used by custom Roku components.
 * Handles BrightScript-facing field management, child lists, focus, observers, and rendering plumbing.
 */
export declare class Node extends RoSGNode implements BrsValue {
    readonly nodeSubtype: string;
    /**
     * Per-node-class registry of `hidden` default fields (name → model), shared across all
     * instances of a class. Hidden default fields are metadata that is already excluded from
     * getFields/serialization, so they are NOT materialized as `Field` objects up front — they
     * live only in this spec and `resolveField` builds a real `Field` the first time one is read
     * or written. A ContentNode has 103 hidden defaults but a program typically touches ~4, so
     * this avoids ~100 `Field` allocations per node — critical for large content trees (EPG grids).
     */
    private static readonly hiddenSpecCache;
    /** Reference to this instance's class spec (see hiddenSpecCache). */
    private hiddenFieldSpec?;
    /**
     * Set while a focus transaction stages its `focusedChild` writes: `setValue` applies the value
     * but routes the notification here instead of dispatching it — see `stageFocusedChild`.
     */
    private static focusStagingSink;
    /**
     * The `focusedChild` notifications of the focus transaction dispatching now. A `setFocus` raised from
     * one of them appends its own to this round instead of dispatching them (see `notifyStagedFocus`).
     */
    private static focusRound;
    /** Field registry keyed by lowercase name. */
    protected readonly fields: Map<string, Field>;
    /** Alias definitions pointing to fields on child nodes. */
    protected readonly aliases: Map<string, FieldAlias>;
    /** Component definition metadata used for field and function resolution. */
    protected readonly componentDef?: ComponentDefinition;
    /** Set of function names defined on this component for quick lookup. */
    protected readonly funcNames: Set<string>;
    /** Custom component whose XML `<children>` created this node, if any (see `findNodeById`). */
    componentOwner?: Node;
    /** Nodes this component's XML `<children>` created, in creation order, attached or not (see `findNodeById`). */
    xmlNodes?: Node[];
    /** Ordered list of child nodes retained as BrightScript values. */
    protected readonly children: (Node | BrsInvalid)[];
    /** Guards initial focus hand-off so it only runs once. */
    protected triedInitFocus: boolean;
    /** Tracks whether the most recent field mutation triggered observers. */
    protected notified: boolean;
    /** Whether the most recent `setValue` stored a value equal to the one the field held. */
    protected sameValueWrite: boolean;
    /** Tracks recently synchronized fields to avoid redundant rendezvous calls. */
    protected readonly freshFields: Map<string, FreshFieldState>;
    /**
     * The field {@link applyRemoteValue} is writing. Subclass `setValue` overrides don't all forward
     * `sync`, so the write is held back from other threads here, where every override ends up.
     */
    private remoteField?;
    /** Parent node reference or invalid when detached. */
    protected parent: Node | BrsInvalid;
    /** Thread identifier that owns the node instance. */
    protected owner: number;
    /**
     * Marks this instance as an address-only stand-in for a node owned by another thread: it was
     * rebuilt from a reference carrying no fields, so its field list is *incomplete* and a miss
     * means "not mirrored yet", not "does not exist". Reads of an unknown field therefore have to
     * rendezvous to the owner instead of answering `invalid` locally (see `get`).
     */
    protected remoteProxy: boolean;
    /** Sync domain used for remote field and method requests. */
    protected syncType: SyncType;
    /** Hex-like identifier exposed via introspection APIs. */
    protected address: string;
    /** Flags whether structural or field state changed since last render. */
    changed: boolean;
    /**
     * True when this node or anything below it changed since its subtree last completed a layout
     * pass. Set by `makeDirty()` (the funnel for every field write and child-list mutation) and
     * propagated UP the parent chain, so a pruned layout refresh (`sgRoot.pruneLayout`) can skip
     * settled subtrees. Cleared at the START of a node's layout pass — BrightScript running
     * inside the pass (an item component's init(), a field observer) re-marks it and that mark
     * must survive for the next refresh. Starts true so everything lays out on first pass.
     */
    subtreeStale: boolean;
    /**
     * True when this node or anything below it was WRITTEN since its subtree last completed any
     * layout pass — a full one or a scoped mid-render measurement. Set alongside `subtreeStale` by
     * `markSubtreeStale()`, but cleared independently, because the two answer different questions:
     *
     * - `subtreeStale` — "may a pruned full refresh skip this subtree?" A scoped measurement at
     *   origin [0,0] must LEAVE it set (`markSubtreeStaleDeep`), since it clobbered the subtree's
     *   `rectToScene` with origin-less values that only a full refresh can re-establish.
     * - `measureStale` — "would re-measuring this subtree produce a different size?" Sizes are
     *   translation-invariant, so the scoped measurement fully answers it and CLEARS this flag.
     *
     * Sharing one flag forced a bad trade: keyed on `subtreeStale`, every repeat mid-render query
     * re-rendered the subtree (the deep mark it just set made itself look stale again); keyed on a
     * degenerate rect alone, a repeat query returned a stale cached size after the app changed
     * something. This flag lets a changed subtree re-measure while an unchanged repeat hits the cache.
     */
    measureStale: boolean;
    /** Node bounds in local coordinates. */
    rectLocal: Rect;
    /** Node bounds relative to its parent. */
    rectToParent: Rect;
    /** Node bounds in the scene coordinate space. */
    rectToScene: Rect;
    /** Built-in fields automatically registered for every node. */
    readonly defaultFields: FieldModel[];
    /**
     * Creates a new node instance, registering default and initial fields.
     * @param initializedFields Associative-array style entries coming from XML attributes.
     * @param nodeSubtype Concrete subtype identifier used for serialization and debugging.
     * @param nodeType Optional explicit node type to map in inheritance hierarchy.
     */
    constructor(initializedFields?: AAMember[], nodeSubtype?: string, nodeType?: SGNodeType);
    /**
     * Formats the node and its visible fields similar to Roku's inspector output.
     * @param parent Optional parent BrightScript value to mimic RBI formatting rules.
     * @returns String representation of the node.
     */
    toString(parent?: BrsType): string;
    /**
     * Returns the names of all registered fields sorted alphabetically.
     * @returns Array of BrightScript strings.
     */
    getElements(): BrsString[];
    /**
     * Returns the current values of all registered fields sorted by field name.
     * @returns Array of BrightScript field values.
     */
    getValues(): BrsType[];
    /**
     * Provides direct access to the internal field map. Used by serialization helpers.
     * @returns Map keyed by lowercase field names.
     */
    getNodeFields(): Map<string, Field>;
    /**
     * Converts the current field map into an associative array, omitting hidden fields.
     * @returns BrightScript AA mirroring the node's public field values.
     */
    protected getNodeFieldsAsAA(): RoAssociativeArray;
    /**
     * Converts the node's field type metadata into an associative array.
     * @returns BrightScript AA with field names mapped to type strings.
     */
    protected getNodeFieldTypes(): RoAssociativeArray;
    /**
     * Checks if the node currently defines a field by the provided name.
     * @param fieldName Field name in any casing.
     * @returns True when the field exists.
     */
    hasNodeField(fieldName: string): boolean;
    /**
     * Checks if the node's type defines a built-in field by the provided name, as opposed to one
     * added by a component's interface or addField.
     * @param fieldName Field name in any casing.
     * @returns True when the field exists and is built in.
     */
    hasSystemField(fieldName: string): boolean;
    /**
     * Validates whether the specified field can accept the supplied value.
     * @param fieldName Field to validate against.
     * @param value BrightScript value candidate.
     * @returns True if the value passes validation.
     */
    protected canAcceptValue(fieldName: string, value: BrsType): boolean;
    /**
     * Removes all removable fields from the node, clearing dynamic state.
     */
    protected clearNodeFields(): void;
    /**
     * Returns the raw child collection used by SceneGraph for rendering.
     * @returns Array of child BrightScript values.
     */
    getNodeChildren(): BrsType[];
    /**
     * Returns every node this one holds: its children, plus any it keeps outside them (a grid's item
     * components). What it holds lives as long as it does.
     * @returns Held nodes.
     */
    getHeldNodes(): Node[];
    /**
     * Returns what is rendered under this node, as ECP `query/app-ui` lists it. Matches the children
     * by default; grids add the item components they render, which a device also lists.
     * @returns Children in render order.
     */
    getUiChildren(): UiChild[];
    /** Attributes of its own a device adds to this node's ECP `query/app-ui` element. */
    getUiAttrs(): Record<string, string>;
    /**
     * Whether this node's children should be included in cross-thread serialization.
     *
     * Most nodes serialize their children so a Task thread sees the full subtree. But a
     * built-in composite node (e.g. Video) builds its visible children internally in its
     * constructor and keeps private references to them (`this.trickPlayBar`, the spinner,
     * the header labels, …), updating those references every frame (`showUI`). If such a
     * node's children are serialized, a Task's reconciliation (`updateSGNode`) replaces
     * the render-thread children with fresh deserialized copies while the private field
     * references keep pointing at the originals — so per-frame updates land on nodes that
     * are no longer in the render tree and the overlay silently stops appearing. These
     * nodes override this to opt out; their children never need to cross a thread because a
     * Task never renders them.
     * @returns True when children participate in cross-thread serialization.
     */
    serializesChildren(): boolean;
    /**
     * Looks up a field or method by name, mimicking BrightScript associative-array semantics.
     * @param index Field or method name as a BrightScript string value.
     * @throws Error when an unsupported index type is provided.
     * @returns Field value, method, or invalid when missing.
     */
    get(index: BrsType): BrsType;
    /**
     * Retrieves a field's BrightScript value or `invalid` if the field is unknown.
     * @param fieldName Name of the field to fetch.
     * @returns Stored BrightScript value.
     */
    getValue(fieldName: string): BrsType;
    /**
     * Retrieves a plain JavaScript representation of a field's value, if possible.
     * @param fieldName Name of the field to fetch.
     * @returns Native JS value or undefined.
     */
    getValueJS(fieldName: string): any;
    /**
     * Sets or aliases a field value, performing type validation and notification.
     * @param index Field name to update.
     * @param value New BrightScript value.
     * @param alwaysNotify When provided, controls observer notification behavior for new fields.
     * @param kind Optional explicit field kind used when creating new dynamic fields.
     * @param sync Optional flag indicating whether to synchronize this field change with other threads.
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    /**
     * On a Task thread a proxy such as `m.global` mirrors only some of its owner's fields: one added at
     * runtime, or one that held `invalid` when the Task launched, is missing locally. A write to it
     * must reach the owner as it does on a device, so ask the owner whether the field exists and, if
     * it does, mirror it here so the write takes the ordinary path (and syncs back).
     * @param index Field name being written.
     * @param fieldType Kind of the value being written, used for the local mirror.
     * @returns The local mirror field, or undefined when the owner has no such field either.
     */
    private mirrorOwnerField;
    /**
     * Applies a value another thread set, firing this thread's observers but not sending it back
     * there or on to other threads; the caller fans it out to the threads that still need it.
     * Writes the node makes to its other fields in response still sync as usual.
     * @param index Field name to update.
     * @param value Value the other thread set.
     */
    applyRemoteValue(index: string, value: BrsType): void;
    /**
     * Writes a field value bypassing validation and observer notification.
     * @param fieldName Field name to mutate.
     * @param value Value to assign.
     * @param hidden Optional hidden flag override applied when creating the field.
     */
    setValueSilent(fieldName: string, value: BrsType, hidden?: boolean, kind?: FieldKind): void;
    /**
     * Returns the node's `id` field or the subtype if unset.
     * @returns Node identifier string.
     */
    getId(): string;
    /**
     * Implements BrightScript's `clone` semantics for SceneGraph nodes.
     * @param isDeepCopy When true child nodes are recursively duplicated.
     * @param interpreter Interpreter context for error reporting.
     * @param visitedNodes Graph cache preventing infinite recursion.
     * @returns Cloned node or invalid on error.
     */
    protected cloneNode(isDeepCopy: boolean, interpreter?: Interpreter, visitedNodes?: WeakMap<RoSGNode, RoSGNode>): BrsType;
    /**
     * Transfers associative array contents into a field, copying complex values.
     * @param fieldName Destination field.
     * @param data Source associative array.
     * @returns Result metadata mirroring Roku behavior.
     */
    protected moveObjectIntoField(fieldName: string, data: RoAssociativeArray): {
        code: number;
        msg: string;
    } | {
        code: number;
        msg?: undefined;
    };
    /**
     * Moves the contents of an associative-array field into a return value.
     * @param fieldName Field to clear and return.
     * @returns The moved value or an error string.
     */
    protected moveObjectFromField(fieldName: string): BrsType | string;
    /**
     * Adds a new dynamic field if it does not already exist.
     * @param fieldName Name of the field to create.
     * @param type Roku field type string.
     * @param alwaysNotify Whether observers should always fire for the field.
     * @param sync Whether the field update should be synchronized with other threads.
     * @param silent When true the field is created without notifying observers or rendezvousing
     *        (used to mirror a field already added authoritatively on the owning thread).
     */
    addNodeField(fieldName: string, type: string, alwaysNotify: boolean, sync?: boolean, silent?: boolean): void;
    /**
     * Registers a field alias pointing to one or more child node fields.
     * @param aliasName Local alias name.
     * @param targets Array of target fields with their node IDs and field names.
     * @param sharedField Field instance representing the alias.
     */
    addNodeFieldAlias(aliasName: string, targets: FieldAliasTarget[], sharedField: Field): void;
    /**
     * Appends field definitions from another node or associative array.
     * @param fieldsToAppend Field source.
     */
    protected appendNodeFields(fieldsToAppend: BrsType): void;
    /**
     * Sets one or more fields from an associative array.
     * @param fieldsToSet Data source.
     * @param addFields If true, missing fields are created.
     * @param silent When true the fields are set without notifying observers or rendezvousing
     *        (used to mirror fields already added authoritatively on the owning thread).
     */
    protected setNodeFields(fieldsToSet: RoAssociativeArray, addFields: boolean, silent?: boolean): void;
    /**
     * Applies associative-array or array content to this node or its children.
     * @param interpreter Active interpreter for logging.
     * @param content AA or array describing fields/children.
     * @param createFields Whether to create missing fields.
     */
    protected updateFields(interpreter: Interpreter, content: BrsType, createFields: boolean): void;
    /**
     * Copies an associative array by reference into a field when allowed.
     * @param fieldName Destination field.
     * @param data Source AA.
     * @returns Roku-style status code.
     */
    protected setFieldByRef(fieldName: string, data: RoAssociativeArray): number;
    /**
     * Checks whether `getFieldByRef` is allowed for a field.
     * @param fieldName Field to inspect.
     * @returns True when the field can be returned by reference.
     */
    protected canGetFieldByRef(fieldName: string): boolean;
    /**
     * Returns an associative array field by reference when permitted.
     * @param fieldName Field to fetch.
     * @returns The AA reference or an error string.
     */
    protected getFieldByRef(fieldName: string): RoAssociativeArray | string;
    /**
     * Returns the parent node or invalid when unattached.
     * @returns Parent node reference or BrsInvalid.
     */
    getNodeParent(): BrsInvalid | Node;
    /**
     * Resolves the RSGPalette color set that themes this node.
     *
     * On Roku, palette colors cascade down the scene graph: a node is themed by the nearest
     * `palette` (an RSGPalette node holding a `colors` assocarray) found by walking up from itself
     * through its ancestors — its own `palette` field first, then each parent up to the Scene. This
     * is the resolution documented for the DynamicKeyGrid, but it is a general capability every node
     * shares (Scene, StandardDialog, the dynamic keyboards, …). Returns the matched `colors`
     * assocarray, or `undefined` when no node in the chain sets a palette.
     */
    resolvePaletteColors(): RoAssociativeArray | undefined;
    /**
     * Resolves a single named palette color (as an `0xRRGGBBAA` integer) for this node, returning
     * `fallback` when no ancestor palette is set or it lacks the named color. Palette color values
     * may be stored as integers or as hex-string colors (e.g. "0xRRGGBBAA" / "#RRGGBBAA"); both are
     * accepted so an app-supplied RSGPalette works regardless of how its colors were written.
     */
    resolvePaletteColor(name: string, fallback: number): number;
    /**
     * Assigns a new parent reference.
     * @param parent Node that is adopting this node.
     */
    /**
     * Whether `focused` (the live focus by default) is this node or one of its descendants, walking up from
     * it: cheaper than searching the subtree.
     */
    isFocusWithin(focused?: unknown): boolean;
    setNodeParent(parent: Node): void;
    /**
     * Repairs the `focusedChild` ancestry after this node gains a parent.
     *
     * When focus is set on a node before it is attached to its parent — e.g. a custom component
     * calling `m.top.setFocus(true)` in `init()`, which runs before the node is appended — the
     * focus chain built at that moment only reaches the still-parentless node, so the ancestors
     * above it never get their `focusedChild` pointers set. Now that a parent exists, re-establish
     * the chain from the root down to the focused node so `focusedChild` stays consistent with the
     * live focus, as it is on a real device.
     */
    private restoreFocusChainOnAttach;
    /**
     * Clears the parent reference, marking the node as detached.
     */
    removeParent(): void;
    /**
     * Performs a depth-first search to determine if any descendant currently has focus.
     * @returns True when a focused child exists.
     */
    protected isChildrenFocused(): boolean;
    /**
     * Indicates whether the node can accept focus, based on its `focusable` field.
     * @returns True when focusable.
     */
    isFocusable(): boolean;
    /**
     * Base render entry point that simply delegates to child nodes.
     * @param interpreter Active interpreter.
     * @param origin Parent-space translation.
     * @param angle Accumulated rotation.
     * @param opacity Accumulated opacity.
     * @param draw2D Drawing interface (optional in headless flows).
     */
    renderNode(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Layout entry point: computes bounding rects for this node's subtree without drawing,
     * advancing time-based state, or producing any other side effect. Must be idempotent —
     * calling it twice with the same inputs and an unchanged tree yields identical rects.
     * Default implementation runs `renderNode` with no draw target (today's measurement pass)
     * under a `layout` render-pass context; node types with time-based render state gate that
     * state on `isPaintPass`. See `docs/scenegraph-layout-passes.md`.
     */
    layoutNode(interpreter: Interpreter, origin: number[], angle: number, opacity: number): void;
    /**
     * Paint entry point: the per-frame render. Recomputes layout inline (as `renderNode` always
     * has), advances time-based state (spinner rotation, marquee scroll, cursor blink, seek
     * repeat), and draws through the required `IfDraw2D`.
     */
    paintNode(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D: IfDraw2D): void;
    /**
     * Whether the current traversal may advance time-based state and emit render side effects.
     * True on paint passes and on direct `renderNode` calls with a draw target; false inside
     * `layoutNode` traversals. The `draw2D` check keeps direct `renderNode(..., draw2D)` calls
     * (external node registrations, tests) behaving as paint regardless of context.
     */
    protected isPaintPass(draw2D?: IfDraw2D): boolean;
    /**
     * Whether this traversal is a LAYOUT pass, as opposed to a paint frame whose drawing was suppressed
     * because the subtree is fully transparent. Both look like `draw2D === undefined` from inside a node,
     * so ask this — never a bare `!draw2D` — before doing work that is legitimate ONLY on a layout pass.
     *
     * **NOT the negation of `isPaintPass`**, and the two must not be collapsed: that one is deliberately
     * true for a direct `renderNode(..., draw2D)` regardless of context, and stays true inside a
     * suppressed subtree. The two families of check, and which sites belong to each, are in
     * `.claude/docs/scenegraph-invariants.md`.
     */
    protected isLayoutPass(draw2D?: IfDraw2D): boolean;
    /**
     * Iterates through child nodes, invoking their render methods in order.
     * @param interpreter Active interpreter.
     * @param origin Parent-space translation.
     * @param angle Accumulated rotation.
     * @param opacity Accumulated opacity.
     * @param draw2D Drawing interface.
     */
    renderChildren(interpreter: Interpreter, origin: number[], angle: number, opacity: number, draw2D?: IfDraw2D): void;
    /**
     * Refreshes layout by rendering the whole tree from the root, guarding against re-entrant
     * renders. Mark this refresh as an active render: BrightScript that runs inside it (an item
     * component's init() or a field observer measuring a Label) must not start another full-tree
     * refresh, or the passes recurse until the JS stack overflows — the same guard RoSGScreen
     * applies around frame renders, extended to refreshes initiated by a bounding-rect query.
     * Nested queries return the rects this pass computes. Callers must first check `!sgRoot.rendering`.
     */
    protected refreshLayoutFromRoot(interpreter: Interpreter): void;
    /**
     * Forces a render pass and returns the requested bounding rectangle.
     * @param type Rectangle type: `local`, `toScene`, or any other value for parent space.
     * @param interpreter Interpreter used to render the root path.
     * @returns Bounding rectangle in the requested coordinate space.
     */
    getBoundingRect(type: string, interpreter?: Interpreter): Rect;
    /**
     * Returns the bounding rectangle of an identified sub part (ifSGNodeBoundingRect's
     * subBoundingRect/localSubBoundingRect/sceneSubBoundingRect). Sub parts only exist on grids
     * (`ArrayGrid.getSubBoundingRect`); for any other node the sub part is missing, and per the spec
     * (DEVICE-MEASURED, `subrect-space-probe`) the node's own bounding rect is returned.
     * @param type Coordinate space; the internal `ancestor` is parent space.
     * @param _itemNumber Sub part identifier (e.g. "item3", "item4_11", "focusItem").
     * @param interpreter Interpreter used to refresh layout before measuring.
     * @returns Bounding rectangle in the requested coordinate space.
     */
    getSubBoundingRect(type: SubRectSpace, _itemNumber: string, interpreter?: Interpreter): Rect;
    /** `rect`, in this node's own coordinates, in its parent's. A node without a transform maps it as is. */
    protected localRectToParent(rect: Rect): Rect;
    /**
     * Registers a field observer callback or message port.
     * @param interpreter Active interpreter owning the observer.
     * @param scope Observer lifetime scope.
     * @param fieldName Field to observe.
     * @param funcOrPort Callable name or message port.
     * @param infoFields Optional list of info fields written into the event AA.
     * @returns BrightScript boolean indicating registration success.
     */
    addObserver(interpreter: Interpreter, scope: ObserverScope, fieldName: BrsString, funcOrPort: BrsString | RoMessagePort, infoFields?: BrsType): BrsBoolean;
    /**
     * Removes observers from a field, scoped to the provided node when applicable.
     * @param fieldName Field whose observers should be removed.
     * @param node Optional node used for scoped observer cleanup.
     */
    protected removeObserver(fieldName: string, node?: Node): void;
    /**
     * Sets or removes focus for this node, updating ancestry chains to mirror Roku behavior.
     * @param interpreter Interpreter performing the focus mutation.
     * @param focusOn When true focus is obtained, otherwise removed.
     * @returns Whether the node is focusable.
     */
    setNodeFocus(focusOn: boolean): boolean;
    /**
     * A top-level `setFocus(true)` (DEVICE-MEASURED, focus-probe, focus-probe2, focus-flag-probe): unsets the
     * chain owner's path below the common ancestor, clearing only the links that still point along it (a
     * stale link elsewhere stays, and so does its node's hasFocus()), then writes this node's whole path
     * and becomes the chain owner. The live focus moves up front, so observers already read the new state.
     * @param path This node's path, root first.
     * @param staged Accumulator for the staged writes.
     * @param selfLink Whether to write this node's link to itself; a PanelSet move that already wrote it
     *   (`completePanelFocus`) leaves it, so the node isn't notified a second time.
     */
    private applyFocus;
    /**
     * A `setFocus(true)` raised during a focus notification (DEVICE-MEASURED, same probes). It writes this
     * node's path only below its common ancestor with the last call's target (`lastFocusTarget`): a node
     * re-grabbing the focus it is losing writes just its own link, which leaves the chain where the
     * transaction put it, while a forward to a sibling or to an overlay beside the container writes up to
     * the Scene. Replacing the Scene's link also unsets the chain owner's path and takes it over. The
     * live focus follows only when the chain from the root now leads to this node.
     * @param path This node's path, root first.
     * @param staged Accumulator for the staged writes.
     */
    private applyNestedFocus;
    /**
     * Whether this node sits on the live chain strictly between the chain owner and the focused node, which
     * a forward extended below the owner: the chain owner is a proper ancestor, the focus a proper descendant.
     * @param path This node's path, root first.
     */
    private holdsLiveFocus;
    /**
     * First phase of a PanelSet key move onto a plain panel (DEVICE-MEASURED, panelset-bounce-focus-probe):
     * the firmware writes only the panel's self-link and notifies it, while the rest of the chain still
     * leads to the panel being left. A `setFocus` the panel's observers make runs as a nested call, so a
     * panel that bounces the focus back to the menu (nothing to focus yet) lands it on the intact old chain.
     * @returns False when the move must take the ordinary path: the panel has an `initialFocus` still to
     *   apply, or a focus round is already dispatching (an observer set `goBack`), where this notification
     *   would only be queued and the second phase would run before the panel's observers.
     */
    announcePanelFocus(): boolean;
    /**
     * Second phase of a PanelSet key move, run only when the panel still links to itself after its
     * observers ran: unsets the old chain and links the path down to the panel, which takes the focus. Its
     * self-link is already in place, so its own observers aren't notified a second time.
     */
    completePanelFocus(): void;
    /**
     * A top-level `setFocus(true)` on a node between the chain owner and the focus keeps the chain
     * (DEVICE-MEASURED, nested-forward-focus-probe): every link stays, and the chain is notified again from
     * the focused node up to the root, so a container's observer sees it doesn't hold the focus itself.
     * Focusing the chain owner itself rewrites the chain as usual (container-redirect scenario 2).
     * @param focused The focused node.
     * @param staged Accumulator for the staged writes.
     */
    private static restageChain;
    /** How many leading nodes two paths (root first) share. */
    private static commonLength;
    /**
     * Stages the unset of `previous`'s path below its common ancestor with `path`: each link that still
     * points at the next node of that path (and `previous`'s link to itself) is cleared. Nothing to unset
     * when there is no previous node, or it is the node being focused.
     * @param previous The node whose path is unset.
     * @param path The path being focused, root first, ending at the node taking the focus.
     * @param staged Accumulator for the staged writes.
     */
    private static unsetPathBelow;
    /**
     * Follows `focusedChild` links down from `root` to the node that links to itself.
     * @param root Node to start from.
     * @returns That node, or undefined when the links break off first.
     */
    private static chainLeaf;
    /**
     * Writes this node's `focusedChild` WITHOUT notifying, recording the field in `staged` so the
     * caller can dispatch it once the whole focus transaction is committed.
     *
     * The write goes through the regular (virtual) `setValue`, so subclass overrides still run —
     * `Group` marks itself dirty so focus visuals repaint, `ScrollableText` tracks its focused
     * state. Only the notification is held back, via `focusStagingSink`.
     * @param value The new focusedChild value.
     * @param staged Accumulator the caller later hands to `notifyStagedFocus`.
     */
    private stageFocusedChild;
    /**
     * Dispatches the staged `focusedChild` notifications for a committed focus transaction, in the order
     * they were staged: the subtree losing focus first, then the one gaining it. A `setFocus(false)` stages
     * its chain from the focused node up (DEVICE-MEASURED, focus-populate-buttons-probe B1-B4). A transaction
     * raised from one of them appends its own notifications to this round, each field once per round, and
     * returns before they dispatch (DEVICE-MEASURED, focus-flag-probe A1: the forwarded node's observer runs after
     * the forward's `setFocus` call returned).
     * @param staged Fields staged by `stageFocusedChild`.
     */
    private static notifyStagedFocus;
    /** Resets focus-dispatch state between app runs so nothing leaks across setups. */
    static resetFocusDispatch(): void;
    /**
     * Searches the subtree rooted at the provided node for a matching `id`.
     *
     * Matching a device, findNode searches in two passes. The search scope's own nodes come first,
     * breadth-first (Roku's ifSGNodeDict spec), at any depth; only then the internal (XML
     * `<children>`) nodes of the other custom components inside it, depth-first in child order. A
     * shallow internal node of a sibling component therefore never shadows a deeper node of the
     * scope's own, and a component's internals are searched through before those of the components
     * after it, however deep (probes: alias-component-scope-probe, findnode-nested-order-probe).
     * A device also keeps a dictionary of the nodes a component's XML created (dev-doc
     * performance-guide/sgnode-access.md), so a component still finds one the app detached from its tree.
     * @param node Root to inspect.
     * @param id Identifier to seek (case-insensitive).
     * @param ignoreRoot Whether to ignore the root node in the search.
     * @param visited Set of previously visited nodes to prevent infinite recursion.
     * @returns The matching node or BrsInvalid when not found.
     */
    findNodeById(node: Node, id: string, ignoreRoot?: boolean, visited?: WeakSet<Node>): Node | BrsInvalid;
    /** The node with id `target` that `component`'s XML created, even when it is no longer in the tree. */
    private static findXmlNode;
    /** Depth-first, child-order search of the subtree under `node` for a node whose id matches `target`. */
    private static searchDepthFirst;
    /**
     * Breadth-first scan of `queue` (extended in place) for a node whose id matches `target`.
     * Children another component's XML created go to `deferred` when given, or are scanned too.
     */
    private static scanForId;
    /**
     * Queues a node's children for `findNodeById`, diverting those another component's XML created
     * into `deferred` (when given) instead of `queue`.
     */
    private static enqueueChildren;
    /**
     * Searches the subtree rooted at the provided node for a matching address.
     * @param root Root to inspect.
     * @param address Address to seek.
     * @param searchFields Whether to also search fields for node references.
     * @param visited Set of previously visited nodes to prevent infinite recursion.
     * @returns The matching node or undefined when not found.
     */
    findNodeByAddress(root: Node | undefined, address: string, searchFields?: boolean, visited?: WeakSet<Node>): Node | undefined;
    /**
     * Resolves a bitmap referenced by one of this node's fields.
     * @param fieldName Field that stores a URI.
     * @returns Bitmap texture or undefined.
     */
    getBitmap(fieldName: string): import("brs-engine").RoBitmap | undefined;
    /**
     * Loads a bitmap for the provided URI, applying Scene `subSearch/subReplace` when configured.
     * @param uri Image URI.
     * @returns Loaded texture or undefined when the URI is blank.
     */
    protected loadBitmap(uri: string): import("brs-engine").RoBitmap | undefined;
    /**
     * Applies Scene `subSearch/subReplace` to an image URI, as {@link loadBitmap} loads it.
     * @param uri Image URI.
     * @returns The URI to load.
     */
    protected resolveBitmapUri(uri: string): string;
    /**
     * Calculates the max width/height of bitmaps referenced by the supplied field names.
     * @param fields List of field names that store URIs.
     * @returns Tuple `[width, height]` of the largest bitmap.
     */
    getIconSize(fields: string[]): number[];
    /**
     * Copies a field value from this node onto a child field.
     * @param node Child node receiving the value.
     * @param fieldName Destination field.
     * @param thisField Optional source field override.
     * @returns The copied value.
     */
    protected copyField(node: Node, fieldName: string, thisField?: string): BrsType;
    /**
     * Shares a field reference from another node, creating a live link.
     * @param node Node that owns the source field.
     * @param fieldName Source field on the provided node.
     * @param thisField Optional destination field name.
     * @returns Linked field metadata or undefined.
     */
    protected linkField(node: Node, fieldName: string, thisField?: string): Field | undefined;
    /**
     * Attempts to remove a non-system field from this node.
     * @param fieldName Field name to remove.
     * @returns True when the field or alias was removed.
     */
    protected removeFieldEntry(fieldName: string): boolean;
    /**
     * Creates child nodes from an array description.
     * @param interpreter Interpreter for logging.
     * @param node Parent node receiving new children.
     * @param childrenArray Array describing children.
     * @param createFields Whether fields should be created when missing.
     * @param subtype Default subtype fallback.
     */
    private updateChildrenFromArray;
    /**
     * Populates a node from an associative array, recursively converting nested children arrays.
     * @param interpreter Interpreter for diagnostics.
     * @param node Node to mutate.
     * @param aa Associative array containing field data.
     * @param createFields Whether new fields may be created.
     * @param subtype Default subtype for nested children.
     */
    private populateNodeFromAA;
    /**
     * Checks whether a nested AA value (from an update()/populateNodeFromAA call) carrying a
     * `subtype` key should be treated as a node-creation directive for `fieldName` on `node`,
     * matching Roku's behavior: this applies to any field, but only when the target field either
     * doesn't exist yet (and will be freshly created) or already has FieldKind.Node - a field
     * declared with another type (e.g. assocarray) is left storing the AA as a literal value.
     * @param node Node the field belongs to.
     * @param fieldName Lowercased field name being set.
     * @param value Candidate AA value for the field.
     * @param createFields Whether new fields may be created by this update() call.
     * @returns True when `value` should be converted into a real node instead of stored as-is.
     */
    private isNodeCreationDirective;
    /**
     * Message callback invoked by RoMessagePort observers. Overridden by Task nodes.
     * @param _interpreter Interpreter handling the callback.
     * @param _wait Requested wait time in milliseconds.
     * @returns Array of generated events (empty by default).
     */
    protected getNewEvents(_interpreter: Interpreter, _wait: number): BrsEvent[];
    /**
     * Removes a child node by reference, updating focus bookkeeping.
     * @param child Child to remove.
     * @returns True when removal occurred.
     */
    protected removeChildByReference(child: BrsType): boolean;
    /**
     * Detaches a child from its current parent before attaching it elsewhere.
     * Roku nodes have exactly one parent: appendChild/insertChild/replaceChild reparent implicitly.
     * @param child Child about to be attached to this node.
     */
    protected detachFromCurrentParent(child: Node): void;
    /**
     * Removes a contiguous range of children starting at the provided index.
     * @param index Start index.
     * @param count Number of children to remove.
     * @returns True when at least one child was removed.
     */
    removeChildrenAtIndex(index: number, count: number): boolean;
    /**
     * Appends a child node to this node's children collection. Appending a node that is
     * already a child MOVES it to the end (matching a real device): apps reorder a list by
     * re-appending an existing child — e.g. "move this menu entry after the one just added".
     * @param child Child to append.
     * @returns True when the child was appended.
     */
    appendChildToParent(child: BrsType): boolean;
    /**
     * Replaces the child at the provided index with a new node.
     * @param newChild Node to insert.
     * @param index index indicating the desired position.
     * @returns True when replacement succeeded.
     */
    replaceChildAtIndex(newChild: Node, index: number): boolean;
    /**
     * Inserts a child node at the specified index, shifting subsequent entries.
     * @param child Node to insert.
     * @param index Target index.
     * @returns True when insertion occurred.
     */
    insertChildAtIndex(child: BrsType, index: number): boolean;
    /**
     * Writes a change record into the `change` field for observer delivery.
     * @param operation Operation identifier (add/remove/etc.).
     * @param index1 Primary index.
     * @param index2 Optional secondary index.
     * @returns void
     */
    protected recordChildChange(operation: ChangeOperation, index1: number, index2?: number): void;
    /**
     * Starting with a leaf node, traverses upward through the parents until it reaches
     * a node without a parent (root node).
     * @param start Leaf node used to build the path.
     * @param reverse When true (default) returns the path root-first.
     * @returns Parent chain starting with the root-most ancestor.
     */
    protected createPath(start?: Node, reverse?: boolean): Node[];
    /**
     * Finds the root ancestor either from the provided node or from this node.
     * @param start Optional starting node.
     * @returns Root-most ancestor.
     */
    protected findRootNode(start?: Node): Node;
    /**
     * Invokes a public BrightScript function defined on this component's script.
     * @param interpreter Calling interpreter.
     * @param functionName Name of the function to call.
     * @param mOverride `m` to run the function with instead of `this.m`, or `undefined` to use
     *   `this.m` (see `.claude/docs/threading-and-rendezvous.md`).
     * @param functionArgs Arguments provided by BrightScript.
     * @returns Function return value or invalid when not callable.
     */
    protected callFunction(interpreter: Interpreter, functionName: BrsString, mOverride: RoAssociativeArray | undefined, ...functionArgs: BrsType[]): BrsType;
    /**
     * Records built-in subtype hierarchy information for use with `isSubtype` checks.
     *
     * Every built-in class calls this with its OWN canonical type as `nodeName` (e.g. RowList's
     * constructor always does `setExtendsType(SGNodeType.RowList, SGNodeType.ArrayGrid)`) - never
     * the `name` threaded through `super([], name)`, which may be a subclass's own default, or a
     * custom XML component's name when this class is constructed as that component's built-in
     * base. Two reasons:
     *
     * 1. `name` is the SAME string at every level of a single construction's constructor chain
     *    (base first, since each `super()` call runs before the rest of its own constructor body).
     *    A RowList's chain would call Group's `setExtendsType(name, Node)`, then ArrayGrid's
     *    `setExtendsType(name, Group)`, then RowList's own `setExtendsType(name, ArrayGrid)`, all
     *    under the SAME key - collapsing every built-in node straight to "Node" (only the first
     *    write survived) or, if made to overwrite instead, straight to its immediate built-in
     *    parent but skipping "ArrayGrid" as a queryable link entirely, since "arraygrid" itself was
     *    never a key unless something separately constructed a bare ArrayGrid. Keying by each
     *    class's own canonical type instead means every level writes its OWN entry
     *    (RowList->ArrayGrid, ArrayGrid->Group, Group->Node), so the chain is always walkable.
     * 2. A custom XML component's `extends` relationship is registered separately, by
     *    `updateTypeDefHierarchy()`, BEFORE the underlying built-in class is constructed (see
     *    `initializeNode`). If this method used the threaded `name` here too, the built-in
     *    constructor chain running afterward would silently overwrite that correct
     *    "myComponent -> RowList" entry with "myComponent -> ArrayGrid" (RowList's own, unrelated
     *    fact) - breaking `isSubtype("RowList")` for any component whose `extends` is a
     *    multi-level built-in type.
     * @param nodeName The class's own canonical node type (its `SGNodeType`), not `name`/`nodeSubtype`.
     * @param parentType Parent type it extends.
     */
    protected setExtendsType(nodeName: string, parentType: SGNodeType): void;
    /**
     * Registers built-in fields declared by the component definition.
     * @param fields Field definitions including defaults.
     */
    protected registerDefaultFields(fields: FieldModel[]): void;
    /**
     * Resolves a field by (lowercase) name, lazily materializing a `hidden` default field from the
     * class spec on first access. Use this instead of `this.fields.get(...)` wherever a field is
     * looked up by name, so hidden default fields behave as if they were always present.
     * @param mapKey Lowercase field name.
     * @returns The field, or undefined when no such field/default exists.
     */
    resolveField(mapKey: string): Field | undefined;
    /**
     * Registers preset fields provided during instantiation.
     * TODO: filter out any non-allowed members. For example, if we instantiate a Node like this:
     *      <Node thisisnotanodefield="fakevalue" />
     * then Roku logs an error, because Node does not have a property called "thisisnotanodefield".
     * @param fields Associative-array style entries from XML.
     */
    protected registerInitializedFields(fields: AAMember[]): void;
    /**
     * Compares nodes by subtype and address for equality checks.
     * @param other Node to compare with.
     * @returns True when nodes are equivalent.
     */
    protected compareNodes(other: Node): boolean;
    /**
     * Called when the children of a ContentNode held by one of this node's fields are added, removed or
     * replaced in place. Lists and grids override it to republish their focus.
     * @param _field The field holding the ContentNode.
     */
    contentChildrenChanged(_field: Field): void;
    /**
     * Marks this node as dirty and notifies the SceneGraph root.
     */
    protected makeDirty(): void;
    /**
     * Marks this node and every ancestor stale for the pruned layout refresh. Walks the FULL
     * parent chain (O(depth), trivial next to the cost of the setValue that got us here) rather
     * than early-exiting at the first stale ancestor: a node whose own pass never runs (a
     * hard-skipped invisible leaf, an off-screen grid item) keeps its stale mark while its
     * ancestors' marks are cleared by their passes, so "this node is stale" does not imply the
     * chain above it still is — an early exit would strand the write in a skipped subtree.
     */
    markSubtreeStale(): void;
    /**
     * Marks this node, every descendant, AND the ancestor chain stale. Required after a scoped
     * measurement rendered this subtree at origin [0,0] (`measureUnsizedChildren`,
     * `getBoundingRect`'s mid-render fallback): that pass overwrites every descendant's
     * `rectToScene` with origin-less values, relying on "the true origin is recomputed when the
     * next pass reaches the node" — which a pruned refresh would skip. The deep mark forces the
     * next refresh to re-descend and re-establish in-tree rects; the up-mark makes sure the
     * refresh actually reaches this subtree.
     */
    markSubtreeStaleDeep(): void;
    /**
     * Clears `measureStale` on this node and every descendant after a scoped measurement pass
     * computed their sizes. Only the sizes are guaranteed current — `subtreeStale` deliberately
     * stays set, because the pass ran at origin [0,0] and left the subtree's scene-space origins
     * wrong for anything but a full refresh. Ancestors are NOT cleared: they were not measured, so
     * a later query on one must still re-measure to pick this subtree's new size up.
     */
    private clearSubtreeMeasureStale;
    /**
     * Marks this instance as an address-only stand-in for a node owned by another thread, so reads
     * of fields it has not mirrored yet rendezvous to the owner instead of answering `invalid`.
     * @param isProxy Whether the node was rebuilt from a bare reference.
     */
    setRemoteProxy(isProxy: boolean): void;
    /**
     * Whether this instance is an address-only stand-in for a node owned by another thread.
     * @returns True when the node was rebuilt from a bare reference.
     */
    isRemoteProxy(): boolean;
    /**
     * Sets the owning thread identifier for this node.
     * @param threadId Thread identifier.
     */
    setOwner(threadId: number): void;
    /**
     * Gets the owning thread identifier for this node.
     * @returns Thread identifier.
     */
    getOwner(): number;
    /**
     * Whether a detached port observer still stands for a live port on this node's thread (only a
     * running Task holds one; see `Task.launchedPorts`).
     * @param _port The detached port registered as an observer.
     */
    holdsLaunchedPort(_port: RoMessagePort): boolean;
    /** Sets the unique address for this node.
     * @param address Node address.
     */
    setAddress(address: string): void;
    /**
     * Gets the unique address for this node.
     * @returns Node address.
     */
    getAddress(): string;
    /**
     * Marks a field as fresh, allowing it to be synchronized without delay.
     * @param fieldName Field to mark as fresh.
     */
    markFieldFresh(fieldName: string): void;
    /**
     * Checks if the node should perform a rendezvous through the task thread.
     * @returns True if the node is owned by another thread and we are in a task thread.
     */
    shouldRendezvous(): boolean;
    /**
     * Whether a write that left a field's value as it was must still reach other threads, though it
     * repaints nothing. A device sends every write from a thread that doesn't own the node to the
     * owner (whose copy may differ from this thread's mirror), and delivers every write of an
     * `alwaysNotify` field to the threads observing it.
     * @param field Field that was written.
     * @returns True if the write must be synced.
     */
    protected syncsSameValue(field: Field): boolean;
    /**
     * Helper to perform a rendezvous field set via the current task.
     * @param fieldName Name of the field being set.
     * @param field Field object for the field being set.
     */
    protected rendezvousSet(fieldName: string, field: Field): undefined;
    /**
     * Fans a field value out (from the render thread) to every Task thread observing it via a port.
     * Used both for the render thread's own field sets and to propagate a set the render applied on
     * behalf of a Task to the *other* observing tasks (cross-task propagation).
     * @param fieldName Field whose current value should be delivered.
     * @param excludeThreadIds Task thread ids to skip — the originating task, plus any thread the
     *   caller has already delivered to by another route (which would otherwise double-fire).
     */
    fanOutFieldToObservingTasks(fieldName: string, ...excludeThreadIds: number[]): void;
    /**
     * Builds the payload for a rendezvous method call, serializing arguments for cross-thread
     * transfer and optionally re-owning any Node argument to render.
     * @param interpreter Current BrightScript interpreter.
     * @param task Task instance whose channel the call travels over (used to flag port-observed
     *   fields on any Node argument via `fromSGNode`'s host parameter).
     * @param callArgs Arguments to pass to the remote method.
     * @param reownToRender Whether a Node argument should be re-owned to render (see
     *   `.claude/docs/threading-and-rendezvous.md` for when this is/isn't correct).
     * @returns The serialized call payload.
     */
    private buildMethodCallPayload;
    /**
     * Helper to perform a rendezvous method call via the current task.
     * @param interpreter Current BrightScript interpreter.
     * @param method Name of the method to call.
     * @param args Arguments to pass to the remote method.
     * @param reownToRender Whether a Node argument should be re-owned to render (see
     *   `buildMethodCallPayload`). Defaults to `true`.
     * @returns Result of the remote method call, or undefined if not available.
     */
    protected rendezvousCall(interpreter: Interpreter, method: string, callArgs?: BrsType[], reownToRender?: boolean): BrsType | undefined;
    /**
     * Thread this node's callable interface functions actually run on, when that differs from
     * ordinary field-owner routing (`shouldRendezvous`'s `owner` check). `Task` overrides this
     * with its own `threadId`; this base case routes to whichever thread owns the node, if that
     * thread has an active, registered Task to dispatch through — see
     * `.claude/docs/threading-and-rendezvous.md` for why this isn't gated on the caller the way
     * `shouldRendezvous()` is.
     * @returns The thread id, or undefined when not applicable (routes through the owner-based path).
     */
    protected callFuncThread(): number | undefined;
    /**
     * Consumes (and clears) a one-shot override for the `m` the *next* `callFunction` dispatch on
     * this node should run with, if one is currently pending. Only `Task` overrides this — see
     * `.claude/docs/threading-and-rendezvous.md`.
     * @returns The `m` to use instead of `this.m` for the next dispatch, or undefined.
     */
    protected consumeCallFuncMOverride(): RoAssociativeArray | undefined;
    /**
     * `callFunc`-specific rendezvous entry point — see `.claude/docs/threading-and-rendezvous.md`.
     * @param interpreter Current BrightScript interpreter.
     * @param functionName Name of the function being called.
     * @param callArgs Arguments to pass to the remote function.
     * @returns Result of the remote call, or undefined when it should run locally.
     */
    protected rendezvousCallFunc(interpreter: Interpreter, functionName: BrsString, callArgs: BrsType[]): BrsType | undefined;
    /**
     * Consumes a fresh field allowance when applicable.
     * @param fieldName Field to consume.
     * @returns True when the field is still fresh.
     */
    protected consumeFreshField(fieldName: string): boolean;
    /**
     * Builds an associative array describing the node's threading context.
     * @returns Associative array describing thread state.
     */
    protected getThreadInfo(): RoAssociativeArray;
}
//# sourceMappingURL=Node.d.ts.map