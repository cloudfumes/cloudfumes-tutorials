#!/usr/bin/env bash
# Free layout check without a voice key: one picture per spoken line -> ai-series/out/sheet-*.jpg. Needs Node 22, ffmpeg, Chrome.
#   cd video && npm ci && cd ..        (once)
#   bash ai-series/authoring/stills.sh ai-series/course/example/episode.json
set -euo pipefail
cd "$(dirname "$0")/../.."; S=$(realpath "$1"); SLUG=$(node -p "require('$S').slug"); O=$PWD/ai-series/out; mkdir -p "$O"; rm -f "$O"/*.jpg
cd video; MOCK=1 PROPS_ONLY=1 node make.mjs "$S" | tail -12
F=$(node -p "const p=JSON.parse(require('fs').readFileSync('out/$SLUG.props.json'));p.shots.flatMap(s=>s.cues.map((c,i)=>s.from+((s.cues[i+1]||{at:s.frames}).at)-4)).join(',')")
MOCK=1 STILLS=$F CHROME_PATH=${CHROME_PATH:-/usr/bin/google-chrome} node make.mjs "$S" >/dev/null
i=0; for f in ${F//,/ }; do cp "out/still-$f.jpg" "$O/$(printf %03d $i).jpg"; i=$((i+1)); done
ffmpeg -y -loglevel error -i "$O/%03d.jpg" -vf "scale=640:-2,tile=3x5" "$O/sheet-%d.jpg"; ls "$O"/sheet-*
