import { AAMember, BrsType } from "brs-engine";
import { Node } from "./Node";
import { FieldKind, FieldModel } from "../SGTypes";
export declare class ChannelStore extends Node {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    /**
     * Backing store for every command. Deliberately thread-local: it is a plain property rather than
     * a field, so it never crosses a thread boundary — {@link handleCommand} re-derives the request
     * state it needs from this node's own fields instead of relying on state pushed into it.
     */
    private readonly channelStore;
    /** Sequence number reported as `requestid` in each `requestStatus`, starting at 0. */
    private nextRequestId;
    constructor(members?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    /**
     * Publishes a command's result from the message loop, as a device's asynchronous query does — an
     * observer running inside the `command` write could re-enter the code that issued it. The result
     * is computed eagerly, from the inputs as they were when the command was issued.
     */
    private publish;
    /**
     * Runs a command sent through the generic request framework and publishes `requestStatus`.
     *
     * Shape measured on a device (`test/simulator/probes/roku-customer-id-probe`): every key is
     * lowercase and always present. The command must match exactly (no case folding or trimming),
     * and anything else reports status -4 with an empty `result`. `command` echoes the request's
     * string command, or "" when it is missing or not a string, in which case `context` is not
     * echoed either.
     * @param request The new value of the `request` field.
     */
    private handleRequest;
    /**
     * Mirrors the `order` field's ContentNode tree into the backing store.
     *
     * The reference puts one child per line item on the order node, while the top node carries only
     * order-level metadata (`action` = "Upgrade"/"Downgrade", which maps to the component's
     * `orderInfo`). A childless node is still accepted as a single-item order — that is a legitimate
     * shape and the one this node used to convert. Setting the field to `invalid` clears the order.
     * @param value The new value of the `order` field.
     */
    private syncOrderFromNode;
    /**
     * Applies a `deltaOrder` write, then publishes the changed line item back to the `order` field.
     *
     * The reference documents the associative array as `{ code, qty }`; `delta` is tolerated as a
     * legacy spelling of the product code. A negative quantity reduces the item and removes it at 0.
     * @param value The new value of the `deltaOrder` field.
     */
    private applyDeltaOrder;
    /**
     * Applies one line-item change to the `order` field, so an order assembled incrementally through
     * `deltaOrder` reads back as the reference describes: a top node with one child per line item.
     *
     * Touches only the item that changed, rather than rebuilding the whole list. Rebuilding would
     * discard the top node the app holds a reference to (along with its order-level `action`), and
     * would fire one observer notification per surviving item — quadratic in the number of writes it
     * takes to fill a cart. One write means one notification, which is what "each time this field is
     * set, the order field is modified" describes.
     * @param code Product identifier of the changed line item.
     * @param quantity Its remaining quantity; 0 means it is no longer in the order.
     */
    private publishDeltaItem;
    /** Reads a string entry off an associative array, returning "" when absent or not a string. */
    private static stringField;
    /** Reads a BrightScript value as trimmed text, returning "" when it is not a string. */
    private static textOf;
    private handleCommand;
    /**
     * Runs one of the two partner-order (transactional purchase) commands and publishes its payload to
     * the matching status field.
     * @param command The request field to read; its result field is that name plus "Status".
     */
    private setPartnerOrderStatus;
    private setStoreData;
    /**
     * Runs `getUserData` and publishes the result.
     *
     * Honors both documented inputs: `requestedUserData` selects which account attributes come back,
     * and `requestedUserDataInfo.context` distinguishes a sign-up request from a sign-in one (which
     * only ever returns email/phone). Its `forceShowData` sibling is intentionally inert — it only
     * affects how the on-device Request For Information screen is drawn.
     */
    private setUserData;
    private doOrder;
}
//# sourceMappingURL=ChannelStore.d.ts.map