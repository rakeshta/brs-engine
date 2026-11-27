const brs = require("../../packages/node/bin/brs.node.js");
const { BrsDevice } = brs;

describe("a Task thread's memory volumes", () => {
    it("are the ones it hands to the Tasks it starts", () => {
        const tmp = new SharedArrayBuffer(1024 * 1024);
        const cacheFS = new SharedArrayBuffer(1024 * 1024);

        BrsDevice.mountTaskVolumes({ id: 7, name: "AgentTask", state: 1, tmp, cacheFS });

        expect(BrsDevice.getTmpVolume()).toBe(tmp);
        expect(BrsDevice.getCacheFS()).toBe(cacheFS);
    });
});
