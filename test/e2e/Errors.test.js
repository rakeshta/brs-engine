const { execute, createMockStreams, resourceFile, allArgs } = require("./E2ETests");

describe("Runtime errors", () => {
    let outputStreams;

    beforeAll(() => {
        outputStreams = createMockStreams();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    afterAll(() => {
        vi.restoreAllMocks();
    });

    test("components/errors/dotted-get.brs", async () => {
        await execute([resourceFile("components", "errors", "dotted-get.brs")], outputStreams);

        let errOutput = allArgs(outputStreams.stderr.write).filter((arg) => arg !== "\n");
        expect(
            errOutput[0].includes(
                "'Dot' Operator attempted with invalid BrightScript Component or interface reference."
            )
        ).toBeTruthy();
    });

    test("components/errors/indexed-get.brs", async () => {
        await execute([resourceFile("components", "errors", "indexed-get.brs")], outputStreams);

        let errOutput = allArgs(outputStreams.stderr.write).filter((arg) => arg !== "\n");
        expect(
            errOutput[0].includes(
                "'Dot' Operator attempted with invalid BrightScript Component or interface reference."
            )
        ).toBeTruthy();
    });

    test("components/errors/illegal-index.brs", async () => {
        await execute([resourceFile("components", "errors", "illegal-index.brs")], outputStreams);

        let errOutput = allArgs(outputStreams.stderr.write).filter((arg) => arg !== "\n");
        expect(errOutput[0].includes("Attempt to use a non-numeric array index not allowed.")).toBeTruthy();
    });

    test("reports a return of the wrong kind at the return statement", async () => {
        await execute([resourceFile("components", "errors", "return-without-value.brs")], outputStreams);
        let errOutput = allArgs(outputStreams.stderr.write).filter((arg) => arg !== "\n");
        expect(
            errOutput.some((arg) => arg.includes("return-without-value.brs(9,4-10): Return must return a value."))
        ).toBe(true);
        expect(allArgs(outputStreams.stdout.write).join("")).not.toContain("after");

        vi.clearAllMocks();
        await execute([resourceFile("components", "errors", "return-with-value.brs")], outputStreams);
        errOutput = allArgs(outputStreams.stderr.write).filter((arg) => arg !== "\n");
        expect(
            errOutput.some((arg) => arg.includes("return-with-value.brs(7,4-10): Return can not have a return-value"))
        ).toBe(true);
    });
});
