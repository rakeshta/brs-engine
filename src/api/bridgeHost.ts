import { isWebSocketCommand, handleWebSocketCommand, disposeSocketsForRealm } from "./webSocketHost";
import { isSseCommand, handleSseCommand, disposeSseForRealm } from "./sseHost";
import { isStreamSocketCommand, handleStreamSocketCommand, disposeStreamSocketsForRealm } from "./streamSocketHost";

/**
 * Routes worker→main commands of the network bridges that must run on the main thread
 * (`roWebSocket`, `roUrlTransfer` server-sent events, `roStreamSocket`), shared by the app
 * (`index.ts`) and Task (`task.ts`) worker hosts.
 * @returns `true` if the message was a bridge command and has been handled.
 */
export function handleBridgeCommand(data: any): boolean {
    if (isWebSocketCommand(data)) {
        handleWebSocketCommand(data);
        return true;
    }
    if (isSseCommand(data)) {
        handleSseCommand(data);
        return true;
    }
    if (isStreamSocketCommand(data)) {
        handleStreamSocketCommand(data);
        return true;
    }
    return false;
}

/** Closes every bridge connection opened by a worker realm (0 = app/render thread, >0 = a Task),
 *  since a terminated worker can never close them itself. */
export function disposeBridgesForRealm(realm: number): void {
    disposeSocketsForRealm(realm);
    disposeSseForRealm(realm);
    disposeStreamSocketsForRealm(realm);
}
