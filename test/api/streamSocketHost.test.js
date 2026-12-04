// Exercises the browser roStreamSocket bridge from source: `StreamSocketBridge` (worker side) and
// `streamSocketHost` (main-thread side) are never reached by the `packages/node/bin` bundle, which
// uses the Node helper-process bridge instead. `postMessage` is routed straight to the host, and a
// fake provider answers in the same call, so the bridge's synchronous ack spin sees it at once.
import {
    setStreamSocketProvider,
    deliverStreamSocketEvent,
    handleStreamSocketCommand,
    disposeStreamSocketsForRealm,
    isStreamSocketCommand,
} from "../../src/api/streamSocketHost.ts";
import { StreamSocketBridge } from "../../src/core/device/StreamSocketBridge.ts";

describe("browser roStreamSocket bridge", () => {
    let commands;

    /** A provider that records commands and acknowledges listen/connect like a real one would. */
    function installProvider({ ok = true, error } = {}) {
        setStreamSocketProvider((command) => {
            commands.push(command);
            if (command.seq !== undefined) {
                const boundPort = ok ? command.port : undefined;
                deliverStreamSocketEvent(command.id, { type: "ack", seq: command.seq, ok, boundPort, error });
            }
        });
    }

    beforeEach(() => {
        commands = [];
        globalThis.postMessage = (message) => handleStreamSocketCommand(message);
    });

    afterEach(() => {
        setStreamSocketProvider(undefined);
        delete globalThis.postMessage;
    });

    it("recognizes stream socket commands only", () => {
        expect(isStreamSocketCommand({ streamSocketCommand: "listen", id: "a" })).toBe(true);
        expect(isStreamSocketCommand({ streamSocketCommand: "listen" })).toBe(false);
        expect(isStreamSocketCommand({ webSocketCommand: "open", id: "a" })).toBe(false);
        expect(isStreamSocketCommand(null)).toBe(false);
    });

    it("fails Listen() with a status error when the host registered no provider", () => {
        const result = new StreamSocketBridge().listen(undefined, 8062, 4);
        expect(result.ok).toBe(false);
        expect(result.errorCode).not.toBe(0);
    });

    it("reports a provider's listen failure", () => {
        installProvider({ ok: false, error: "ECONNREFUSED" });
        expect(new StreamSocketBridge().listen(undefined, 8062, 4)).toEqual({
            ok: false,
            boundPort: undefined,
            errorCode: 111,
        });
    });

    it("fails Listen() at once when the provider throws", () => {
        setStreamSocketProvider(() => {
            throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" });
        });
        const started = performance.now();
        const result = new StreamSocketBridge().listen(undefined, 8062, 4);
        expect(result.ok).toBe(false);
        expect(result.errorCode).toBe(111);
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it("listens, accepts, and keeps each connection's data apart", () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        expect(bridge.listen(undefined, 8062, 4)).toEqual({ ok: true, boundPort: 8062, errorCode: 0 });
        const [listen] = commands;
        expect(listen).toMatchObject({ streamSocketCommand: "listen", port: 8062, backlog: 4 });
        expect(listen.buffer).toBeUndefined();
        expect(listen.realm).toBeUndefined();

        const { id } = listen;
        deliverStreamSocketEvent(id, { type: "accept", connId: 1, host: "127.0.0.1", port: 50000 });
        deliverStreamSocketEvent(id, { type: "accept", connId: 2, host: "127.0.0.1", port: 50001 });
        deliverStreamSocketEvent(id, { type: "data", connId: 2, dataBase64: Buffer.from("two").toString("base64") });
        deliverStreamSocketEvent(id, { type: "data", connId: 1, dataBase64: Buffer.from("one").toString("base64") });
        deliverStreamSocketEvent(id, { type: "end", connId: 1 });

        expect(bridge.pollListener()).toEqual([
            { connId: 1, host: "127.0.0.1", port: 50000 },
            { connId: 2, host: "127.0.0.1", port: 50001 },
        ]);
        const first = bridge.pollConnection(1);
        expect(first.map((entry) => entry.data.toString())).toEqual(["one", ""]);
        expect(first[1].ended).toBe(true);
        expect(bridge.pollConnection(2).map((entry) => entry.data.toString())).toEqual(["two"]);
        expect(bridge.pollConnection(2)).toEqual([]);
    });

    it("relays sends and closes, and drops data for a connection closed here", () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        bridge.listen(undefined, 8062, 4);
        const { id } = commands[0];
        deliverStreamSocketEvent(id, { type: "accept", connId: 1, host: "127.0.0.1", port: 50000 });
        bridge.pollListener();

        expect(bridge.send(Buffer.from("HTTP/1.1 200 OK"), 1)).toEqual({ bytesSent: 15, errorCode: 0 });
        bridge.close(1);
        bridge.close(1);
        bridge.close();
        expect(commands.slice(1)).toEqual([
            {
                streamSocketCommand: "send",
                id,
                connId: 1,
                dataBase64: Buffer.from("HTTP/1.1 200 OK").toString("base64"),
            },
            { streamSocketCommand: "close", id, connId: 1 },
            { streamSocketCommand: "close", id },
        ]);

        deliverStreamSocketEvent(id, { type: "data", connId: 1, dataBase64: "AA==" });
        expect(bridge.pollConnection(1)).toEqual([]);
    });

    it("keeps accepted connections usable after the listener closes, then releases the socket", () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        bridge.listen(undefined, 8062, 4);
        const { id } = commands[0];
        deliverStreamSocketEvent(id, { type: "accept", connId: 1, host: "127.0.0.1", port: 50000 });
        bridge.pollListener();

        bridge.close();
        expect(bridge.send(Buffer.from("late reply"), 1)).toEqual({ bytesSent: 10, errorCode: 0 });
        expect(bridge.send(Buffer.from("x"))).toMatchObject({ bytesSent: 0 });
        bridge.close(1);
        expect(bridge.send(Buffer.from("x"), 1)).toMatchObject({ bytesSent: 0 });
        expect(commands.slice(1).map((command) => command.streamSocketCommand)).toEqual([
            "closeListener",
            "send",
            "close",
            "close",
        ]);
        expect(commands.at(-1)).toEqual({ streamSocketCommand: "close", id });
    });

    it("connects a client whose events carry no connection id", () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        expect(bridge.connect("example.com", 80)).toEqual({ ok: true, errorCode: 0 });
        const { id } = commands[0];
        deliverStreamSocketEvent(id, { type: "error", error: "ECONNRESET" });
        expect(bridge.pollConnection()).toEqual([{ data: Buffer.alloc(0), ended: false, errorCode: 104 }]);
        bridge.close();
        expect(commands.at(-1)).toEqual({ streamSocketCommand: "close", id });
    });

    it("holds back data the worker's full queue cannot take, delivering it in order once drained", async () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        bridge.connect("example.com", 80);
        const { id } = commands[0];
        const chunks = [];
        for (let i = 0; i < 6; i++) {
            const chunk = Buffer.alloc(1024 * 1024, 65 + i);
            chunks.push(chunk);
            deliverStreamSocketEvent(id, { type: "data", dataBase64: chunk.toString("base64") });
        }
        deliverStreamSocketEvent(id, { type: "end" });

        const received = [];
        let ended = false;
        for (let i = 0; i < 50 && !ended; i++) {
            for (const entry of bridge.pollConnection()) {
                received.push(entry.data);
                ended ||= entry.ended;
            }
            await new Promise((resolve) => setTimeout(resolve, 20));
        }
        expect(ended).toBe(true);
        expect(Buffer.concat(received).equals(Buffer.concat(chunks))).toBe(true);
    });

    it("ends a connection with ENOBUFS once its held-back data outgrows the limit", () => {
        installProvider();
        const bridge = new StreamSocketBridge();
        bridge.connect("example.com", 80);
        const { id } = commands[0];
        const dataBase64 = Buffer.alloc(3 * 1024 * 1024).toString("base64");
        for (let i = 0; i < 20; i++) {
            deliverStreamSocketEvent(id, { type: "data", dataBase64 });
        }
        expect(commands.at(-1)).toEqual({ streamSocketCommand: "close", id, connId: undefined });
        bridge.close();
    });

    it("closes only the sockets of a torn-down worker", () => {
        installProvider();
        new StreamSocketBridge().listen(undefined, 8062, 4);
        const { id } = commands[0];
        handleStreamSocketCommand({
            streamSocketCommand: "listen",
            id: "task-socket",
            seq: 1,
            port: 9000,
            realm: 3,
            buffer: new SharedArrayBuffer(64),
        });
        commands.length = 0;

        disposeStreamSocketsForRealm(3);
        expect(commands).toEqual([{ streamSocketCommand: "close", id: "task-socket" }]);
        disposeStreamSocketsForRealm(0);
        expect(commands.at(-1)).toEqual({ streamSocketCommand: "close", id });
    });
});
