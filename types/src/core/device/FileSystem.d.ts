import * as zenFS from "@zenfs/core";
import * as nodeFS from "fs";
type VolumeInfo = {
    blocks: number;
    blocksize: number;
    freeblocks: number;
    usedblocks: number;
    mounttime?: number;
    label?: string;
    type?: string;
    uuid?: string;
};
/** Proxy Object to make File System volumes case insensitive, same as Roku devices */
export declare class FileSystem {
    private readonly callbacks;
    private readonly volumes;
    private readonly mfs;
    private readonly tfs;
    private readonly cfs;
    private pfs;
    private xfs;
    /** Volume names (e.g. "complib_foo:") backed by zenFS for downloaded component libraries. */
    private readonly libraryVolumes;
    /**
     * In-memory overlay of decrypted pkg: files (keyed by normalized lowercase `pkg:/...` path).
     * Populated when running an encrypted package (.bpk) whose component files were stripped from
     * the zip and folded into the encrypted blob. Consulted only when non-empty, so normal apps
     * are completely unaffected.
     */
    private readonly overlay;
    /**
     * Permanent, session-lifetime store of decrypted `pkg:/source/*.brs` text, separate from
     * `overlay`. SceneGraph component libraries can be loaded lazily at any point during a run
     * (long after `overlay` is cleared post-startup), and their components may reference the host
     * app's own `pkg:/source/*.brs` files via `<script>` tags. This store is only ever consulted by
     * `readProtectedSource` — never by `existsSync`/`readFileSync`/`findSync` — so it does not
     * reopen the app's own BrightScript source to `ReadAsciiFile`/`roFileSystem`/`MatchFiles`.
     */
    private readonly protectedSource;
    private _root?;
    private _ext?;
    /**
     * Creates a new FileSystem instance.
     */
    constructor();
    get root(): string | undefined;
    get ext(): string | undefined;
    /** Sets up the File System with the provided zip files and paths.
     * @param commonZip ArrayBufferLike with the common volume zip file data.
     * @param tmp ArrayBufferLike with the tmp volume buffer.
     * @param cacheFS ArrayBufferLike with the cacheFS volume buffer.
     * @param pkgZip Optional ArrayBufferLike with the package zip file data.
     * @param extZip Optional ArrayBufferLike with the external storage zip file data.
     * @param root Optional root path for pkg: volume (uses Node.js fs if provided)
     * @param ext Optional external storage path for ext1: volume (uses Node.js fs if provided)
     */
    setup(commonZip: ArrayBufferLike, tmp: ArrayBufferLike, cacheFS: ArrayBufferLike, pkgZip?: ArrayBufferLike, extZip?: ArrayBufferLike, root?: string, ext?: string): void;
    /**
     * Replaces the tmp: and cachefs: volumes, keeping the others mounted.
     * @param tmp ArrayBufferLike with the tmp: volume buffer
     * @param cacheFS ArrayBufferLike with the cachefs: volume buffer
     */
    mountMemoryVolumes(tmp: ArrayBufferLike, cacheFS: ArrayBufferLike): void;
    /**
     * Prepares the cachefs: volume the host keeps across app launches, before it is mounted. Clears a
     * write lock left by a worker terminated mid-write, and rebuilds the volume with only its live files
     * when rewritten or deleted data wastes a quarter of it (the buffer allocates by bumping) or when it
     * is over 75% full; then the oldest files are evicted down to half of it, as a device frees cache
     * space. Unreadable files are dropped, and an unreadable buffer starts empty. Only safe while no
     * other thread has the volume mounted.
     * @param buffer ArrayBufferLike with the cacheFS volume buffer.
     */
    compactCacheFS(buffer: ArrayBufferLike): void;
    /**
     * Lists the cachefs: tree, parents before children, skipping entries that can't be read.
     * @param dir Directory path to read
     * @param entries Collected entries (file data is read later, only for the files kept)
     */
    private collectCacheEntries;
    /**
     * Registers a callback to be invoked on file system umount events.
     * @param component Name of the component registering the callback
     * @param callback Function to be called on file system umount events
     */
    subscribeUmount(component: string, callback: Function): void;
    /**
     * Notifies all registered callbacks of a file system umount event.
     */
    notifyAll(volume: string): void;
    /**
     * Gets volume information for a given volume.
     * @param volume Volume name (e.g., "pkg:", "tmp:", "ext1:")
     * @returns VolumeInfo object or undefined if not found
     */
    getVolumeInfo(volume: string): VolumeInfo | undefined;
    /**
     * Mounts the ext1: volume from a zip file.
     * @param extZip ArrayBufferLike with the ext1: volume zip file data.
     * @returns True if mounted successfully, false otherwise.
     */
    mountExt(extZip: ArrayBufferLike): void;
    /**
     * Mounts a downloaded component library zip as its own read-only volume.
     * The volume is always backed by zenFS, regardless of how pkg: is mounted.
     * @param volume Volume name to mount the library at (e.g. "complib_foo:")
     * @param libZip ArrayBufferLike with the component library zip file data.
     */
    mountLibrary(volume: string, libZip: ArrayBufferLike): void;
    /**
     * Unmounts a previously mounted component library volume.
     * @param volume Volume name to unmount (e.g. "complib_foo:")
     */
    umountLibrary(volume: string): void;
    /**
     * Unmounts the ext1: volume.
     */
    umountExt(): void;
    /**
     * Sets the root path for pkg: volume.
     * Switches to Node.js file system for pkg: access.
     * @param root Root directory path
     */
    setRoot(root: string): void;
    /**
     * Sets the external storage path for ext1: volume.
     * Switches to Node.js file system for ext1: access.
     * @param ext External storage directory path
     */
    setExt(ext: string): void;
    /**
     * Sets the volume information for ext1: volume.
     * @param label Volume label
     * @param type Volume type (e.g., "path", "zip")
     * @param totalSpace Total space in bytes (block size is 1 byte)
     * @param uuid Volume UUID
     */
    private setExtInfo;
    /**
     * Resets the memory-based file systems (tmp: and cachefs:).
     * Unmounts and remounts volumes with new buffers.
     * @param tmpBuffer ArrayBufferLike for tmp: volume
     * @param cacheFSBuffer ArrayBufferLike for cachefs: volume
     */
    resetMemoryFS(tmpBuffer: ArrayBufferLike, cacheFSBuffer: ArrayBufferLike): void;
    /**
     * Normalizes an overlay/protected-source key to a lowercase `pkg:/...` path. Keys may be
     * relative (e.g. "components/foo.xml") or full pkg: URIs.
     */
    private normalizeSourceKey;
    /** Normalizes and copies `files` into `target`, keyed by `normalizeSourceKey`. */
    private loadNormalized;
    /**
     * Restores a set of decrypted pkg: files into the in-memory overlay so they can be read as if
     * they were present in the package. Used when running an encrypted package whose component
     * files were stripped from the zip.
     * @param files Map (or record) of file path to text content.
     */
    setSourceOverlay(files: Map<string, string> | Record<string, string>): void;
    /**
     * Populates the permanent, session-lifetime protected-source store (see `protectedSource`).
     * Unlike `setSourceOverlay`, this is never cleared mid-run and is only ever consulted via
     * `readProtectedSource`, so it stays invisible to the app's own file-reading BrightScript APIs.
     * @param files Map (or record) of file path to text content.
     */
    setProtectedSource(files: Map<string, string> | Record<string, string>): void;
    /**
     * Reads a decrypted `pkg:/source/*.brs` file from the permanent protected-source store. For use
     * only by internal SceneGraph component-script resolution (e.g. a lazily-loaded component
     * library's `<script uri="pkg:/source/...">` reference) — never wire this into a BrightScript-
     * facing file API.
     * @param uri File URI (relative or full `pkg:/...`).
     * @returns The file's text content, or undefined if not present.
     */
    readProtectedSource(uri: string): string | undefined;
    /** Clears the decrypted pkg: file overlay. */
    clearSourceOverlay(): void;
    /**
     * Checks whether a path matches an overlay file or an ancestor directory of an overlay file.
     * @param fsPath Normalized lowercase path (as produced by getPath).
     * @returns "file" if an exact overlay match, "dir" if an ancestor directory, otherwise undefined.
     */
    private overlayKind;
    /**
     * Gets the appropriate file system for a given URI.
     * @param uri File URI with volume prefix
     * @returns File system instance for the volume
     */
    getFS(uri: string): typeof zenFS.fs | typeof nodeFS;
    /**
     * Converts a Roku volume URI to an actual file system path.
     * Handles pkg: and ext1: volume path resolution.
     * @param uri Roku volume URI
     * @returns Resolved file system path
     */
    getPath(uri: string): string;
    /**
     * Lists all available mounted volumes.
     * @returns Array of volume names (e.g., ["pkg:", "tmp:", "cachefs:"])
     */
    volumesSync(): string[];
    /**
     * Checks if a file or directory exists.
     * @param uri File or directory URI
     * @returns True if exists, false otherwise
     */
    existsSync(uri: string): boolean;
    /**
     * Reads a file synchronously.
     * @param uri File URI
     * @param encoding Optional encoding (e.g., "utf8")
     * @returns File contents as string or Buffer
     */
    readFileSync(uri: string, encoding?: any): any;
    /**
     * Reads directory contents synchronously.
     * @param uri Directory URI
     * @returns Array of file/directory names
     */
    readdirSync(uri: string): string[];
    /**
     * Creates a directory synchronously.
     * @param uri Directory URI to create
     */
    mkdirSync(uri: string): void;
    /**
     * Removes a directory synchronously.
     * Throws error if directory is not empty.
     * @param uri Directory URI to remove
     */
    rmdirSync(uri: string): void;
    /**
     * Deletes a file synchronously.
     * @param uri File URI to delete
     */
    unlinkSync(uri: string): void;
    /**
     * Renames a file: in place within a volume (so a case-only rename keeps the file), otherwise
     * by copying and deleting.
     * @param oldName Current file URI
     * @param newName New file URI
     */
    renameSync(oldName: string, newName: string): void;
    /**
     * Writes a file synchronously.
     * @param uri File URI to write
     * @param content File content (string or Buffer)
     * @param encoding Optional encoding
     */
    writeFileSync(uri: string, content: string | Buffer, encoding?: any): void;
    /**
     * Gets file or directory statistics.
     * @param uri File or directory URI
     * @returns Stats object with file information
     */
    statSync(uri: string): any;
    /**
     * Recursively finds all files with a given extension.
     * @param uri Directory URI to search
     * @param ext File extension to match (without dot)
     * @returns Array of file paths matching the extension
     */
    findSync(uri: string, ext: string): string[];
}
/**
 * Extracts the volume prefix from a file URI.
 * @param fileUri File URI with volume prefix (e.g., "tmp:/test/test1.txt")
 * @returns Volume prefix (e.g., "tmp:")
 * @example getVolume("tmp:/test/test1.txt") returns "tmp:"
 */
export declare function getVolume(fileUri: string): string;
/**
 * Checks if a URI is valid Roku file URI format.
 * Valid URIs must contain ":/ " and not start with "/" or "\".
 * @param uri URI to validate
 * @returns True if URI is valid, false otherwise
 */
export declare function validUri(uri: string): boolean;
/**
 * Checks if a URI points to a writeable volume.
 * Only tmp: and cachefs: volumes are writeable.
 * @param uri URI to check
 * @returns True if URI is from tmp: or cachefs: volume, false otherwise
 */
export declare function writeUri(uri: string): boolean;
export {};
