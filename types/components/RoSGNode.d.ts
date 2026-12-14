import { AAMember, BrsBoolean, BrsInvalid, BrsString, BrsType, BrsValue, ISGNode, RoArray, RoAssociativeArray, RoHttpAgent, RoMessagePort, ValueKind, BrsComponent, Callable, Interpreter, Rect } from "brs-engine";
import { FieldKind, ObserverScope } from "../SGTypes";
import type { SGNodeType } from "../nodes";
/**
 * Coordinate space of a sub-rect query: the three ifSGNodeBoundingRect spaces, plus the internal
 * `ancestor` (the sub part in the node's parent space, which `ancestorSubBoundingRect` walks up from).
 */
export type SubRectSpace = "local" | "toParent" | "toScene" | "ancestor";
export declare abstract class RoSGNode extends BrsComponent implements BrsValue, ISGNode {
    readonly nodeSubtype: string;
    readonly kind = ValueKind.Object;
    readonly nodeType: SGNodeType;
    private lazyHttpAgent?;
    m: RoAssociativeArray;
    location: string;
    constructor(_: AAMember[], nodeSubtype?: string);
    /**
     * Builds and registers the node's method surface. Invoked lazily by BrsComponent on the first
     * `getMethod`/`hasInterface`/`GetInterface` — a data-only node (e.g. a ContentNode holding EPG
     * metadata) that never has a method called on it never allocates any of these ~70 Callables.
     * Each method is a prototype getter, so reading it here builds a single Callable that is then
     * cached in the component's method map. Subclasses override to add/override methods (calling
     * `super.buildMethods()` first).
     */
    protected buildMethods(): void;
    /** roHttpAgent, created on first access (rendering reads customHeaders; methods register it lazily). */
    protected get httpAgent(): RoHttpAgent;
    protected set httpAgent(agent: RoHttpAgent);
    private registerHttpAgent;
    equalTo(_: BrsType): BrsBoolean;
    /**
     * Prints the device's warning block for a write to a field the node doesn't have, located at
     * the last recorded call site (`this.location`, formatted as `file(line)`).
     * @param fieldName Name of the field the app tried to set.
     */
    protected warnNonexistentField(fieldName: string): void;
    abstract toString(parent?: BrsType): string;
    abstract get(index: BrsType): BrsType;
    set(index: BrsType, value: BrsType, _isCaseSensitive?: boolean): BrsInvalid;
    abstract getElements(): BrsString[];
    abstract getValue(fieldName: string): BrsType;
    abstract getValues(): BrsType[];
    abstract setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    abstract setValueSilent(fieldName: string, value: BrsType, alwaysNotify?: boolean): void;
    abstract addNodeField(fieldName: string, type: string, alwaysNotify: boolean, sync: boolean, silent?: boolean): void;
    abstract getAddress(): string;
    abstract setAddress(address: string): void;
    abstract getOwner(): number;
    abstract setOwner(owner: number): void;
    abstract getNodeChildren(): BrsType[];
    abstract getNodeParent(): RoSGNode | BrsInvalid;
    abstract findNodeById(node: RoSGNode, id: string): RoSGNode | BrsInvalid;
    abstract appendChildToParent(child: BrsType): boolean;
    abstract addObserver(interpreter: Interpreter, scope: ObserverScope, fieldName: BrsString, funcOrPort: BrsString | RoMessagePort, infoFields?: RoArray | BrsInvalid): BrsBoolean;
    protected abstract removeObserver(fieldName: string, node?: RoSGNode): void;
    protected abstract cloneNode(isDeepCopy: boolean, interpreter?: Interpreter): BrsType;
    protected abstract callFunction(interpreter: Interpreter, funcName: BrsString, mOverride: RoAssociativeArray | undefined, ...funcArgs: BrsType[]): BrsType;
    protected abstract setNodeFocus(focusOn: boolean): boolean;
    /** Called on the scene pass after this node gained or lost the live focus, however it moved. */
    liveFocusChanged(): void;
    protected abstract moveObjectIntoField(fieldName: string, data: RoAssociativeArray): {
        code: number;
        msg?: string;
    };
    protected abstract moveObjectFromField(fieldName: string): BrsType | string;
    protected abstract setFieldByRef(fieldName: string, data: RoAssociativeArray): number;
    protected abstract canGetFieldByRef(fieldName: string): boolean;
    protected abstract getFieldByRef(fieldName: string): RoAssociativeArray | string;
    protected abstract updateFields(interpreter: Interpreter, content: BrsType, createFields: boolean): void;
    protected abstract appendNodeFields(fieldsToAppend: BrsType): void;
    protected abstract setNodeFields(fieldsToAppend: BrsType, addFields?: boolean, silent?: boolean): void;
    protected abstract removeFieldEntry(fieldName: string): boolean;
    protected abstract getNodeFieldsAsAA(): RoAssociativeArray;
    protected abstract getNodeFieldTypes(): RoAssociativeArray;
    abstract hasNodeField(fieldName: string): boolean;
    protected abstract canAcceptValue(fieldName: string, value: BrsType): boolean;
    protected abstract clearNodeFields(): void;
    protected abstract removeChildByReference(child: BrsType): boolean;
    protected abstract removeChildrenAtIndex(index: number, count: number): boolean;
    protected abstract replaceChildAtIndex(newChild: RoSGNode, index: number): boolean;
    protected abstract insertChildAtIndex(child: BrsType, index: number): boolean;
    protected abstract isChildrenFocused(): boolean;
    protected abstract createPath(start?: RoSGNode, reverse?: boolean): RoSGNode[];
    protected abstract findRootNode(start?: RoSGNode): RoSGNode;
    protected abstract getBoundingRect(type: string, interpreter?: Interpreter): Rect;
    protected abstract getSubBoundingRect(type: SubRectSpace, itemNumber: string, interpreter?: Interpreter): Rect;
    protected abstract localRectToParent(rect: Rect): Rect;
    protected abstract compareNodes(other: RoSGNode): boolean;
    protected abstract getThreadInfo(): RoAssociativeArray;
    abstract shouldRendezvous(): boolean;
    protected abstract rendezvousCall(interpreter: Interpreter, method: string, args?: BrsType[], reownToRender?: boolean): BrsType | undefined;
    protected abstract callFuncThread(): number | undefined;
    protected abstract rendezvousCallFunc(interpreter: Interpreter, functionName: BrsString, args: BrsType[]): BrsType | undefined;
    protected abstract consumeCallFuncMOverride(): RoAssociativeArray | undefined;
    /**
     * Calls the function specified on this node.
     */
    protected get callFunc(): Callable;
    /** Removes all fields from the node */
    protected get clear(): Callable;
    /** Removes a given item from the node */
    protected get delete(): Callable;
    /** Given a key and value, adds an item to the node if it doesn't exist
     * Or replaces the value of a key that already exists in the node
     */
    protected get addReplace(): Callable;
    /** Returns the number of items in the node */
    protected get count(): Callable;
    /** Returns a boolean indicating whether or not a given key exists in the node */
    protected get doesExist(): Callable;
    /** Appends a new node to another. If two keys are the same, the value of the original AA is replaced with the new one. */
    protected get append(): Callable;
    /** Returns an array of keys from the node in lexicographical order */
    protected get keys(): Callable;
    /** Returns an array of key/value pairs in lexicographical order of key. */
    protected get items(): Callable;
    /** Given a key, returns the value associated with that key. This method is case insensitive. */
    protected get lookup(): Callable;
    /** Given a key, returns the value associated with that key. This method is case insensitive. */
    protected get lookupCI(): Callable;
    /** Adds a new field to the node, if the field already exists it doesn't change the current value. */
    protected get addField(): Callable;
    /** Adds one or more fields defined as an associative array of key values. */
    protected get addFields(): Callable;
    /** Returns an object containing thread information for debugging purposes. */
    protected get threadInfo(): Callable;
    /** Makes subsequent operations on the node fields to queue on the node itself rather than on the Scene node render thread. */
    protected get queueFields(): Callable;
    /** Moves an object into an roSGNode field, which must be an associative array. */
    protected get moveIntoField(): Callable;
    /** Moves an object out of an roSGNode field (an associative array). */
    protected get moveFromField(): Callable;
    /** Assigns an associative array to the field of a roSGNode via reference. */
    protected get setRef(): Callable;
    /** Indicates whether the GetRef() function will succeed in the current context. */
    protected get canGetRef(): Callable;
    /** Returns a reference to the value of an roSGNode field, which must be an associative array and be set by SetRef() */
    protected get getRef(): Callable;
    /** Returns the value of the field passed as argument, if the field doesn't exist it returns invalid. */
    protected get getField(): Callable;
    /** Returns the names and values of all the fields in the node. */
    protected get getFields(): Callable;
    /** Returns the type of a specific field of the subject node. */
    protected get getFieldType(): Callable;
    /** Returns the names and types of all the fields in the node. */
    protected get getFieldTypes(): Callable;
    /** Returns true if the field exists */
    protected get hasField(): Callable;
    /** Registers a callback to be executed when the value of the field changes */
    protected get observeField(): Callable;
    /** Removes all observers of a given field, regardless of whether or not the host node is the subscriber. */
    protected get unobserveField(): Callable;
    /** Sets up a connection between the observed node's field and the current component from which this call is made. */
    protected get observeFieldScoped(): Callable;
    /** Sets up a connection between the observed node's field and the current component from which this call is made. */
    protected get observeFieldScopedEx(): Callable;
    /** Removes the connection between the observing component and the observed node's field. */
    protected get unobserveFieldScoped(): Callable;
    /** Removes the given field from the node */
    protected get removeField(): Callable;
    /** Removes one or more fields from the node */
    protected get removeFields(): Callable;
    /** Updates the value of an existing field only if the field exists and types match. */
    protected get setField(): Callable;
    /** Updates the value of multiple existing field only if the field exists and types match. */
    protected get setFields(): Callable;
    protected get update(): Callable;
    /** Signals start and/or stop points for measuring app launch and Electronic Program Grid (EPG) launch times. */
    protected get signalBeacon(): Callable;
    /**
     * Returns the current number of children in the subject node list of children.
     * This is always a non-negative number.
     */
    protected get getChildCount(): Callable;
    protected get appendChild(): Callable;
    protected get getChildren(): Callable;
    protected get removeChild(): Callable;
    protected get getParent(): Callable;
    protected get createChild(): Callable;
    /**
     * If the subject node has a child node in the index position, replace that child
     * node with the newChild node in the subject node list of children, otherwise do nothing.
     */
    protected get replaceChild(): Callable;
    /**
     * Removes the child nodes specified by child_nodes from the subject node. Returns
     * true if the child nodes were successfully removed.
     */
    protected get removeChildren(): Callable;
    /**
     * Removes the number of child nodes specified by num_children from the subject node
     * starting at the position specified by index.
     */
    protected get removeChildrenIndex(): Callable;
    /**
     * If the subject node has a child node at the index position, return it, otherwise
     * return invalid.
     */
    protected get getChild(): Callable;
    /**
     * Appends the nodes specified by child_nodes to the subject node.
     */
    protected get appendChildren(): Callable;
    /** Creates the number of children specified by num_children for the subject node,
     *  of the type or extended type specified by subtype.
     */
    protected get createChildren(): Callable;
    /** Replaces the child nodes in the subject node, starting at the position specified
     *  by index, with new child nodes specified by child_nodes.
     */
    protected get replaceChildren(): Callable;
    /**
     * Inserts the child nodes specified by child_nodes to the subject node starting
     * at the position specified by index.
     */
    protected get insertChildren(): Callable;
    /**
     * Inserts a previously-created child node at the position index in the subject
     * node list of children, so that this is the position that the new child node
     * is traversed during render.
     */
    protected get insertChild(): Callable;
    /**
     * If the subject node has a child node in the index position, remove that child
     * node from the subject node list of children.
     */
    protected get removeChildIndex(): Callable;
    /**
     * Moves the subject node to another node.
     * If adjustTransform is true, the subject node transformation factor fields (translation/rotation/scale)
     * are adjusted so that the node has the same transformation factors relative to the screen as it previously did.
     * If adjustTransform is false, the subject node is simply parented to the new node without adjusting its
     * transformation factor fields, in which case, the re-parenting operation could cause the node to jump to a
     * new position on the screen.
     */
    protected get reparent(): Callable;
    protected get boundingRect(): Callable;
    protected get localBoundingRect(): Callable;
    protected get sceneBoundingRect(): Callable;
    protected get subBoundingRect(): Callable;
    protected get localSubBoundingRect(): Callable;
    protected get sceneSubBoundingRect(): Callable;
    protected get ancestorBoundingRect(): Callable;
    protected get ancestorSubBoundingRect(): Callable;
    /**
     * `rect`, in this node's parent space, in `ancestor`'s own coordinates: through the translation,
     * scale and rotation of every node in between. Undefined when `ancestor` is not an ancestor.
     * DEVICE-MEASURED (OS 16.0, `test/simulator/probes/grid-rect-probe`, case `a_chain`).
     */
    private rectInAncestor;
    protected get hasFocus(): Callable;
    /**
     * If on is set to true, sets the current remote control focus to the subject node,
     * also automatically removing it from the node on which it was previously set.
     * If on is set to false, removes focus from the subject node if it had it.
     *
     * It also runs through all of the ancestors of the node that was focused prior to this call,
     * and the newly focused node, and sets the `focusedChild` field of each to reflect the new state.
     */
    protected get setFocus(): Callable;
    /**
     * Returns true if the subject node or any of its descendants in the SceneGraph node tree
     * has remote control focus
     */
    protected get isInFocusChain(): Callable;
    /**
     * Whether anything above this node (or the node itself) roots a findNode search space.
     *
     * `ifSGNodeDict` scopes findNode to the descendants of the subject's *nearest component
     * ancestor*, so a node with none — a plain node built with CreateObject and never attached —
     * has no tree of its own to search, however many children it has. Device-confirmed: a detached
     * `Node` holding ten `ContentNode` children returns `invalid` for its own child's id.
     *
     * The Scene counts as a component root, which is what keeps the global node searchable: its
     * parent is the Scene, so the Scene's subtree is its search space.
     * @returns True when a component ancestor exists.
     */
    private hasComponentAncestor;
    /**
     * Resolves a findNode miss against the component scope the subject node belongs to.
     *
     * A device does not rely on the parent chain alone: a node created inside a component's script
     * and never attached still reaches that component's tree (device-confirmed — a detached plain
     * `Group` built in a Scene's script finds the Scene's children). The owning scope is
     * approximated by the component whose script is currently executing, which the environment
     * already tracks as `hostNode`; a node is nearly always created and used within one component,
     * and no per-node creation link has to be stored to get there.
     *
     * Only applies to a detached node that is not itself a custom component root — such a node is
     * its own scope on a device and must never borrow the caller's.
     * @param interpreter Calling interpreter, carrying the executing component in its environment.
     * @param id Node id being searched for.
     * @returns The matching node, or invalid when the subject has no separate component scope.
     */
    private findInComponentScope;
    /**
     * Returns the node that is a descendant of the nearest component ancestor of the subject node whose id field matches the given name,
     * otherwise return invalid.
     * The search is breadth-first, with other components' internal children searched last (see `Node.findNodeById`).
     */
    protected get findNode(): Callable;
    /**
     * Checks whether the subtype of the subject node is a descendant of the subtype nodeType
     * in the SceneGraph node class hierarchy.
     */
    protected get isSubtype(): Callable;
    /**
     * Checks whether the subtype of the subject node is a descendant of the subtype nodeType
     * in the SceneGraph node class hierarchy.
     */
    protected get parentSubtype(): Callable;
    /**
     * Returns a Boolean value indicating whether the roSGNode parameter
     * refers to the same node object as this node
     */
    protected get isSameNode(): Callable;
    protected get subtype(): Callable;
    protected get getSubtype(): Callable;
    protected get clone(): Callable;
    protected get getScene(): Callable;
    protected get getHttpAgent(): Callable;
    /** Sets an roHttpAgent object for the node. */
    protected get setHttpAgent(): Callable;
}
//# sourceMappingURL=RoSGNode.d.ts.map