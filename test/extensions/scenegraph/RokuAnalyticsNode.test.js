const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot } = scenegraph;
const { Interpreter, BrsString, toAssociativeArray, isInvalid } = core;

describe("Roku_Analytics:AnalyticsNode", () => {
    const withManifest = (entries) => {
        const interpreter = new Interpreter();
        interpreter.setManifest(new Map(entries));
        sgRoot.setInterpreter(interpreter);
    };

    test("is created when the manifest requires the library, in any case", () => {
        withManifest([["sg_component_libs_required", "SomeLib, Roku_Analytics"]]);
        const node = SGNodeFactory.createNode("Roku_Analytics:AnalyticsNode");
        expect(node).toBeDefined();
        expect(node.nodeSubtype).toBe("Roku_Analytics:AnalyticsNode");
        expect(SGNodeFactory.createNode("roku_analytics:analyticsnode")).toBeDefined();
    });

    test("is not available when the manifest does not require the library", () => {
        withManifest([["title", "No analytics"]]);
        expect(SGNodeFactory.createNode("Roku_Analytics:AnalyticsNode")).toBeUndefined();
    });

    test("takes the library's fields", () => {
        withManifest([["sg_component_libs_required", "Roku_Analytics"]]);
        const node = SGNodeFactory.createNode("Roku_Analytics:AnalyticsNode");
        for (const field of ["init", "initVideoPlayer", "setContentMetadata", "finishedVideoPlayback", "trackEvent"]) {
            expect(isInvalid(node.getValue(field))).toBe(true);
        }
        expect(node.getValueJS("debug")).toBe(false);
        const event = toAssociativeArray(new Map([["name", "app_launch"]]));
        node.setValue("trackEvent", event);
        expect(node.getValue("trackEvent").get(new BrsString("name")).getValue()).toBe("app_launch");
    });
});
