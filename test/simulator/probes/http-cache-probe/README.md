# HTTP Cache Probe

Records whether `roUrlTransfer` answers a repeated GET from a cache. `serve.mjs` counts the requests that
reach it on two paths: `/cached` answers `Cache-Control: public, max-age=3600` (with `Last-Modified` and
`Expires`), `/plain` sends no caching headers. The probe requests each path three times with
`GetToString` and three times with `AsyncGetToString`, and prints each body (the server's count) and,
for the async ones, the status and the `Cache-Control` the app reads back.

Device reference, captured on a Roku Express 4K+, Roku OS 16.0.4: `device-trace.txt`.

## Run

```
ROKU_IP=<roku-ip> ROKU_PASS=<dev-password> SERVER_HOST=<this-machine-lan-ip> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev SERVER_HOST=127.0.0.1 OUT_DIR=out/desktop ./drive.sh   # brs-desktop with ECP on
```

## Output format

```
PROBE|<sync|async>|<path>|<n>|hit=<count>[|status=<code>|cache-control=<header>]
```

`out/<target>/server.txt` lists every request that reached the server.

## Findings

|                           | Device                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `/cached`, six GETs       | six requests reach the server (`hit=1` … `hit=6`): no response is reused, whatever its `Cache-Control` |
| `Cache-Control` read back | the server's own, `public, max-age=3600`                                                               |

brs-desktop runs `roUrlTransfer` on Chromium's XHR, which kept a cacheable answer and served repeats from
it without a request. Kick's API answers with `max-age=14400`, so the api-proxy mocks of the e2e suites
never saw the app's repeated requests. brs-desktop now starts Chromium with `disable-http-cache`.
