# String Functions Probe

This probe checks how the string functions count and cut text that is outside the Basic Multilingual Plane or made of several code points. It also checks `StrI` and `ToStr("%x")` on negative numbers. Each record prints the result's length and code points, so the trace does not depend on how the console shows emoji.

The text under test is `live 🔴 now 🇧🇷`: emoji outside the BMP and a two-code-point flag.

## What it covers

- The global `Len`, `Left`, `Right`, `Mid`, `Instr`, `Asc` and `Chr`
- The `ifString` versions, plus `StartsWith`, `EndsWith` and `Split("")`
- `roString.SetString` and `AppendString` with a length
- A combining mark (`e` + U+0301), a ZWJ sequence, and `café`
- `roByteArray.FromAsciiString` / `ToAsciiString`
- `StrI` with radix 2, 8, 10, 16 and 36, negative numbers and the 32-bit limits; `(-1).ToStr("%x")` and `("%08X")`

The driver is the one described in `../panelset-slide-probe/README.md`; this probe needs no keys.

## Findings (Roku Express 4K+, OS 16.0)

- Every length and position counts **code points**. An emoji outside the BMP counts as 1, not as 2 UTF-16 units. A flag counts as 2, a combining mark as its own character, a ZWJ as 1.
- `Split("")` splits into code points.
- `roByteArray.FromAsciiString` stores UTF-8 bytes (22 for the 13-code-point text).
- `StrI` with a radix other than 10 prints the 32-bit two's-complement pattern of a negative number (`StrI(-1, 16)` is `ffffffff`); radix 10 keeps the sign.
- `ToStr("%x")` prints the same 32-bit pattern.

The engine trace matches the device trace on every line except the model name.
