# AA Key Case Probe

Measures which ways of creating an associative array key keep the case written in the source, how
`Keys()`/`FormatJson` order keys that differ in case, and what that means for node field names.

## Run

```
ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh             # device
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh    # brs-desktop
zip -qr /tmp/p.zip manifest source && brs-cli /tmp/p.zip              # engine CLI
```

`device-trace.txt` is the capture from a Roku Streaming Stick Plus on Roku OS 16.0.

## Findings

- An **unquoted** key in a literal is stored lower case: `{ NewKey: 1 }` has the key `newkey`, at any
  nesting depth. A quoted key keeps its case: `{ "NewKey": 1 }`.
- A dot-set stores the key lower case, even over an existing mixed-case key and even after
  `SetModeCaseSensitive()`. An index-set (`aa["NewKey"]`), `AddReplace` and `ParseJson` keep the case.
- So `node.addFields({ BareField: 1 })` and `node.update({ UpdateField: 3 }, true)` create the fields
  `barefield` and `updatefield`; `addField("AddedField", …)` and quoted keys keep the case.
- `Keys()` and `FormatJson` order keys ignoring case: `{ "Zeta", "alpha", "Beta" }` lists as
  `alpha, Beta, Zeta`.

The engine matches all of these.
