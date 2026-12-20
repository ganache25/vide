#!/bin/sh
# Knowtail Deco · « P*rnstar Martini » (93 s). Voice: voix/ (the ElevenLabs take, cut and placed in voix/starts.json).
# One command: fonts → events → picture → score and mix → master → subtitles and poster.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/out}; mkdir -p "$OUT"
sh "$HERE/fonts.sh"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers 4 --out "$OUT/video.mp4"
.venv/bin/python "$HERE/mix_pm.py" "$HERE" "$OUT"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/knowtail-pornstar-martini.mp4" 24 2
node core/render/still.mjs "$HERE" 14.5 --size 1080x1920 --out "$OUT" --prefix poster_
mv "$OUT/poster_14.5.jpg" "$OUT/poster.jpg"
.venv/bin/python core/render/srt.py "$HERE/subs.json" "$OUT/subtitles_fr.srt"
echo "→ $OUT/knowtail-pornstar-martini.mp4"
