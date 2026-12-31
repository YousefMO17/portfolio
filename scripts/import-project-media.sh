#!/usr/bin/env bash
# Copies real screenshots and the demo video from local clones of the project repositories into public/.
# Usage: scripts/import-project-media.sh /path/to/folder-with-clones   (needs ImageMagick)
# The folder must contain clones named `vaultora-cloud-storage` and `ATHAR`. Metadata is stripped.
set -euo pipefail
SRC="${1:?usage: scripts/import-project-media.sh /path/to/clones}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$ROOT/public/images/projects"
webp() { local w; w=$(identify -format '%w' "$1"); for t in 640 1280; do convert "$1" -strip -resize "$(( t < w ? t : w ))x>" -quality 80 -define webp:method=6 "$OUT/$2-$t.webp"; done; }
V="$SRC/vaultora-cloud-storage/docs"; A="$SRC/ATHAR/docs/screenshots"
webp "$V/images/resume.png" vaultora-resume
webp "$V/images/database-down.png" vaultora-database-down
webp "$A/overview.png" athar-overview
webp "$A/mission-control.png" athar-mission-control
webp "$A/ath-502/unknown-narrow-passage-cooperating.jpg" athar-exploration
webp "$A/ath-603/adaptive-high-live-frame.jpg" athar-adaptive
webp "$A/ath-402/semantic-observations-before-review.jpg" athar-semantic
webp "$A/ath-404/swiss-floor-12974-mode-a.jpg" athar-3d
webp "$A/network-monitoring.png" athar-network
# Demo video: already H.264; copied without metadata. The poster is the frame where the API is down.
ffmpeg -v error -y -i "$V/media/vaultora-02-demo.mp4" -map 0:v:0 -c copy -map_metadata -1 -movflags +faststart "$ROOT/public/media/vaultora-02-demo.mp4"
T="$(mktemp -d)"; ffmpeg -v error -y -ss 20 -i "$V/media/vaultora-02-demo.mp4" -frames:v 1 "$T/p.png"; webp "$T/p.png" vaultora-demo-poster; rm -rf "$T"
echo "Imported project media."
