# Agent Parity Probe

Measures the things an AI agent driving a Roku over ECP and the debug console (e.g. `roku-mcp`) can
observe, so brs-desktop can answer the same way a device does. Three sections:

- **A** — ContentNode fields given values of another type (`addFields`, `setFields`, `update`,
  `setField`, dot-assign), and what the console prints for each.
- **B** — a Task writing `m.global` fields the render thread added, including one added after the Task
  node was created, and one that was never added.
- **C** — a 2×20 RowList wider than the screen, after which the driver saves the ECP debug queries
  (`app-ui`, `sgnodes/all`, `sgnodes/roots`, `chanperf`, `r2d2-bitmaps`, `graphics-frame-rate`).

Device reference, captured on a Roku Streaming Stick Plus, Roku OS 16.0.4:

- `device-trace.txt` — the console of one run.
- `device-ecp/q-*.xml` — the ECP query replies taken at the `await|capture` point.

## Run

`drive.sh` packs, sideloads and launches the probe, captures the 8085 console, answers the capture
point, and writes `$OUT_DIR/console.txt` plus the query replies (`out/` is gitignored):

```
ROKU_IP=<roku-ip> ROKU_PASS=<dev-password> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh   # brs-desktop with ECP on
```

The console capture drops repeated lines (the 8085 console replays earlier output on connect), so a
second identical warning block shows up only as its differing `at line` line, or not at all.

## Output format

```
PROBE|<section>|<case>|<before|after ...>
```

Each section A case prints `ret` (the method's return), `hasField`, and the field's type and value
after the write. Section B prints from both threads; the render thread prints `observed` for each
`sess` change it is notified of and a `final` line once the Task stops.

## Findings

### A: ContentNode field typing

| Case | Device |
| --- | --- |
| fresh node | `hasField("category")` false, `hasField("categories")` / `hasField("title")` true |
| `addFields` over an untouched metadata field (`categories`) | takes the value's type: `[AA]` stays `[AA]`, `"a"` becomes a string |
| `addFields` of a field that doesn't exist (`category`) | created with the value's type (AA, string, int) |
| `setFields` / `update` / dot `categories = [AA]` | `[""]`, silently |
| dot `categories = "a"` | `["a"]`, silently |
| dot `title = {…}` | `""`, silently |
| `setField("category", …)` on a fresh node | returns false, prints the warning block, not created |
| dot `category = …` on a fresh node | warning block, not created |
| `setFields({category: …})` on a fresh node | silently ignored |
| dot a string into `category` added as an AA | `BRIGHTSCRIPT: ERROR: roSGNode.AddReplace: "category": Type mismatch: <file>(<line>)`, keeps the AA |
| `addFields` a string over `category` added as an AA | silently keeps the AA |
| `getFields()` after adding `category` | only `category`, `change`, `focusable`, `focusedChild`, `id` |

The warning block for a nonexistent field:

```
=================================================================
Warning occurred while setting a field of an RoSGNode
-- Tried to set nonexistent field "category" of a "ContentNode" node
   at line 78 of file pkg:/components/ProbeScene.xml
=================================================================
```

### B: Task writes to m.global

Writes by index and by dot to `sess` (added before the Task node, holding invalid at launch) and to
`late` (added after the Task node was created) all land, and the render-thread observer fires for each
`sess` write. A write to `missing`, which was never added, prints the warning block and does not create
it on either thread.

### C: ECP debug queries

See `device-ecp/`. Shapes worth knowing:

- `/query/chanperf` — `<chanperf><plugin>` with `cpu-percent` (`duration-seconds`, `user`, `sys`),
  `proc-stat`, and `memory` (`used`, `res`, `anon`, `swap`, `file`, `shared`, `limit`), then `<status>`.
- `/query/r2d2-bitmaps` — `<graphics-instances><rographics>` with `sytem-memory` (sic) and
  `texture-memory`, then one `<bitmap>` per texture (`width`, `height`, `bpp`, `size`, `name`).
- `/query/sgnodes/roots` — `<Root_Nodes node-count>` listing the Scene and every node without a parent,
  including item components the RowList keeps off screen.
- While the app is busy the device may answer an `sgnodes` query with HTTP 202 and
  `<status>FAILED</status><error>…Plugin RPC event timed out</error>`.
- In `/query/app-ui`, each RowList row is a `RowListItem` holding the row label, the `1 of 20`
  counter label, a `MarkupGrid` with the visible items at their real positions (`bounds`), and a
  `RenderableNode`; items carry `focusable` and `rcid` attributes.

## Known engine differences

Sections A and B match the device. Section C's query replies are approximations; see brs-desktop's
`src/server/ecp.js` for what each one reports on the simulator. In `/query/app-ui`, RowList rows and
items report the device's bounds and attributes, but:

- only the items the list has drawn are listed (the device also lists items it keeps off screen);
- the row label and counter labels appear only while shown, and the trailing `RenderableNode` is left
  out;
- the `MarkupGrid` has no `bounds`, and an unfocused row's grid is not marked `visible="false"`;
- there are no `rcid` attributes.
