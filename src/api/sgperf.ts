/*---------------------------------------------------------------------------------------------
 *  BrightScript Engine (https://github.com/lvcabral/brs-engine)
 *
 *  Copyright (c) 2019-2026 Marcelo Lv Cabral. All Rights Reserved.
 *
 *  Licensed under the MIT License. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/
import { NodeCall, SgPerfBufferIndex, SgPerfOtherThreads, SgPerfSlots, SgPerfSlotSize } from "../core/common";

const FirstSlot = SgPerfBufferIndex + 1;
const SlotsEnd = FirstSlot + SgPerfSlots * SgPerfSlotSize;

/**
 * Runs an `sgperf` debug command against the node call counters every thread writes to the shared array.
 * @param sharedArray The shared control array
 * @param command `start` enables counting, `stop` disables it, `clear` resets the counters and
 *   `report` returns them
 * @returns The report's lines for `report`, an empty string for the other commands, or a usage
 *   line for an unknown one
 */
export function runSgPerf(sharedArray: Int32Array, command: string): string {
    switch (command.trim().toLowerCase()) {
        case "start":
            Atomics.store(sharedArray, SgPerfBufferIndex, 1);
            return "";
        case "stop":
            Atomics.store(sharedArray, SgPerfBufferIndex, 0);
            return "";
        case "clear":
            for (let index = FirstSlot; index < SlotsEnd; index++) {
                Atomics.store(sharedArray, index, 0);
            }
            return "";
        case "report":
            return sgPerfReport(sharedArray);
        default:
            return "usage: sgperf start|clear|report|stop\r\n";
    }
}

function sgPerfReport(sharedArray: Int32Array): string {
    const lines: string[] = [];
    for (let slot = FirstSlot; slot < SlotsEnd; slot += SgPerfSlotSize) {
        const tag = Atomics.load(sharedArray, slot);
        if (tag <= 0) {
            continue;
        }
        const create = Atomics.load(sharedArray, slot + NodeCall.Create);
        const operations = Atomics.load(sharedArray, slot + NodeCall.Operation);
        const rendezvous = Atomics.load(sharedArray, slot + NodeCall.Rendezvous);
        const percent = operations > 0 ? (rendezvous * 100) / operations : 0;
        let thread = tag === 1 ? "render" : `task ${tag - 1}`;
        if (tag === SgPerfOtherThreads) {
            thread = "other threads";
        }
        lines.push(
            `thread node calls: create ${String(create).padStart(5)} + op ${String(operations).padStart(6)}` +
                `  @ ${percent.toFixed(1).padStart(5)}% rendezvous  [${thread}]`
        );
    }
    if (lines.length === 0) {
        const counting = Atomics.load(sharedArray, SgPerfBufferIndex) === 1;
        lines.push(`sgperf: no node calls counted${counting ? "" : " (counting is off, use sgperf start)"}`);
    }
    return lines.map((line) => `${line}\r\n`).join("");
}
