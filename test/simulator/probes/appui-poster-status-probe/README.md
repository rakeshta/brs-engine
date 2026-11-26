# App UI Poster Status Probe

This probe shows how the ECP app-ui tree (`/query/app-ui`) reports a Poster's `loadStatus`. Agents and e2e harnesses wait on it, for instance until a QR code's bitmap is ready.

## Shape

The HD scene holds one Poster per state, plus two variants:

- `pNone`: no `uri`
- `pReady`: `pkg:/images/probe.png`
- `pFailed`: `pkg:/images/missing.png`
- `pLoading`: `http://10.255.255.1/slow.png`, an unroutable address that never answers
- `pTmp`: a `tmp:` copy of `probe.png`, assigned in `init()`
- `pLike`: `PosterLike`, a custom component extending Poster (as an app's QR code component does), on the `tmp:` copy
- `pHidden`: a ready Poster under an invisible Group

The scene prints each Poster's `loadStatus` as it changes. `drive.sh` reads `/query/app-ui` 8 s after the launch:

```sh
ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh
ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh
```

`device-app-ui-os16.0.xml` and `device-console-os16.0.txt` were captured on a Roku Express 4K+, OS 16.0.4.

## Findings (Roku Express 4K+, OS 16.0)

- `loadStatus` is reported as a number, after `uri`: `loading` is `1`, `failed` is `2` and `ready` is `3`.
- A Poster whose status is `none` has no `loadStatus` attribute.
- A component extending Poster reports it the same way, and so does a Poster under an invisible parent.

## Known engine differences

- The engine gives up on `pLoading` after 5 s (`failed`, `2`). The device still reports it `loading` at 8 s.
- The engine reports `text` for a component's own interface field named `text` (`pLike`). The device does not.
- The device lists the scene's background Poster first and adds `rcid` attributes. The engine has neither.
