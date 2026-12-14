/**
 * Runs an `sgperf` debug command against the node call counters every thread writes to the shared array.
 * @param sharedArray The shared control array
 * @param command `start` enables counting, `stop` disables it, `clear` resets the counters and
 *   `report` returns them
 * @returns The report's lines for `report`, an empty string for the other commands, or a usage
 *   line for an unknown one
 */
export declare function runSgPerf(sharedArray: Int32Array, command: string): string;
