#!/bin/zsh
# Sideloads and runs the probe on a device or on brs-desktop (both speak ECP, the installer and the 8085
# console), and writes $OUT_DIR/console.txt with this run's console. Runs in about fifteen seconds.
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
nap() { perl -e "select undef,undef,undef,$1"; }

rm -f detached-timer-probe.zip
zip -qr detached-timer-probe.zip manifest source components -x '*.DS_Store'
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@detached-timer-probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
curl -s -d '' http://$IP:8060/keypress/Home; nap 2

# The console replays its recent history on each connect, and a held connection drops when the app
# launches: read it with short connections. Keep the lines after the last boot|start, deduped across
# the replay's repeats (every probe line is unique within a run); the run token tells this run from
# an earlier one still in the history.
current() { tr -d '\r' < $RAW | awk '/PROBE\|000\|boot\|start\|/{n=0; delete seen} /PROBE/ && !seen[$0]++ {buf[n++]=$0} END{for (i = 0; i < n; i++) print buf[i]}'; }

run=$RANDOM$RANDOM
curl -s -d '' "http://$IP:8060/launch/dev?run=$run"
deadline=$((SECONDS + 40))
while (( SECONDS < deadline )); do
    nap 2
    sleep 2 | nc $IP 8085 > $RAW
    current | grep -q "PROBE|001|run|$run|" && current | grep -q "PROBE|999|done|" && break
done
curl -s -d '' http://$IP:8060/keypress/Home
current > $OUT/console.txt
rm -f $RAW detached-timer-probe.zip
echo "Wrote $OUT/console.txt ($(wc -l < $OUT/console.txt) lines)"
