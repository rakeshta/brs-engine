/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { BufferType, DataType } from "../core/common";
import { saveDataBuffer } from "./util";

/**
 * Requests the worker answers through the shared buffer (ECP debug queries), shared by the browser
 * API and the CLI's ECP server.
 *
 * The buffer holds one request at a time, so requests wait for the previous one to finish;
 * otherwise one written while another is pending replaces it, and the first never gets an answer.
 * A request asked again while the same one is queued shares its answer, so a tool polling faster
 * than the app answers does not grow the queue.
 */
export class WorkerRequests {
    private tail: Promise<unknown> = Promise.resolve();
    private readonly queued = new Map<string, Promise<unknown>>();

    /**
     * @param sharedArray Returns the shared control array
     * @param canAnswer Whether the running app can answer a request of this type at all
     */
    constructor(
        private readonly sharedArray: () => Int32Array,
        private readonly canAnswer: (type: BufferType) => boolean
    ) {}

    /**
     * Posts a request and waits for the worker's reply.
     * @param pending Queue the worker's reply is delivered to
     * @param type Request type written to `DataType.BUF`
     * @param timeoutMs How long to wait for a response
     * @param data Argument passed in the data buffer, if any
     * @returns The reply, or undefined when the app can't answer or did not in time
     */
    async request<T>(
        pending: ((data: T) => void)[],
        type: BufferType,
        timeoutMs: number,
        data?: string
    ): Promise<T | undefined> {
        const key = `${type}:${data ?? ""}`;
        const queued = this.queued.get(key);
        if (queued) {
            return queued as Promise<T | undefined>;
        }
        const request = this.tail.then(async () => this.post(pending, type, timeoutMs, data));
        // A rejected request must not reject every later one.
        this.tail = request.catch(() => undefined);
        this.queued.set(key, request);
        const unqueue = () => this.queued.delete(key);
        request.then(unqueue, unqueue);
        return request;
    }

    private async post<T>(pending: ((data: T) => void)[], type: BufferType, timeoutMs: number, data?: string) {
        if (!this.canAnswer(type)) {
            return undefined;
        }
        const shared = this.sharedArray();
        return new Promise<T | undefined>((resolve) => {
            const deadline = Date.now() + timeoutMs;
            let retry: ReturnType<typeof setTimeout> | undefined;
            const entry = (reply: T) => {
                clearTimeout(timer);
                clearTimeout(retry);
                resolve(reply);
            };
            const timer = setTimeout(() => {
                clearTimeout(retry);
                const index = pending.indexOf(entry);
                if (index !== -1) {
                    pending.splice(index, 1);
                }
                // Withdrawn unless the worker took it already: left set, nothing would ever clear it.
                Atomics.compareExchange(shared, DataType.BUF, type, -1);
                resolve(undefined);
            }, timeoutMs);
            pending.push(entry);
            // Another message (media tracks, the system log) may hold the buffer for a moment.
            const attempt = () => {
                const posted =
                    data === undefined
                        ? Atomics.compareExchange(shared, DataType.BUF, -1, type) === -1
                        : saveDataBuffer(shared, data, type);
                if (!posted && Date.now() < deadline) {
                    retry = setTimeout(attempt, 5);
                }
            };
            attempt();
        });
    }
}
