/** Load status values reported by the ComponentLibrary node's `loadStatus` field. */
export type LibraryLoadStatus = "none" | "loading" | "ready" | "failed";
/**
 * Builds the reserved volume name used to mount a component library's package.
 * @param uri The component library uri (the `uri` field of the ComponentLibrary node)
 * @returns A valid, unique volume name such as "complib_1a2b3c4d:"
 */
export declare function libraryVolumeName(uri: string): string;
/**
 * Loads a component library, registering its components into the shared node
 * definition map under the namespace the library provides (`Namespace:ComponentName`).
 *
 * The library package is mounted on its own zenFS volume and its `components/` are
 * parsed and wired into the running interpreter, mirroring how the app's own
 * components are set up in the extension's `onBeforeExecute` hook.
 *
 * @param uri The library package URI (http(s):// or a local volume path), also the library key
 * @param id Optional library id, the namespace fallback when the manifest declares none
 * @returns The resulting load status ("ready" on success, "failed" otherwise)
 */
export declare function loadComponentLibrary(uri: string, id?: string): LibraryLoadStatus;
//# sourceMappingURL=ComponentLibrary.d.ts.map