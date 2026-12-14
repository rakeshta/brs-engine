import { ExecutionOptions } from "./interpreter";
import { AppExitReason, AppPayload, TaskPayload } from "./common";
export * from "./brsTypes";
export * from "./interpreter";
export * from "./error/BrsError";
export * from "./error/ArgumentMismatch";
export * from "./error/TypeMismatch";
export * from "./LexerParser";
export * from "./common";
export * from "./device/BrsDevice";
export * from "./brsTypes/components/RoFontRegistry";
export * from "./device/FileSystem";
export * from "./packageEncryption";
export { default as SharedObject } from "./SharedObject";
export { SharedEventQueue } from "./SharedEventQueue";
export { backgroundJobsPending } from "./device/BackgroundWorker";
export type { ISGNode } from "./extensions";
export { registerExtension, clearExtensions, instantiateExtensions, isSceneGraphNode } from "./extensions";
export { Lexer, Lexeme, Token, ReservedWords, isToken } from "./lexer";
export { Parser, Stmt, Expr, BlockEnd } from "./parser";
export * as stdlib from "./stdlib";
export * as netlib from "./interpreter/Network";
export * as types from "./brsTypes";
export * as preprocessor from "./preprocessor";
export { Preprocessor } from "./preprocessor/Preprocessor";
export { Interpreter } from "./interpreter";
export { toCallable } from "./interpreter/BrsFunction";
export { Environment, Scope } from "./interpreter/Environment";
export { BrsDevice } from "./device/BrsDevice";
export { lexParseSync } from "./LexerParser";
/**
 * Runs a BrightScript app with full zip folder structure.
 * @param payload with the source code, manifest and all the assets of the app.
 * @param customOptions optional object with the output streams.
 * @param useMainEnv whether to use the main environment or create a new one.
 *
 * @returns RunResult with the end reason and (optionally) the encrypted data.
 */
export declare function executeFile(payload: AppPayload, customOptions?: Partial<ExecutionOptions>, useMainEnv?: boolean): Promise<RunResult>;
/**
 * Executes a BrightScript Task in a separate worker context.
 * @param payload Task payload containing task configuration and source code
 * @param customOptions Optional execution options to override defaults
 */
export declare function executeTask(payload: TaskPayload, customOptions?: Partial<ExecutionOptions>): Promise<void>;
/**
 * Parse and Execute a set of BrightScript source code files.
 * @param interpreter an interpreter to use when executing the source code.
 * @param sourceMap Map with the source code files content.
 * @param payload with the source code, manifest and all the assets of the app.
 *
 * @returns RunResult with the end reason and (optionally) the encrypted data.
 */
export interface RunResult {
    exitReason: AppExitReason;
    cipherText?: Uint8Array;
    iv?: string;
    /**
     * Relative zip paths (lowercase, e.g. "components/foo.xml") that were encrypted into the blob
     * and must therefore be stripped from the output package by the zip writer.
     */
    packedFiles?: string[];
}
