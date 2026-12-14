import { BufferType } from "../core/common";
/**
 * Requests the worker answers through the shared buffer (ECP debug queries), shared by the browser
 * API and the CLI's ECP server.
 *
 * The buffer holds one request at a time, so requests wait for the previous one to finish;
 * otherwise one written while another is pending replaces it, and the first never gets an answer.
 * A request asked again while the same one is queued shares its answer, so a tool polling faster
 * than the app answers does not grow the queue.
 */
export declare class WorkerRequests {
    private readonly sharedArray;
    private readonly canAnswer;
    private tail;
    private readonly queued;
    /**
     * @param sharedArray Returns the shared control array
     * @param canAnswer Whether the running app can answer a request of this type at all
     */
    constructor(sharedArray: () => Int32Array, canAnswer: (type: BufferType) => boolean);
    /**
     * Posts a request and waits for the worker's reply.
     * @param pending Queue the worker's reply is delivered to
     * @param type Request type written to `DataType.BUF`
     * @param timeoutMs How long to wait for a response
     * @param data Argument passed in the data buffer, if any
     * @returns The reply, or undefined when the app can't answer or did not in time
     */
    request<T>(pending: ((data: T) => void)[], type: BufferType, timeoutMs: number, data?: string): Promise<T | undefined>;
    private post;
}
