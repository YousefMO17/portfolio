#!/usr/bin/env bash
# Copies real screenshots from a local clone of ATHAR into public/.
# Usage: scripts/import-project-media.sh /path/to/folder-with-clone   (needs ImageMagick)
# The folder must contain a clone named `ATHAR`. Metadata is stripped.
set -euo pipefail
SRC="${1:?usage: scripts/import-project-media.sh /path/to/clones}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$ROOT/public/images/projects"
webp() { local w; w=$(identify -format '%w' "$1"); for t in 640 1280; do convert "$1" -strip -resize "$(( t < w ? t : w ))x>" -quality 80 -define webp:method=6 "$OUT/$2-$t.webp"; done; }
A="$SRC/ATHAR/docs/screenshots"
webp "$A/overview.png" athar-overview
webp "$A/mission-control.png" athar-mission-control
webp "$A/ath-502/unknown-narrow-passage-cooperating.jpg" athar-exploration
webp "$A/ath-603/adaptive-high-live-frame.jpg" athar-adaptive
webp "$A/ath-402/semantic-observations-before-review.jpg" athar-semantic
webp "$A/ath-404/swiss-floor-12974-mode-a.jpg" athar-3d
webp "$A/network-monitoring.png" athar-network
echo "Imported project media."
