#!/usr/bin/env bash
# Packs the probe into a sideloadable zip (the zip is a build artifact, do not commit it).
set -euo pipefail
cd "$(dirname "$0")"
rm -f string-functions-probe.zip
zip -r string-functions-probe.zip manifest source -x '*.DS_Store'
echo "Created $(pwd)/string-functions-probe.zip"
