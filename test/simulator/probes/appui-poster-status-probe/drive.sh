#!/bin/zsh
# Sideloads and runs the probe on a device or on brs-desktop, then saves the ECP app-ui tree to
# $OUT_DIR/app-ui.xml and the console to $OUT_DIR/console.txt.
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

rm -f appui-poster-status-probe.zip
zip -qr appui-poster-status-probe.zip manifest source components images -x '*.DS_Store'
curl -s -d '' http://$IP:8060/keypress/Home; sleep 2
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@appui-poster-status-probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
( while true; do nc $IP 8085 >> $RAW; sleep 0.3; done ) & RUNPID=$!
sleep 1
curl -s -d '' "http://$IP:8060/launch/dev"
sleep 8
curl -s -m 10 http://$IP:8060/query/app-ui > $OUT/app-ui.xml
kill $RUNPID 2>/dev/null
pkill -f "nc $IP 8085" 2>/dev/null
curl -s -d '' http://$IP:8060/keypress/Home
rm -f appui-poster-status-probe.zip
# This run's lines only: after the last boot (the console replays earlier runs on connect).
tr -d '\r' < $RAW | awk '/PROBE\|0\|boot\|start/{n=0; delete seen} /^PROBE/ && !seen[$0]++ {buf[n++]=$0} END{for (i = 0; i < n; i++) print buf[i]}' > $OUT/console.txt
echo "Wrote $OUT/app-ui.xml and $OUT/console.txt"
