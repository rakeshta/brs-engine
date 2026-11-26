#!/bin/zsh
# Sideloads and runs the probe on a device or on brs-desktop (both speak ECP, the installer and the 8085
# console), and answers its PROBE|<seq>|await|capture|name=<n>| line by saving the ECP debug queries.
# Writes $OUT/console.txt (this run's console, errors included) and the query replies.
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

./pack.sh > /dev/null
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@agent-parity-probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
curl -s -d '' http://$IP:8060/keypress/Home; nap 2
( while true; do sleep 600 | nc $IP 8085 >> $RAW; nap 0.5; done ) & RUNPID=$!
nap 1
curl -s -d '' "http://$IP:8060/launch/dev"

# Lines of the current run only: after the last boot|start (the console replays earlier runs on connect).
current() { tr -d '\r' < $RAW | awk '/PROBE\|000\|boot\|start\|/{n=0; delete seen} !seen[$0]++ {buf[n++]=$0} END{for (i = 0; i < n; i++) print buf[i]}'; }

captured=0
deadline=$((SECONDS + 120))
while (( SECONDS < deadline )); do
    current | grep -qE "PROBE\|[0-9]+\|done\|" && break
    if (( ! captured )) && current | grep -qE "PROBE\|[0-9]+\|await\|capture"; then
        captured=1
        for q in app-ui sgnodes/all sgnodes/roots chanperf r2d2-bitmaps graphics-frame-rate; do
            curl -s -m 20 -o $OUT/q-${q//\//-}.xml -w "$q %{http_code}\n" "http://$IP:8060/query/$q"
        done
        curl -s -m 10 --digest -u rokudev:$PASS -F mysubmit=Screenshot -F passwd= -F archive= http://$IP/plugin_inspect -o /dev/null
        curl -s -m 10 --digest -u rokudev:$PASS http://$IP/pkgs/dev.jpg -o $OUT/screen.jpg
        curl -s -m 10 --digest -u rokudev:$PASS http://$IP/pkgs/dev.png -o $OUT/screen.png
    fi
    nap 0.3
done
nap 1
# Only this run's console reader: another session may be watching the same device.
kids=$(pgrep -P $RUNPID)
kill $RUNPID 2>/dev/null
[ -n "$kids" ] && kill $kids 2>/dev/null
current > $OUT/console.txt
rm -f $RAW
echo "Wrote $OUT/console.txt ($(wc -l < $OUT/console.txt) lines)"
