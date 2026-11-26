# List Focus Queue Probe

This probe records how a list moves its focus when Down presses arrive faster than one step, so brs-engine can match the device. `../list-focus-motion-probe` times a single step; its `Down_Down` presses, sent 150 ms apart, actually reached the device after the first step had settled, because one ECP request takes ~90 ms. This probe sends the fast groups as concurrent requests, so several presses land within one step.

## Shape

The scene is HD with three lists of 30 items, all `floatingFocus`. Only one list is visible at a time:

- `MF`: MarkupList (item component `ProbeItem`), itemSize 400×48, `numRows = 6`
- `LF`: LabelList, itemSize 400×48, `numRows = 6`
- `RL`: RowList (item component `ProbeItem`), 30 rows of 6 items, `numRows = 4`

Each list runs these steps, 3 s apart, with `jumpToItem = 0` between them:

1. `5x30`: 5 Down presses, 30 ms apart
2. `8x20`: 8 Down presses, 20 ms apart
3. `4x60`: 4 Down presses, 60 ms apart

The probe prints `PROBE|await|<n>x<ms>|<step>`, and `drive.sh` answers it with ECP. The requests go out concurrently, so on the device the presses arrive ~50–95 ms apart. `host-presses.txt` records when the host sent each one.

## Running

```sh
ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh
```

`device-trace-os16.0.txt` and `host-presses.txt` were captured on a Roku Express 4K+, OS 16.0.4.

## Findings (Roku Express 4K+, OS 16.0)

**Every press lands.** No press is dropped, on any of the three lists:

| List       | `5x30`      | `8x20`      | `4x60`      |
| ---------- | ----------- | ----------- | ----------- |
| MarkupList | 5 (+454 ms) | 8 (+690 ms) | 4 (+628 ms) |
| LabelList  | 5           | 8           | 4           |
| RowList    | 5 (+661 ms) | 8 (+760 ms) | 4 (+644 ms) |

**A press mid-step eases on from where the focus is.** Each press restarts a cubic ease-out from the current `currFocusRow` to the new target over about one step: ~200 ms for the lists and ~330 ms for the RowList, whatever the distance left. Five MarkupList presses take 450 ms in all, where five steps one after another would take 1 s. Across all nine groups, a fixed one-step ease fits the frames with a mean error of 0.06–0.12 rows. An ease scaled by the distance left misses by 0.3–0.85 rows, and steps queued one after another miss by 1.5–2 rows.

**One pulse.** A burst opens `scrollingStatus` once and publishes a single `itemFocused`, for the last target, when it settles.

**Not covered.** Presses on the other axis (a row change during a RowList's slide along a row) and presses during a held key.
