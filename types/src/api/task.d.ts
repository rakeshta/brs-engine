import { AppPayload, TaskData, ThreadUpdate } from "../core/common";
import { SubscribeCallback } from "./util";
/**
 * Initializes the task module with shared buffer and worker library path.
 * @param buffer Shared ArrayBuffer for inter-thread communication
 * @param libPath Path to the BrightScript worker library
 */
export declare function initTaskModule(buffer: ArrayBufferLike, libPath: string): void;
/** The number of task threads running. */
export declare function taskCount(): number;
/**
 * Subscribes an observer to task events.
 * @param observerId Unique identifier for the observer
 * @param observerCallback Callback function to receive events
 */
export declare function subscribeTask(observerId: string, observerCallback: SubscribeCallback): void;
/**
 * Unsubscribes an observer from task events.
 * @param observerId Unique identifier of the observer to remove
 */
export declare function unsubscribeTask(observerId: string): void;
/**
 * Handles task data events from the engine.
 * Starts or stops tasks based on the task state.
 * @param taskData Task data containing state and configuration
 * @param currentPayload Current application payload with manifest and packages
 */
export declare function handleTaskData(taskData: TaskData, currentPayload: AppPayload): void;
/**
 * Keeps `SPARE_TASK_WORKERS` workers loading the app for its next Task launches. Only SceneGraph apps
 * have Tasks.
 * @param payload The running app's payload
 */
export declare function prepareTaskWorkers(payload: AppPayload): void;
/**
 * Resets all tasks by terminating workers and clearing state.
 */
export declare function resetTasks(): void;
/**
 * Handles thread update events for field synchronization.
 * Propagates updates between main thread and task threads.
 * @param threadUpdate Thread update data with field changes
 * @param fromTask Whether the update is from a task thread (defaults to false)
 */
export declare function handleThreadUpdate(threadUpdate: ThreadUpdate, fromTask?: boolean): void;
