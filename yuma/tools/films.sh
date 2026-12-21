#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
clang++ -std=c++17 -O3 tools/yarn-film.cpp -o "$work/render"
names=(heart needles hook bloom)
for i in 0 1 2 3; do
  if [[ -n "${1:-}" && "$1" != "${names[$i]}" ]]; then continue; fi
  dest="dist/assets/film-${names[$i]}"
  "$work/render" "$i" 150 | ffmpeg -nostdin -loglevel error -f rawvideo -pixel_format rgb24 -video_size 960x600 -framerate 30 -i - -an -c:v libx264 -threads 4 -pix_fmt yuv420p -crf 17 -movflags +faststart -y "$work/video.mp4"
  ffmpeg -nostdin -loglevel error -ss 4.25 -i "$work/video.mp4" -frames:v 1 -q:v 2 -y "$work/poster.jpg"
  mv "$work/video.mp4" "$dest.mp4"
  mv "$work/poster.jpg" "$dest.jpg"
done
