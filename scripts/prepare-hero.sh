#!/usr/bin/env bash
# Turn three clips into the hero films: muted, 8 seconds, 720px wide, web-friendly.
# Usage: scripts/prepare-hero.sh <clip> <start-seconds> <1|2|3>
#   1 = the dining room, 2 = food from the kitchen, 3 = guests enjoying it
# Example: scripts/prepare-hero.sh ~/Downloads/your-table-is-waiting.mp4 17.5 1
set -euo pipefail
in="$1"; start="$2"; n="$3"
out="$(dirname "$0")/../public/video/hero-$n.mp4"
ffmpeg -y -ss "$start" -i "$in" -t 8 -an -vf "scale=720:-2,fps=30" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart "$out"
echo "Saved $out"
