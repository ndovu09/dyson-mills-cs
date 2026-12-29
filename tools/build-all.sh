#!/bin/sh
# Build WordPress import files (WXR) for Years 2-6 from this repository.
# Usage:  SITE_URL=https://your-school.example/computing/ sh tools/build-all.sh [output-folder]
# Needs Node.js 18+ and Python 3. Nothing is downloaded or sent anywhere.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
export DMCS_ROOT="$ROOT/"
OUT=${1:-"$ROOT/out"}
[ -n "$SITE_URL" ] || echo "SITE_URL not set: links will point to https://ndovu.org.uk/cs/ (the original site)."
python3 "$ROOT/games/make.py" >/dev/null
node "$ROOT/y2/build/build.js" "$OUT/year2" >/dev/null
for y in 3 4 5 6; do node "$ROOT/y2/build/buildyear.js" "$ROOT/yb/y$y/config.js" "$OUT/year$y" >/dev/null; done
echo "Import files:"; ls "$OUT"/year*/year*-import.xml
