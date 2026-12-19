#!/bin/sh
# Knowtail Deco demo · one command: fonts → events → picture → score and mix → master → subtitles and poster.
# OUT = where everything is written (default: ./out next to this script).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/out}; mkdir -p "$OUT"
sh "$HERE/fonts.sh"
[ -f "$HERE/voix/vo.wav" ] || ffmpeg -v error -y -i "$HERE/voix/vo-original.m4a" -ar 48000 -ac 1 "$HERE/voix/vo.wav"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers 4 --out "$OUT/video.mp4"
.venv/bin/python "$HERE/mix.py" "$HERE" "$OUT"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/knowtail-deco-demo.mp4" 24 2
node core/render/still.mjs "$HERE" 21.5 --size 1080x1920 --out "$OUT" --prefix poster_
mv "$OUT/poster_21.5.jpg" "$OUT/poster.jpg"
.venv/bin/python core/render/srt.py "$HERE/subs.json" "$OUT/subtitles_fr.srt"
echo "→ $OUT/knowtail-deco-demo.mp4"
