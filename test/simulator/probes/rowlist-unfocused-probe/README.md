# RowList Unfocused Probe

This probe records what a `RowList`'s item components report while the list does **not** have the focus: before it is first focused, and after the focus moves away to another node. Item components log every change to `rowHasFocus`, `rowListHasFocus`, `itemHasFocus`, `focusPercent` and `rowFocusPercent`, with milliseconds from a `roDateTime`. After each step the scene also logs a snapshot of every item.

## Shape

The scene is HD and has three nodes:

- `btn`: a Button, focused first
- `RA`: a one-row RowList with `floatingFocus` and `drawFocusFeedback = false`, like a section rail in an app
- `RB`: a RowList of 2 rows with `numRows = 2`

The steps run 2 s apart:

1. `s0-btn`: focus `btn`
2. `s1-RA`: `RA.setFocus(true)`
3. `s2-RA-right`: Right
4. `s3-RB`: `RB.setFocus(true)`
5. `s4-RB-down`: Down
6. `s5-btn`: focus `btn` again
7. `s6-RA-again`, `s7-RB-again`: focus each list again

The driver is the one described in `../panelset-slide-probe/README.md`.

## Findings (Roku Express 4K+, OS 16.0)

- An item's `rowHasFocus` is true only when its row is the focused row **and** the list has the focus. Every item reports false while the list is unfocused, both before its first focus and after it loses the focus.
- `focusPercent` and `rowFocusPercent` keep their values while the list is unfocused. The remembered item stays at `focusPercent = 1`, so an item that draws its ring from `focusPercent` alone shows it on an unfocused list. Items must gate the ring on `rowHasFocus` (or `rowListHasFocus`).
- `rowListHasFocus` and `itemHasFocus` go false when the list loses the focus.
- On a gain or a loss, the items of **every** row hear it within ~2–10 ms, rows that are not drawn included (`RB` row 0 after Down).
- Order on a gain, row by row: `rowHasFocus` on each item of the focused row, then `rowListHasFocus` on each item; then the focused item's `itemHasFocus`.
- On a loss, the focused item's `itemHasFocus` comes either first or last; it varies between runs.

## Known engine differences

- The device creates one more item per row (col 6, off screen) than the engine.
- After Down, the device leaves the row it left at `rowFocusPercent = 0.005`; the engine writes 0.
