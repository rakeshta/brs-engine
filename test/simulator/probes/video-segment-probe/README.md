# Video Segment Probe

Records what a `Video` node reports in `streamingSegment`, `downloadedSegment` and
`pauseBufferEpochOffset` while it plays three public HLS streams for about 20 seconds each:

- `mux-vod-ts` — VOD, audio and video muxed in MPEG-TS segments.
- `usp-live` — live, with `EXT-X-PROGRAM-DATE-TIME` (Unified Streaming demo).
- `apple-vod-fmp4` — VOD, fMP4 video renditions with audio in segments of its own.

Device reference, captured on a Roku Express 4K+, Roku OS 16.0.4: `device-trace.txt`.

## Run

```
ROKU_IP=<roku-ip> ROKU_PASS=<dev-password> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh   # brs-desktop with ECP on
```

## Output format

```
PROBE|init|types|<field types before anything plays>
PROBE|stream|<name>|<url>
PROBE|streaming|<n>|{key:type=value,...} position=<p>     (first 8 per stream)
PROBE|downloaded|<n>|{key:type=value,...} position=<p>    (first 10 per stream)
PROBE|sample|<n>|position, pauseBufferEpochOffset and the clock, once a second
```

## Findings

The keys are not the documented ones (`segStart`, `Status`, `BitrateBPS`, …).

| | Device |
| --- | --- |
| Defaults | `streamingSegment` and `downloadedSegment` are `Invalid` (not `{}`); `pauseBufferEpochOffset` is a `Double` 0 |
| `downloadedSegment` keys | `width`, `segStreamBandwidth` (kbps), `status`, `segUrl`, `bufferSize` (0), `bufferLevel` (0), `segType`, `segSequence`, `segDuration` (ms), `path` (""), `height`, `downloadDuration` (ms), `segStartTime` (s), `segSize` (bytes), `bitrateBps`, `ipAddress` ("") |
| `streamingSegment` keys | `width`, `hdrModeStr`, `segUrl`, `segType`, `latency` (ms), `segSequence`, `segBitrateBps`, `segTypeStr`, `path` (""), `height`, `segStartTime` (s), `hdrMode` |
| Value types | `roInt` / `roString`, except `segStartTime`, a `Double` |
| `segType` | `downloadedSegment`: 0 for every main-playlist segment, even a video-only fMP4 one; 1 for audio. `streamingSegment`: 0 "mux" when the audio is in the video segments, 2 "video" and 1 "audio" when it is not |
| `segBitrateBps` | the rendition's bandwidth rounded down to kbps, times 1000 (2149280 → 2149000); `bitrateBps` is exact |
| `segSequence` | the playlist's media sequence number (935253706 on live) |
| `latency` | 2147483647 on VOD; on live, about the wall clock minus the segment's program date-time |
| `hdrModeStr` / `hdrMode` | "none" / 1 for SDR video, "unknown" / 0 for audio |
| Audio segments | `width` and `height` 0 |
| `pauseBufferEpochOffset` | 0 on VOD. On live it is set once the playlist loads, before playing starts, to the program date-time of position 0: `now - offset - position` stays constant. New content resets it to 0 |
| First segments | the first one or two downloads can report a `segDuration` of 0, 420 or 500 and an odd `segStartTime` |

`for each` on these associative arrays gives the order in the table, not sorted; the engine always
iterates keys sorted.

brs-engine fills these fields from hls.js only; DASH and progressive playback leave them unset. hls.js
does not say when an audio segment starts to play, so `streamingSegment` only reports main-playlist
segments, and it downloads WebVTT subtitle segments (`segType` 3) that a device leaves alone until
captions are on.
