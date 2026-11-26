# getScene Detached Probe

Records what `getScene()` returns for nodes outside the scene tree: never parented, removed from the
Scene (the removed root and a node under it), under a parentless tree, asked from Main, from the
Scene's `init()`, from a timer callback after the Scene is up, and by a removed component about
itself (`m.top.getScene()`) from its own Timer callback.

Device reference, captured on a Roku Express 4K+, Roku OS 16.0.4: `device-trace.txt`.

## Run

```
ROKU_IP=<roku-ip> ROKU_PASS=<dev-password> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh   # brs-desktop with ECP on
```

## Findings

|                                                    | Device                                                                                                                                                 |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `getScene()` off the scene tree                    | the Scene, in every case, as documented ("a valid Scene even if the node is not parented"); never `invalid`, so it cannot tell that a node was removed |
| `CreateObject("roSGNode", …)` before `CreateScene` | `invalid`, with `BRIGHTSCRIPT: ERROR: roSGNode: Failed to create roSGNode with type Group`                                                             |

The engine matches the first row. It still creates the node before `CreateScene`.
