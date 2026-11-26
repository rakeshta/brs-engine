# findNode Nested Order Probe

Measures which node `scene.findNode(id)` returns when the id exists only in the internals of two
other components, one shallow and one deep. Modeled on a player screen: the scene declares an
outlet; a screen created at runtime declares a `View > Hud > Footer > Controls` chain whose
`Controls` holds `buttonRow`; a dialog with its own shallow `buttonRow` is added to the screen.

Each case prints the tag of the node found (`hud` or `dialog`) from the scene, from the screen, and
from a task thread.

## Run

```
ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh             # device
zip -qr /tmp/p.zip manifest source components && brs-cli /tmp/p.zip   # engine CLI
```

`device-trace.txt` is the capture from a Roku Streaming Stick Plus on Roku OS 16.0 (copied from that
run's console output).

## Findings

| Case | Device | Engine before the fix |
| --- | --- | --- |
| dialog appended after the view (hidden or visible) | `hud` | `dialog` |
| dialog inserted before the view | `dialog` | `dialog` |
| dialog declared in the screen's XML after the view | `hud` | `dialog` |

Once no node of the search scope's own matches (see `alias-component-scope-probe`), a device
searches the other components' internals depth-first in child order, not breadth-first: the deep
`buttonRow` of the first component wins over the shallow one of a later sibling. Visibility does not
matter, and a task thread gets the same answer. The engine matches all cases.
