#!/bin/zsh
# Sideloads and runs the probe on a device or on brs-desktop (both speak ECP, the installer and the 8085
# console), and writes $OUT_DIR/console.txt with this run's console. The probe plays each stream for
# about 20 seconds, so a run takes under two minutes.
#
#   Device:      ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh
#   brs-desktop: ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh
set -u
cd "$(dirname "$0")"
IP=${ROKU_IP:?set ROKU_IP}
PASS=${ROKU_PASS:?set ROKU_PASS}
OUT=${OUT_DIR:-./out}
mkdir -p $OUT
RAW=$OUT/.raw.txt
: > $RAW
nap() { perl -e "select undef,undef,undef,$1"; }

rm -f video-segment-probe.zip
zip -qr video-segment-probe.zip manifest source components -x '*.DS_Store'
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@video-segment-probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
curl -s -d '' http://$IP:8060/keypress/Home; nap 2
( while true; do sleep 600 | nc $IP 8085 >> $RAW; nap 0.5; done ) & RUNPID=$!
nap 1
curl -s -d '' "http://$IP:8060/launch/dev"

# Lines of the current run only: after the last boot|start (the console replays earlier runs on connect).
current() { tr -d '\r' < $RAW | awk '/PROBE\|000\|boot\|start\|/{n=0; delete seen} !seen[$0]++ {buf[n++]=$0} END{for (i = 0; i < n; i++) print buf[i]}'; }

deadline=$((SECONDS + 150))
while (( SECONDS < deadline )); do
    current | grep -qE "PROBE\|999\|done\|" && break
    nap 0.5
done
nap 1
# Only this run's console reader: another session may be watching the same device.
kids=$(pgrep -P $RUNPID)
kill $RUNPID 2>/dev/null
[ -n "$kids" ] && kill $kids 2>/dev/null
curl -s -d '' http://$IP:8060/keypress/Home
current > $OUT/console.txt
rm -f $RAW video-segment-probe.zip
echo "Wrote $OUT/console.txt ($(wc -l < $OUT/console.txt) lines)"
