const path = require("path");
const fs = require("fs");
const os = require("os");
const {
    brsCliPath,
    zipFolder,
    reserveFreePort,
    httpGet,
    httpPost,
    waitForEndpoint,
    waitForStdout,
    spawnEcp,
} = require("./cli-test-utils");

// The ECP debug endpoints (`--ecp`). Unlike the other cli-*.test.js files these opt out of
// concurrency via `describe.sequential`: each block spawns a long-lived CLI server and shares a
// `server` handle across its own tests, so those must not overlap with each other (a reserved
// free port keeps them independent of anything else on the machine, including a sibling suite).
// See cli.test.js for non-SceneGraph CLI behavior, cli-scenegraph.test.js for SceneGraph runtime
// behavior, and cli-bpk.test.js for `.bpk` packaging/encryption.

describe.sequential("ECP query/r2d2-bitmaps", () => {
    let server;
    let ecpPort;
    let url;

    beforeEach(async () => {
        ecpPort = await reserveFreePort();
        url = `http://localhost:${ecpPort}/query/r2d2-bitmaps`;
    });

    afterEach(() => {
        server?.kill("SIGKILL");
        server = undefined;
    });

    it("returns texture-memory data for the running app's bitmaps and fonts in debug mode", async () => {
        server = spawnEcp(
            ["-r", "r2d2-bitmaps-app", "source/main.brs", "--ecp", "--debug"],
            path.join(__dirname, "resources"),
            ecpPort
        );
        const xml = await waitForEndpoint(url, (body) => body.includes("pkg:/images/alpha.png"));

        expect(xml).toContain("<r2d2-bitmaps>");
        expect(xml).toContain("<status>OK</status>");
        // Roku's element name typo is preserved verbatim.
        expect(xml).toContain("<sytem-memory>");
        // The two bitmaps created by the app, with alpha => bpp 4 and opaque => bpp 3.
        expect(xml).toContain("<name>pkg:/images/alpha.png</name>");
        expect(xml).toContain("<name>pkg:/images/opaque.jpg</name>");
        expect(xml).toMatch(/<bpp>4<\/bpp>/);
        expect(xml).toMatch(/<bpp>3<\/bpp>/);
        // The registered fonts are listed as font atlases.
        expect(xml).toContain("Font:");
        // Texture memory used + available equals the configured maximum.
        const used = Number(xml.match(/<texture-memory>\s*<used>(\d+)</)[1]);
        const available = Number(xml.match(/<available>(\d+)</)[1]);
        const max = Number(xml.match(/<max>(\d+)</)[1]);
        expect(used + available).toEqual(max);
    }, 30000);

    it("returns no bitmaps in production mode (no --debug)", async () => {
        server = spawnEcp(
            ["-r", "r2d2-bitmaps-app", "source/main.brs", "--ecp"],
            path.join(__dirname, "resources"),
            ecpPort
        );
        // Wait until the app has created its bitmaps, then confirm the registry stayed empty.
        await waitForStdout(server, "R2D2 ready");
        const xml = await waitForEndpoint(url, (body) => body.includes("<status>OK</status>"));

        expect(xml).toContain("<r2d2-bitmaps>");
        expect(xml).not.toContain("<bitmap>");
        expect(xml).not.toContain("pkg:/images/alpha.png");
    }, 30000);
});

