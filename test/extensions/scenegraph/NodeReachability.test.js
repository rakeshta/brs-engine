const scenegraph = require("../../../packages/scenegraph/lib/brs-sg.node.js");
const core = require("../../../packages/node/bin/brs.node.js");

const { SGNodeFactory, sgRoot, sgClock } = scenegraph;
const { BrsBoolean, BrsString, Float, Interpreter, Scope } = core;

/**
 * A device frees a node once nothing holds it, and the Timers and Animations under it stop. Measured
 * by test/simulator/probes/detached-timer-probe.
 */
describe("Timers and Animations of unreachable nodes", () => {
    let fakeNow;
    let interpreter;
    let scene;

    beforeEach(() => {
        fakeNow = 10_000;
        sgClock.setSource({ now: () => fakeNow, perfNow: () => fakeNow });
        interpreter = new Interpreter();
        sgRoot.setInterpreter(interpreter);
        scene = SGNodeFactory.createNode("Scene");
        sgRoot.setScene(scene);
    });

    afterEach(() => {
        for (const timer of sgRoot.timers.slice()) {
            timer.setValue("control", new BrsString("stop"));
        }
        sgRoot.animations.length = 0;
        sgClock.setSource();
    });

    function startTimer(parent) {
        const timer = SGNodeFactory.createNode("Timer");
        timer.setValue("duration", new Float(1));
        timer.setValue("repeat", BrsBoolean.True);
        parent?.appendChildToParent(timer);
        timer.setValue("control", new BrsString("start"));
        return timer;
    }

    /** A "screen" in the Scene with a running Timer under each of its groups. */
    function screenWithTimers(count = 1) {
        const screen = SGNodeFactory.createNode("Group");
        const timers = [];
        for (let i = 0; i < count; i++) {
            const group = SGNodeFactory.createNode("Group");
            screen.appendChildToParent(group);
            timers.push(startTimer(group));
        }
        scene.appendChildToParent(screen);
        return { screen, timers };
    }

    function removeFromScene(node) {
        scene.removeChildrenAtIndex(scene.getNodeChildren().indexOf(node), 1);
    }

    function hold(name, value) {
        interpreter.environment.define(Scope.Function, name, value);
    }

    function tick(ms = 1000) {
        fakeNow += ms;
        sgRoot.processTimers();
        sgRoot.processAnimations();
    }

    test("a Timer in the scene keeps firing", () => {
        const { timers } = screenWithTimers();
        const fire = vi.spyOn(timers[0], "checkFire");
        tick();
        tick();
        expect(fire).toHaveBeenCalledTimes(2);
        expect(sgRoot.timers).toContain(timers[0]);
    });

    test("removing a screen nothing references stops its Timers", () => {
        const { screen, timers } = screenWithTimers();
        const fire = vi.spyOn(timers[0], "checkFire");
        removeFromScene(screen);
        tick();
        expect(fire).not.toHaveBeenCalled();
        expect(sgRoot.timers).not.toContain(timers[0]);
        expect(timers[0].active).toBe(false);
    });

    test("a removed screen held by a variable keeps running until the variable lets go", () => {
        const { screen, timers } = screenWithTimers();
        removeFromScene(screen);
        hold("kept", screen);
        tick();
        expect(sgRoot.timers).toContain(timers[0]);

        interpreter.environment.remove("kept");
        tick(2500);
        expect(sgRoot.timers).not.toContain(timers[0]);
    });

    test("a removed screen held in a component's m keeps running", () => {
        const { screen, timers } = screenWithTimers();
        removeFromScene(screen);
        scene.m.elements.set("kept", screen);
        tick();
        expect(sgRoot.timers).toContain(timers[0]);
    });

    test("holding a child keeps that child running but not its removed parent's other children", () => {
        const { screen, timers } = screenWithTimers(2);
        hold("child", screen.getNodeChildren()[0]);
        removeFromScene(screen);
        tick();
        expect(sgRoot.timers).toContain(timers[0]);
        expect(sgRoot.timers).not.toContain(timers[1]);
    });

    test("a Timer that was never parented runs while a variable holds it", () => {
        const timer = startTimer();
        hold("timer", timer);
        tick();
        tick();
        expect(sgRoot.timers).toContain(timer);
    });

    test("a node a field of a reachable node points at keeps running", () => {
        const { screen, timers } = screenWithTimers();
        removeFromScene(screen);
        sgRoot.mGlobal.setValue("focusedChild", screen);
        tick();
        expect(sgRoot.timers).toContain(timers[0]);
    });

    test("an Animation of a removed screen stops being ticked", () => {
        const { screen } = screenWithTimers();
        const animation = SGNodeFactory.createNode("Animation");
        animation.setValue("duration", new Float(5));
        screen.appendChildToParent(animation);
        animation.setValue("control", new BrsString("start"));
        expect(sgRoot.animations).toContain(animation);

        tick(16);
        expect(sgRoot.animations).toContain(animation);
        removeFromScene(screen);
        tick(16);
        expect(sgRoot.animations).not.toContain(animation);
    });
});
