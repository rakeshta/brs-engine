#!/bin/zsh
# Starts serve.mjs, sideloads and runs the probe on a device or on brs-desktop, and writes this run's
# console to $OUT_DIR/console.txt and the requests that reached the server to $OUT_DIR/server.txt.
# SERVER_HOST is this machine's address as the target sees it (127.0.0.1 for brs-desktop here).
#
#   Device:      ROKU_IP=<ip> ROKU_PASS=<pw> SERVER_HOST=<this-mac-lan-ip> OUT_DIR=out/device ./drive.sh
#   brs-desktop: ROKU_IP=127.0.0.1 ROKU_PASS=rokudev SERVER_HOST=127.0.0.1 OUT_DIR=out/desktop ./drive.sh
set -u
cd "$(dirname "$0")"
IP=${ROKU_IP:?set ROKU_IP}
PASS=${ROKU_PASS:?set ROKU_PASS}
HOST=${SERVER_HOST:?set SERVER_HOST}
OUT=${OUT_DIR:-./out}
mkdir -p $OUT
RAW=$OUT/.raw.txt
: > $RAW
nap() { perl -e "select undef,undef,undef,$1"; }

node serve.mjs > $OUT/server.txt 2>&1 & SERVERPID=$!
rm -f http-cache-probe.zip
zip -qr http-cache-probe.zip manifest source -x '*.DS_Store'
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@http-cache-probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
curl -s -d '' http://$IP:8060/keypress/Home; nap 2
( while true; do sleep 600 | nc $IP 8085 >> $RAW; nap 0.5; done ) & RUNPID=$!
nap 1
curl -s -d '' "http://$IP:8060/launch/dev?server=http%3A%2F%2F$HOST%3A8797"

# Lines of the current run only: after the last boot|start (the console replays earlier runs on connect).
current() { tr -d '\r' < $RAW | awk '/PROBE\|000\|boot\|start\|/{n=0; delete seen} !seen[$0]++ {buf[n++]=$0} END{for (i = 0; i < n; i++) print buf[i]}'; }

deadline=$((SECONDS + 60))
while (( SECONDS < deadline )); do
    current | grep -qE "PROBE\|999\|done\|" && break
    nap 0.5
done
nap 1
# Only this run's console reader: another session may be watching the same device.
kids=$(pgrep -P $RUNPID)
kill $RUNPID 2>/dev/null
[ -n "$kids" ] && kill $kids 2>/dev/null
kill $SERVERPID 2>/dev/null
curl -s -d '' http://$IP:8060/keypress/Home
current | grep "PROBE|" > $OUT/console.txt
rm -f $RAW http-cache-probe.zip
echo "Wrote $OUT/console.txt ($(wc -l < $OUT/console.txt) lines) and $OUT/server.txt ($(rg -c " GET " $OUT/server.txt) requests)"