describe.sequential("ECP query/sgrendezvous", () => {
    let server;
    let ecpPort;
    let trackUrl;
    let queryUrl;
    let untrackUrl;
    let tmpDir;
    let zipPath;

    beforeEach(async () => {
        ecpPort = await reserveFreePort();
        trackUrl = `http://localhost:${ecpPort}/sgrendezvous/track`;
        queryUrl = `http://localhost:${ecpPort}/query/sgrendezvous`;
        untrackUrl = `http://localhost:${ecpPort}/sgrendezvous/untrack`;
        // Run from a real zip package (not `-r`/`--root`) so `<file>` in the response matches
        // how a packaged app resolves `pkg:/...` paths — `--root` mode records component script
        // locations relative to the mounted folder, which would leak the fixture's folder name.
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-sgrdz-"));
        zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", "sgrendezvous-app")));
    });

    afterEach(() => {
        server?.kill("SIGKILL");
        server = undefined;
        if (tmpDir) {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
    });

    it("tracks and reports SceneGraph cross-thread rendezvous events in debug mode", async () => {
        server = spawnEcp([zipPath, "--ecp", "--debug"], path.join(__dirname, "resources"), ecpPort);
        await waitForStdout(server, "SGRENDEZVOUS ready");

        const trackXml = await httpPost(trackUrl);
        expect(trackXml).toContain("<sgrendezvous>");
        expect(trackXml).toContain("<tracking-enabled>true</tracking-enabled>");

        // The task rendezvouses every 200ms, so a couple of poll cycles are enough to catch one.
        const xml = await waitForEndpoint(queryUrl, (body) => body.includes("<item>"), 40, 200);
        expect(xml).toContain("<sgrendezvous>");
        expect(xml).toContain("<tracking-enabled>true</tracking-enabled>");
        expect(xml).toContain("<plugin-id>dev</plugin-id>");
        expect(xml).toContain("<plugin-title>SGRendezvous Test</plugin-title>");
        expect(xml).toMatch(/<id>\d+<\/id>/);
        expect(xml).toMatch(/<start-tm>\d+<\/start-tm>/);
        expect(xml).toMatch(/<end-tm>\d+<\/end-tm>/);
        expect(xml).toMatch(/<line-number>\d+<\/line-number>/);
        expect(xml).toMatch(/<file>pkg:\/[^<]+<\/file>/);
        expect(xml).toContain("<status>OK</status>");

        const untrackXml = await httpPost(untrackUrl);
        expect(untrackXml).toContain("<tracking-enabled>false</tracking-enabled>");
    }, 30000);

    it("reports tracking disabled and no events in production mode (no --debug)", async () => {
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
        await waitForStdout(server, "SGRENDEZVOUS ready");

        const trackXml = await httpPost(trackUrl);
        expect(trackXml).toContain("<tracking-enabled>false</tracking-enabled>");

        // Give the task a couple of rendezvous cycles, then confirm none were queued.
        await new Promise((r) => setTimeout(r, 700));
        const xml = await httpGet(queryUrl);
        expect(xml).toContain("<tracking-enabled>false</tracking-enabled>");
        expect(xml).toContain("<count>0</count>");
        expect(xml).not.toContain("<item>");
    }, 30000);
});

describe.sequential("ECP query/app-ui", () => {
    let server;
    let tmpDir;
    let url;
    let zipPath;

    /** Runs the app in `resources/<app>` with the ECP server on a free port. */
    async function startApp(app) {
        const ecpPort = await reserveFreePort();
        url = `http://localhost:${ecpPort}/query/app-ui`;
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-appui-"));
        zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", app)));
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
    }

    afterEach(() => {
        server?.kill("SIGKILL");
        server = undefined;
        fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    it("reports the scene tree with the focus chain, as a device does", async () => {
        await startApp("app-ui-app");
        await waitForStdout(server, "APPUI ready");

        const xml = await waitForEndpoint(url, (body) => body.includes("<MainScene"), 20, 200);
        expect(xml).toContain("<status>OK</status>");
        expect(xml).toContain('<plugin id="dev" name="AppUi Test"/>');
        expect(xml).toMatch(/<MainScene children="1" extends="Scene" focused="true"/);
        expect(xml).toMatch(/<RenderableNode children="1" name="menu" focused="true" focusable="true"/);
        expect(xml).toContain('translation="{48, 108}"');
        expect(xml).toMatch(/<Label name="title" [^>]*text="Hello"/);
    }, 30000);

    it("lists a RowList's rows as RowListItems holding the title, counter and item grid", async () => {
        await startApp("app-ui-rowlist-app");
        await waitForStdout(server, "APPUI ready");

        const xml = await waitForEndpoint(url, (body) => body.includes("<RowListItem"), 20, 200);
        const rows = xml.split("<RowListItem").slice(1);
        expect(rows).toHaveLength(2);
        // Only the focused row is marked focused and shows its "N of M" counter.
        expect(rows[0]).toMatch(/^ children="3" name="Row" focusable="true" index="0" focused="true" bounds=/);
        expect(rows[0]).toMatch(/<Label text="Row A" /);
        expect(rows[0]).toMatch(/<Label text="1 of 3" /);
        expect(rows[0]).toMatch(/<MarkupGrid children="3" focusable="true" count="3" focusItem="0"/);
        expect(rows[0]).toMatch(/<RowItem [^>]*focused="true"[^>]*index="0"/);
        expect(rows[0]).toMatch(/<RowItem (?![^>]*focused)[^>]*index="2"/);
        expect(rows[1]).toMatch(/^ children="2" name="Row" focusable="true" index="1" bounds=/);
        expect(rows[1]).toMatch(/<Label text="Row B" /);
        expect(rows[1]).not.toContain("of 3");
    }, 30000);
});

describe.sequential("ECP input", () => {
    let server;
    let tmpDir;

    afterEach(() => {
        server?.kill("SIGKILL");
        server = undefined;
        fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    it("delivers each input to every roInput, on the render thread and in a Task", async () => {
        const ecpPort = await reserveFreePort();
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-input-"));
        const zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", "ecp-input-app")));
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
        let output = "";
        server.stdout.on("data", (chunk) => (output += chunk.toString()));
        await waitForStdout(server, "INPUT ready", 20000);

        await httpPost(`http://localhost:${ecpPort}/input?contentId=first`);
        // A query in between reuses the shared data buffer an input used to travel in.
        await httpGet(`http://localhost:${ecpPort}/query/app-ui`);
        await httpPost(`http://localhost:${ecpPort}/input?contentId=second`);

        const expected = ["MAIN got first", "TASK got first", "MAIN got second", "TASK got second"];
        for (let i = 0; i < 50 && !expected.every((line) => output.includes(line)); i++) {
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        for (const line of expected) {
            expect(output).toContain(line);
        }
    }, 40000);
});

describe.sequential("ECP keypress", () => {
    let server;
    let tmpDir;

    afterEach(() => {
        server?.kill("SIGKILL");
        server = undefined;
        fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    it("delivers a second keypress sent while the first one is still held", async () => {
        const ecpPort = await reserveFreePort();
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-keypress-"));
        const zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", "ecp-keypress-app")));
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
        let output = "";
        server.stdout.on("data", (chunk) => (output += chunk.toString()));
        await waitForStdout(server, "KEYS ready", 20000);

        // The second press must land a few frames after the first but inside its 300ms hold; 127.0.0.1
        // rather than localhost, as an IPv6 fallback delay would push it past the hold.
        await httpPost(`http://127.0.0.1:${ecpPort}/keypress/Down`);
        await new Promise((resolve) => setTimeout(resolve, 100));
        await httpPost(`http://127.0.0.1:${ecpPort}/keypress/Down`);

        const keyLines = () => output.split("\n").filter((line) => line.startsWith("KEY "));
        for (let i = 0; i < 25 && keyLines().length < 4; i++) {
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        expect(keyLines().map((line) => line.trim())).toEqual([
            "KEY down true",
            "KEY down false",
            "KEY down true",
            "KEY down false",
        ]);
    }, 40000);

    it("names the remote's Backspace and Enter keys as a device does", async () => {
        const ecpPort = await reserveFreePort();
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-keypress-"));
        const zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", "ecp-keypress-app")));
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
        let output = "";
        server.stdout.on("data", (chunk) => (output += chunk.toString()));
        await waitForStdout(server, "KEYS ready", 20000);

        await httpPost(`http://127.0.0.1:${ecpPort}/keypress/Backspace`);
        await httpPost(`http://127.0.0.1:${ecpPort}/keypress/Enter`);

        const keyPresses = () =>
            output
                .split("\n")
                .map((line) => line.trim())
                .filter((line) => line.startsWith("KEY ") && line.endsWith(" true"));
        for (let i = 0; i < 25 && keyPresses().length < 2; i++) {
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        expect(keyPresses()).toEqual(["KEY backspace true", "KEY enter true"]);
    }, 40000);

    it("delivers every key of a burst sent faster than the app reads them", async () => {
        const ecpPort = await reserveFreePort();
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "brs-keypress-"));
        const zipPath = path.join(tmpDir, "app.zip");
        fs.writeFileSync(zipPath, zipFolder(path.join(__dirname, "resources", "ecp-keypress-app")));
        server = spawnEcp([zipPath, "--ecp"], path.join(__dirname, "resources"), ecpPort);
        let output = "";
        server.stdout.on("data", (chunk) => (output += chunk.toString()));
        await waitForStdout(server, "KEYS ready", 20000);

        for (let i = 0; i < 10; i++) {
            await httpPost(`http://127.0.0.1:${ecpPort}/keypress/Play`);
        }

        const playLines = () =>
            output
                .split("\n")
                .map((line) => line.trim())
                .filter((line) => line.startsWith("KEY play"));
        for (let i = 0; i < 50 && playLines().length < 20; i++) {
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        expect(playLines()).toEqual(Array.from({ length: 10 }, () => ["KEY play true", "KEY play false"]).flat());
    }, 40000);
});
