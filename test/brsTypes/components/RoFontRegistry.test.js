const fs = require("fs");
const path = require("path");
const core = require("../../../packages/node/bin/brs.node.js");

const { BrsDevice, getFontRegistry, BrsString, Int32, BrsBoolean } = core;

describe("font registry", () => {
    beforeAll(() => {
        const commonZip = fs.readFileSync(path.join(__dirname, "../../../packages/browser/assets/common.zip"));
        BrsDevice.fileSystem.setup(commonZip.buffer, new ArrayBuffer(1024 * 1024), new ArrayBuffer(1024 * 1024));
        const font = BrsDevice.fileSystem.readFileSync("common:/Fonts/KomikaText-Regular.ttf");
        BrsDevice.fileSystem.writeFileSync("tmp:/full.ttf", font);
        BrsDevice.fileSystem.writeFileSync("tmp:/subset.ttf", font);
    });

    test("keeps font files that share a full name apart", () => {
        const registry = getFontRegistry();
        const full = registry.getFontFamily("tmp:/full.ttf");
        const subset = registry.getFontFamily("tmp:/subset.ttf");
        expect(full).not.toBe("");
        expect(subset).not.toBe("");
        expect(subset).not.toBe(full);
        expect(registry.getFontFamily("tmp:/full.ttf")).toBe(full);
    });

    test("does not ellipsize text given its own measured width", () => {
        const registry = getFontRegistry();
        const family = registry.getFontFamily("tmp:/full.ttf");
        const font = registry.createFont(new BrsString(family), new Int32(40), BrsBoolean.False, BrsBoolean.False);
        for (const text of ["PGL", "Wardogs", "GTA VI Launch"]) {
            const { width } = font.measureTextWidth(text);
            const fitted = font.measureTextWidth(text, width, "...");
            expect(fitted.ellipsized).toBe(false);
            expect(fitted.text).toBe(text);
        }
    });
});

describe("roFontRegistry.GetFamilies", () => {
    test("lists only the families registered through Register()", () => {
        const { RoFontRegistry, Interpreter } = core;
        const interpreter = new Interpreter();
        const registry = new RoFontRegistry();
        const getFamilies = registry.getMethod("getFamilies");
        registry.getFontFamily("tmp:/full.ttf");
        expect(getFamilies.call(interpreter).elements).toEqual([]);
        registry.getMethod("register").call(interpreter, new BrsString("tmp:/subset.ttf"));
        expect(getFamilies.call(interpreter).elements.map((family) => family.value)).toEqual(["Komika Text"]);
    });
});
