import { BrsValue, ValueKind, BrsString, BrsInvalid, BrsBoolean } from "../BrsType";
import { BrsComponent } from "./BrsComponent";
import { BrsType } from "..";
import { RoAssociativeArray } from "./RoAssociativeArray";
/**
 * Payload of a mocked partner-order step (the transactional/TVOD purchase flow), keyed exactly as
 * `ifChannelStore` documents it. The ChannelStore node publishes the same values but names the order
 * id `orderId` rather than `id`, and renames that one key at its own edge.
 */
type PartnerOrderPayload = Record<string, string>;
export declare class RoChannelStore extends BrsComponent implements BrsValue {
    readonly kind = ValueKind.Object;
    private readonly id;
    private readonly order;
    private orderInfo;
    private partnerOrderId;
    private partnerPurchaseId;
    private fakeServerEnabled;
    private port?;
    constructor();
    setFakeServer(enable: boolean): void;
    /**
     * Replaces the current order (shopping cart).
     * @param order The new order items; an empty array clears the order.
     * @param orderInfo Order-level metadata (the ChannelStore node's top-level `action` field, i.e.
     *                  "Upgrade"/"Downgrade"). Omit it to leave the current metadata untouched.
     */
    setNewOrder(order: RoAssociativeArray[], orderInfo?: RoAssociativeArray | BrsInvalid): void;
    /**
     * Applies a quantity delta to one item of the current order.
     *
     * A negative quantity reduces the item and removes it from the cart once its running quantity
     * reaches zero — documented both on the node's `deltaOrder` field and on `ifChannelStore.DeltaOrder`.
     * @param codeValue Product identifier of the item to change.
     * @param qtyValue Quantity to add; may be negative.
     * @returns The item's remaining quantity, or 0 when it was removed or is not in the cart.
     */
    setDeltaOrder(codeValue: string, qtyValue: number): number;
    /** Returns a snapshot of the current order items, mirroring `ifChannelStore.GetOrder()`. */
    getOrderItems(): RoAssociativeArray[];
    getProductData(type: string, status: {
        code: number;
        message: string;
    }): RoAssociativeArray[];
    placeOrder(status: {
        code: number;
        message: string;
    }): RoAssociativeArray[];
    /**
     * Canned Roku account data backing the mocked user-data commands, keyed by the `requestedUserData`
     * name (always lowercase) that yields it and holding the result fields that name expands to. The
     * two key spaces differ: `street` yields both `street1` and `street2`, `firstname` yields
     * `firstName`. Declared in the reference's table order so an "all" request produces stable output.
     */
    private static readonly fakeUserData;
    /** Merges the canned account data for the given request names, skipping any unknown one. */
    private static accountFields;
    /**
     * Mocks the account data returned by `GetUserData`/`GetPartialUserData` and by the ChannelStore
     * node's `getUserData` command.
     * @param requested "all" (the default) or a comma-separated list of request names.
     * @param context "signup" (the default) or "signin"; a sign-in RFI screen lists only email/phone
     *                and ignores any other requested attribute.
     * @returns The account data, or `undefined` when fakeServer is disabled — callers then report the
     *          same `invalid` a device returns when the user declines to share their information.
     */
    getUserAccountData(requested?: string, context?: string): RoAssociativeArray | undefined;
    /**
     * Mocks `GetUserRegionData` and the node's `getUserRegionData` command.
     * @returns The region of the mocked account, or `undefined` when fakeServer is disabled.
     */
    getRegionData(): RoAssociativeArray | undefined;
    /** Id of the running app, as reported by `GetChannelCred` (`dev` for a side-loaded app). */
    private static channelId;
    /**
     * Key of the running app's entry in the channel credential store. Side-loaded apps all report
     * the `dev` channel id, so the developer id is part of the key to keep them apart.
     */
    private static credDataKey;
    /**
     * Mocks `StoreChannelCredData`: stores the artifact that `GetChannelCred` later returns as
     * `channel_data`.
     *
     * Deliberately NOT gated on `fakeServer`, unlike the catalog/order commands: this is the Roku
     * cloud credential store behind account linking, not a Streaming Store response, and the artifact
     * it round-trips is the app's own. Gating it would silently discard tokens in production.
     * @param data The artifact to store.
     * @returns The documented `{ response, status }` payload, where `response` is a JSON *string* and
     *          `status` is 0 on success (the inverse of the catalog/order convention).
     */
    storeCredData(data: string): RoAssociativeArray;
    /**
     * Mocks `GetChannelCred` and the node's `getChannelCred` command. Not gated on `fakeServer`, for
     * the reason given on {@link storeCredData}.
     * @returns The documented `{ channelID, errorCode, json, publisherDeviceID, status }` payload.
     *          `json` is built with `JSON.stringify` so the documented `ParseJson(channelCred.json)`
     *          usage succeeds.
     */
    getChannelCredData(): RoAssociativeArray;
    /**
     * Mocks the node's `GetRokuCustomerId` command (Roku OS 16.0). Not gated on `fakeServer`: like
     * the PUCID, it identifies the account rather than coming from the mocked store.
     * @returns The configured `DeviceInfo.customerId`.
     */
    getRokuCustomerId(): string;
    /**
     * Mocks `RequestPartnerOrder`: the billing check that must precede a partner order confirmation.
     * A successful check remembers its order id so `confirmPartnerOrderData` can validate it.
     * @param orderInfo The order details; expected to be an associative array.
     * @param productId The product identifier, when supplied separately from `orderInfo`.
     * @returns The check result. Every failure code here is an engine choice, not a device
     *          measurement; they reuse the node's documented status table (-1 unavailable,
     *          -3 order error, -4 invalid request).
     */
    requestPartnerOrderData(orderInfo: BrsType, productId: string): PartnerOrderPayload;
    /**
     * Mocks `ConfirmPartnerOrder`, the transactional-purchase equivalent of `DoOrder`.
     * @param orderInfo The confirmation details; must carry the `orderId` from the preceding check.
     * @param productId The product identifier, when supplied separately from `orderInfo`.
     * @returns The confirmation payload; fails unless a matching billing check ran first.
     */
    confirmPartnerOrderData(orderInfo: BrsType, productId: string): PartnerOrderPayload;
    /** Builds a failed partner-order payload with the documented error keys populated. */
    private static partnerOrderFailure;
    /**
     * Reads an entry off an associative array as text, returning "" when it is absent.
     * A numeric value is accepted: the fields read this way are only ever compared and echoed as
     * strings, so rejecting the number the XML parser produces would fail a valid order.
     */
    private static textField;
    /**
     * Writes a float32 value with the fewest digits that read back as the same value (`2.99!` is "2.99", not
     * "2.990000009536743"; `1234567!` is "1234567").
     */
    private static float32Text;
    /**
     * Mints the pair of ids a partner order reports, from a single read of `csfake/PlaceOrder.xml`.
     *
     * Both come from that one fixture, so they are derived together: reading it again at confirm time
     * would re-stat, re-read and re-parse the same file for one more string. Taking the ids from the
     * fixture (rather than generating them) is what keeps test output deterministic; with no fixture
     * present, fall back to the engine's unique-id helper.
     */
    private mintPartnerOrderIds;
    getAttestationToken(): BrsString;
    toString(parent?: BrsType): string;
    equalTo(other: BrsType): BrsBoolean;
    dispose(): void;
    private static parseChannelStoreXml;
    private static elementToObject;
    private static coerceValue;
    private getFakeProductData;
    private getFakeOrderData;
    private isValidProductOrder;
    /** Returns a unique number that can be used to identify whether a roChannelStoreEvent originated from this object. */
    private readonly getIdentity;
    /** Requests the list of In-Channel products which are linked to the running channel. */
    private readonly getCatalog;
    /** Requests the list of globally available In-Channel products, which are available to all channels. */
    private readonly getStoreCatalog;
    /** Requests the list of active purchases associated with the current user account. */
    private readonly getPurchases;
    /** Requests the list of all purchases associated with the current user account, including expired. */
    private readonly getAllPurchases;
    /** Sets the current Order which must be an roList of roAssociativeArray items. */
    private readonly setOrder;
    /** Clears the current Order (shopping cart). After this call, the Order is empty. */
    private readonly clearOrder;
    /** Applies a change in quantity to one item in the current Order (shopping cart). */
    private readonly deltaOrder;
    /** Retrieves the current Order (shopping cart). */
    private readonly getOrder;
    /** If the user approves the order, this function returns true, otherwise it returns false */
    private readonly doOrder;
    /** This test mode short circuits communication to the Roku Channel store. */
    private readonly fakeServer;
    /** Provides a way to request user authorization to share his account information with the calling channel. */
    private readonly getUserData;
    /** Retrieves the state, zip code, and country associated with the customer's Roku account. */
    private readonly getUserRegionData;
    /** Provides a way to request user authorization to share his account information with the calling channel. */
    private readonly getPartialUserData;
    /** Stores an access token, oAuth token, or other authentication artifact that can be retrieved by calling the GetChannelCred method. */
    private readonly storeChannelCredData;
    /** Returns channel information from the Channel Store. */
    private readonly getChannelCred;
    /** Generates a signed JSON web token (JWT) in the Roku cloud and returns it to the app. */
    private readonly getDeviceAttestation;
    /** Checks the user's billing status and is a prerequisite for ConfirmPartnerOrder() when doing transactional purchases. */
    private readonly requestPartnerOrder;
    /** This function is equivalent to doOrder() for transactional purchases. */
    private readonly confirmPartnerOrder;
}
export {};
