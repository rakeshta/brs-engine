import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Node } from "./Node";
/**
 * ComponentLibrary node: downloads a library of custom SceneGraph components so that
 * they can be used in the application with a `libraryId:ComponentName` namespace.
 *
 * The actual download/parsing of declared libraries happens at startup (see the
 * extension's `onBeforeExecute` hook, which scans for `<ComponentLibrary>` declarations).
 * This node mirrors the resulting state through its `loadStatus` field.
 */
export declare class ComponentLibrary extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /** Guards against triggering the load / queuing the deferred notification more than once. */
    private loadTriggered;
    constructor(initializedFields?: AAMember[], name?: string);
    /**
     * Triggers library loading once `uri` is set.
     * @param index Field name being set
     * @param value New BrightScript value
     * @param alwaysNotify Observer notification override for new fields
     * @param kind Optional explicit field kind
     * @param sync Whether to synchronize this change across threads
     */
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind, sync?: boolean): void;
    /**
     * Loads the library once its `uri` is known (`id` is optional, as on a device). The library is fetched and
     * compiled synchronously (the BrightScript event loop never yields, so an async load would
     * never complete mid-execution), but the final "ready"/"failed" transition of `loadStatus`
     * is deferred to the next render frame. This way an `observeField("loadStatus", ...)`
     * callback attached after the node is created (or in a component's `init()`) is notified,
     * mirroring a Roku device where the library downloads asynchronously.
     */
    private maybeLoadLibrary;
}
//# sourceMappingURL=ComponentLibrary.d.ts.map