#!/bin/zsh
# Sideloads and runs the probe on a device or on brs-desktop. Writes this run's console to
# $OUT_DIR/console.txt and the host's press times to $OUT_DIR/host-presses.txt.
#
#   Device:      ROKU_IP=<ip> ROKU_PASS=<pw> OUT_DIR=out/device ./drive.sh
#   brs-desktop: ROKU_IP=127.0.0.1 ROKU_PASS=rokudev OUT_DIR=out/desktop ./drive.sh
#
# `PROBE|await|<n>x<ms>|<step>` asks for <n> Down presses <ms> apart. Below 100 ms the requests go out
# concurrently: one ECP request takes ~90 ms on a device, which would otherwise space them out.
set -u
cd "$(dirname "$0")"
IP=${ROKU_IP:?set ROKU_IP}
PASS=${ROKU_PASS:?set ROKU_PASS}
OUT=${OUT_DIR:-./out}
mkdir -p $OUT
RAW=$OUT/.raw.txt
HOST=$OUT/host-presses.txt
: > $RAW
: > $HOST
ms() { perl -MTime::HiRes=time -e 'printf "%d", time*1000'; }

# A build number unique to this run tells its boot line from the ones the console replays on connect.
run=$(( RANDOM % 9000 + 1000 ))
STAGE=$(mktemp -d)
cp -R manifest source components $STAGE/
sed -i '' "s/^build_version=.*/build_version=$run/" $STAGE/manifest
(cd $STAGE && zip -qr probe.zip manifest source components -x '*.DS_Store')
curl -s -d '' http://$IP:8060/keypress/Home; sleep 2
curl -s -m 60 --digest -u rokudev:$PASS -F mysubmit=Install -F archive=@$STAGE/probe.zip \
    http://$IP/plugin_install | grep -oE "Install Success|Identical to previous version|Failure[^<]*" | head -1
rm -rf $STAGE
( while true; do nc $IP 8085 >> $RAW; sleep 0.3; done ) & RUNPID=$!

live=0
handled=""
tail -n +1 -f $RAW | while IFS= read -r line; do
    if (( ! live )); then
        [[ "$line" == *"boot|start run=1.0.$run"* ]] && live=1
        continue
    fi
    case "$line" in
        *PROBE\|await\|*)
            spec=${${line##*await|}%%$'\r'}
            step=${spec##*|}; spec=${spec%%|*}
            [[ " $handled " == *" $step "* ]] && continue
            handled="$handled $step"
            n=${spec%%x*}; gap=${spec##*x}
            for i in $(seq 1 $n); do
                echo "HOST|$(ms)|press $i/$n" >> $HOST
                if (( gap < 100 )); then
                    curl -s -m 2 -d '' http://$IP:8060/keypress/Down >/dev/null &
                else
                    curl -s -m 2 -d '' http://$IP:8060/keypress/Down >/dev/null
                fi
                sleep $(( gap / 1000.0 ))
            done
            ;;
        *PROBE\|done*)
            break
            ;;
    esac
done
kill $RUNPID 2>/dev/null
pkill -f "nc $IP 8085" 2>/dev/null
curl -s -d '' http://$IP:8060/keypress/Home

# This run's records only, each once (a reconnect replays the console).
tr -d '\r' < $RAW | awk "/boot\\|start run=1.0.$run/{f=1} f" | awk -F'|' '$2 ~ /^[0-9]+$/ && !seen[$2]++' > $OUT/console.txt
echo "Wrote $OUT/console.txt and $HOST"
