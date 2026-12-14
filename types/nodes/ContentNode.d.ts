import { Callable, RoAssociativeArray, BrsType, BrsString } from "brs-engine";
import { ChangeOperation, Node } from "./Node";
import { Field } from "./Field";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class ContentNode extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /**
     * This creates an easy way to track whether a field is a metadata field or not.
     * The reason to keep track is because metadata fields should print out in all caps.
     */
    private readonly parentFields;
    /**
     * True while this node is notifying its parentFields, to break re-entrant cascades.
     *
     * A field-change observer commonly writes back into the same ContentNode (e.g. a grid
     * item's `itemContent` onChange handler doing `m.top.itemContent.title = ...`). That write
     * re-enters `setValue`, which would propagate to the same parentFields again, re-running the
     * observer, and so on. Since `Field.notifyObservers` dispatches synchronously (depth-first,
     * to preserve observer ordering and legitimate sequential re-notifications — see #943), this
     * self-cascade grows the call stack until it overflows (#904, and the JellyRock homescreen
     * "HomeItem.itemContent": Maximum call stack size exceeded). Guarding re-entry on the same
     * node breaks the cascade flat while leaving cross-node parentField propagation intact.
     */
    private propagating;
    private addingFields;
    constructor(name?: string);
    /** @override — registers the base node methods, then overrides the AA-style introspection ones. */
    protected buildMethods(): void;
    private getVisibleFields;
    /**
     * @override Applies the device's ContentNode typing rules before the ordinary write:
     * - adding (`addFields`) over a metadata field nobody has touched yet gives
     *   it the value's type (`categories` added as an array of AAs keeps the AAs);
     * - adding over any other existing field of a different type silently keeps the old value;
     * - setting a metadata string or string-array field converts silently: an object becomes `""`,
     *   a string becomes `[string]`, and non-string array items become `""`.
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    /** @override Marks the writes as additions so {@link setValue} applies the `addFields` rules. */
    protected setNodeFields(fieldsToSet: RoAssociativeArray, addFields: boolean, silent?: boolean): void;
    private static coerceMetadataValue;
    /** @override */
    appendChildToParent(child: BrsType): boolean;
    /**
     * Notifies the observers of every field that holds this ContentNode, so parent nodes react
     * to changes within their content. Guarded against re-entry on the same node: an observer
     * that mutates this same ContentNode would otherwise re-trigger propagation synchronously
     * and overflow the call stack (see {@link propagating}).
     *
     * Notification also crosses thread boundaries. On a device the parent field's port observer is
     * the *same* native port the task is waiting on, so mutating content held by an observed field
     * wakes that task no matter which thread performed the mutation. Here the task holds its own
     * copy of the node, so the render thread has to push the change over — the same fan-out
     * `Node.setValue` performs, which this path bypasses because it starts from a field rather than
     * from the node that holds it.
     */
    private notifyParentFields;
    /** @override Also tells each node holding this content that its children changed. */
    protected recordChildChange(operation: ChangeOperation, index1: number, index2?: number): void;
    addParentField(parentField: Field): void;
    removeParentField(parentField: Field): void;
    replaceField(fieldName: string, type: string, defaultValue?: BrsType, alwaysNotify?: boolean): void;
    /** @override */
    getElements(): BrsString[];
    /** @override */
    getValues(): BrsType[];
    /**
     * @override
     * Returns the number of visible fields in the node.
     */
    protected get count(): Callable;
    /**
     * @override
     * Returns an array of visible keys from the node in lexicographical order.
     */
    protected get keys(): Callable;
    /**
     * @override
     * Returns an array of visible values from the node in lexicographical order.
     */
    protected get items(): Callable;
    /**
     * @override
     * Returns true if the field exists. Marks the field as not hidden.
     */
    protected get hasField(): Callable;
    /**
     * Marks this node as dirty and notifies the SceneGraph root.
     */
    protected makeDirty(): void;
}
//# sourceMappingURL=ContentNode.d.ts.map