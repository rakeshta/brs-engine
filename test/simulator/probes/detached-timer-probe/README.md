# Detached Timer Probe

Records whether the Timers of a subtree keep firing after it is removed from the Scene, depending on
what still holds it. Each case is a "screen" (`Group`) in the Scene with two `Ticker` children; a
Ticker runs a repeating 0.3 s Timer child, a parentless repeating Timer held in its `m`, and kicks
a short Animation on each tick. After a second the screens are removed:

-   `attached` — never removed.
-   `removed-unreferenced` — removed, nothing holds it.
-   `removed-kept-in-m` — removed, the Scene holds the screen in `m.kept`.
-   `removed-child-kept` — removed, the Scene holds only its first Ticker in `m.keptChild`.
-   `removed-global-scoped` / `removed-global-unscoped` — removed; the first Ticker observes a field of
    `m.global` (`observeFieldScoped` / `observeField`).
-   `removed-scene-scoped` — removed; the first Ticker observes a field of the Scene.

Two seconds later the Scene drops `m.kept` and `m.keptChild`.

Device reference, captured on a Roku Express 4K+, Roku OS 16.0.4: `device-trace.txt`.

## Run

```
ROKU_IP=<roku-ip> ROKU_PASS=<dev-password> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh   # brs-desktop with ECP on
```

## Output format

```
PROBE|tick|<case>[-sibling]|<count>      a Ticker's Timer child fired
PROBE|standalone|<case>[-sibling]|<count> a Ticker's parentless Timer fired
PROBE|clock|<n>|                         the Scene's one-second clock
PROBE|removed|                           the screens were removed (after clock 1)
PROBE|released|                          m.kept and m.keptChild were dropped (after clock 3)
```

## Findings

A removed node is freed as soon as nothing holds it, and its Timers stop with it, at once.

| Case                                                                       | Device                                                                                                     |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `removed-unreferenced`                                                     | both Tickers stop at removal                                                                               |
| `removed-kept-in-m`                                                        | both Tickers keep firing until the reference is dropped, then stop                                         |
| `removed-child-kept`                                                       | the held Ticker keeps firing until dropped; its sibling stops at removal: a child does not hold its parent |
| `removed-global-scoped`, `removed-global-unscoped`, `removed-scene-scoped` | stop at removal: an observer registered on a node that lives on does not hold the observing component      |

The engine marks what BrightScript can reach (`NodeReachability`) before a Timer fires or an Animation
ticks outside the scene tree: the Scene, `m.global`, running Tasks, the focused node, the variables of
every live call frame, and from each node its children (and a grid's item components), its field
values and its `m`.

A parentless repeating Timer held in a component's `m` lives and dies with that component, exactly
like its Timer child: it repeats while the component is alive and stops when it is freed. The engine
matches on every case.
