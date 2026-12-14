/**
 * Routes worker→main commands of the network bridges that must run on the main thread
 * (`roWebSocket`, `roUrlTransfer` server-sent events, `roStreamSocket`), shared by the app
 * (`index.ts`) and Task (`task.ts`) worker hosts.
 * @returns `true` if the message was a bridge command and has been handled.
 */
export declare function handleBridgeCommand(data: any): boolean;
/** Closes every bridge connection opened by a worker realm (0 = app/render thread, >0 = a Task),
 *  since a terminated worker can never close them itself. */
export declare function disposeBridgesForRealm(realm: number): void;
