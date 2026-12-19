#!/bin/sh
# Knowtail Deco · "Le Negroni", long cut (76 s), synthetic voice-over from voix2/.
# One command: fonts → events → picture → score and mix → master → subtitles and poster.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/out2}; mkdir -p "$OUT"
sh "$HERE/fonts.sh"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers 4 --out "$OUT/video.mp4"
.venv/bin/python "$HERE/mix2.py" "$HERE" "$OUT"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/knowtail-negroni-long.mp4" 24 2
node core/render/still.mjs "$HERE" 52.6 --size 1080x1920 --out "$OUT" --prefix poster_
mv "$OUT/poster_52.6.jpg" "$OUT/poster.jpg"
.venv/bin/python core/render/srt.py "$HERE/subs2.json" "$OUT/subtitles_fr.srt"
echo "→ $OUT/knowtail-negroni-long.mp4"
