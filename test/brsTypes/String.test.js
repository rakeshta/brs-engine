const brs = require("../../packages/node/bin/brs.node");
const { BrsBoolean, BrsString, RoString } = brs.types;

describe("String", () => {
    describe("lexical comparisons", () => {
        describe("with primitive", () => {
            let a = new BrsString("alpha");
            let b = new BrsString("bravo");
            let capitalB = new BrsString("BRAVO");

            test("less than", () => {
                expect(a.lessThan(b)).toBe(BrsBoolean.True);
                expect(b.lessThan(a)).toBe(BrsBoolean.False);
                expect(a.lessThan(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.lessThan(a)).toBe(BrsBoolean.True);
            });

            test("greater than", () => {
                expect(a.greaterThan(b)).toBe(BrsBoolean.False);
                expect(b.greaterThan(a)).toBe(BrsBoolean.True);
                expect(a.lessThan(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.lessThan(a)).toBe(BrsBoolean.True);
            });

            test("equal to", () => {
                let differentA = new BrsString("alpha");
                expect(a.equalTo(differentA)).toBe(BrsBoolean.True);
                expect(differentA.equalTo(a)).toBe(BrsBoolean.True);
                expect(b.equalTo(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.equalTo(b)).toBe(BrsBoolean.False);
            });
        });

        describe("with RoString", () => {
            let a = new BrsString("alpha");
            let b = new RoString(new BrsString("bravo"));
            let capitalB = new BrsString("BRAVO");

            test("less than", () => {
                expect(a.lessThan(b)).toBe(BrsBoolean.True);
                expect(b.lessThan(a)).toBe(BrsBoolean.False);
                expect(a.lessThan(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.lessThan(a)).toBe(BrsBoolean.True);
            });

            test("greater than", () => {
                expect(a.greaterThan(b)).toBe(BrsBoolean.False);
                expect(b.greaterThan(a)).toBe(BrsBoolean.True);
                expect(a.lessThan(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.lessThan(a)).toBe(BrsBoolean.True);
            });

            test("equal to", () => {
                let boxedA = new RoString(new BrsString("alpha"));
                expect(a.equalTo(boxedA)).toBe(BrsBoolean.True);
                expect(boxedA.equalTo(a)).toBe(BrsBoolean.True);
                expect(b.equalTo(capitalB)).toBe(BrsBoolean.False);
                expect(capitalB.equalTo(b)).toBe(BrsBoolean.False);
            });
        });
    });

    it("concatenates with other strings", () => {
        let deliveryFor = new BrsString("Pizza delivery for: ");
        let recipient = new BrsString("I. C. Weiner");
        expect(deliveryFor.concat(recipient)).toEqual(new BrsString("Pizza delivery for: I. C. Weiner"));
    });

    describe("character indexing", () => {
        // Reference semantics: one entry per code point, a lone surrogate counting as one.
        const samples = [
            "",
            "plain ascii",
            "🔴",
            "a🔴b",
            "🔴🔴,x,🔴",
            "x".repeat(70) + "😀" + "y".repeat(10),
            "lone \uD83D surrogate \uDE00 end",
            "\uD83D",
            "mixé 🎉 ünïcode 👍🏽 done",
        ];
        const indexes = [-100, -3, -1, 0, 1, 2, 3, 5, 70, 71, 72, 1000, 1.7, NaN];
        const substring = (chars, start, end) => {
            const clamp = (index) => Math.min(Math.max(Math.trunc(Number.isNaN(index) ? 0 : index), 0), chars.length);
            const [from, to] = [clamp(start), clamp(end)].sort((a, b) => a - b);
            return chars.slice(from, to).join("");
        };

        test("matches code point semantics", () => {
            for (const value of samples) {
                const chars = Array.from(value);
                const str = new BrsString(value);
                expect(str.charLength()).toBe(chars.length);
                for (const start of indexes) {
                    expect(str.charSlice(start).value).toBe(chars.slice(start).join(""));
                    for (const end of indexes) {
                        expect(str.charSlice(start, end).value).toBe(chars.slice(start, end).join(""));
                        expect(str.charSubstring(start, end).value).toBe(substring(chars, start, end));
                    }
                }
                for (const search of [",", "🔴", "b", "end", "zzz", ""]) {
                    let expected = value.indexOf(search);
                    expected = expected < 0 ? -1 : Array.from(value.slice(0, expected)).length;
                    expect(str.charIndexOf(search)).toBe(expected);
                }
            }
        });

        test("substring clamps and swaps by character", () => {
            const str = new BrsString("a🔴b🔴c");
            expect(str.charSubstring(1, 3).value).toBe("🔴b");
            expect(str.charSubstring(3, 1).value).toBe("🔴b");
            expect(str.charSubstring(-5, 2).value).toBe("a🔴");
            expect(str.charSubstring(2, 100).value).toBe("b🔴c");
            expect(str.charOffset(2)).toBe(3);
            expect(str.charOffset(NaN)).toBe(0);
            expect(str.charIndexOf("🔴", 2)).toBe(3);
        });

        test("stays linear for repeated searches on an emoji string", () => {
            const str = new BrsString("a,".repeat(50000) + "🔴");
            const started = Date.now();
            let position = 0;
            let found = 0;
            while ((position = str.charIndexOf(",", position)) >= 0) {
                position++;
                found++;
            }
            expect(found).toBe(50000);
            expect(Date.now() - started).toBeLessThan(1000);
        });

        test("counts an emoji joined to a long string without surrogates", () => {
            const long = new BrsString("x".repeat(1000));
            expect(long.charLength()).toBe(1000);
            const joined = long.concat(new BrsString("🔴"));
            expect(joined.charLength()).toBe(1001);
            expect(joined.charSlice(-1).value).toBe("🔴");
            expect(joined.charSubstring(500).charLength()).toBe(501);
        });
    });
});
