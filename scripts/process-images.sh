#!/usr/bin/env bash
# Builds optimized, metadata-free WebP copies of the approved source images.
# Originals are never modified. Usage:
#   scripts/process-images.sh /path/to/private/data
# Requires ImageMagick (convert) with WebP support and poppler (pdftoppm) for PDF certificates.
set -euo pipefail

DATA="${1:?usage: scripts/process-images.sh /path/to/data}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/images"
LEGACY="$ROOT/legacy-v2/assets"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# webp SRC DEST_BASENAME [WIDTHS...]
# Writes DEST-<w>.webp for each width (never upscales), stripping all metadata (EXIF/GPS).
webp() {
  local src="$1" dest="$2"; shift 2
  local widths=("${@:-640 1280}")
  local srcw
  srcw=$(identify -format '%w' "$src[0]")
  mkdir -p "$(dirname "$dest")"
  for w in ${widths[@]}; do
    local tw=$(( w < srcw ? w : srcw ))
    convert "$src[0]" -auto-orient -strip -resize "${tw}x>" -quality 80 -define webp:method=6 "${dest}-${w}.webp"
  done
}

# Profile
# The plaque lists student ID numbers: blur that band before publishing.
convert "$DATA/photos for me/5834715756430562059.jpg" -auto-orient \( +clone -crop 215x140+300+1062 -blur 0x5 \) -geometry +300+1062 -composite "$TMP/portrait-award.png"
webp "$TMP/portrait-award.png" "$OUT/profile/portrait-award" 640 1024
webp "$DATA/photos for me/5834715756430562053.jpg" "$OUT/profile/portrait-evening" 640 730
# Hero portrait (Dec 2026, supplied by the owner): zoomed 4:5 crop around the head and torso.
convert "$DATA/photos for me/portrait-night-dec2026.jpg" -strip -crop 600x750+180+360 +repage "$TMP/portrait-night.png"
webp "$TMP/portrait-night.png" "$OUT/profile/portrait-night" 480 680

# NASA Space Apps 2026 — Red Planet Lab
webp "$DATA/nasa hackthon/1794894644920.jpeg" "$OUT/competitions/nasa/mola-terrain-render"
webp "$DATA/nasa hackthon/1794894645751.jpeg" "$OUT/competitions/nasa/team-selfie"
webp "$DATA/nasa hackthon/1794894648398.jpeg" "$OUT/competitions/nasa/galactic-problem-solver-certificate"
webp "$DATA/nasa hackthon/1794894651039.jpeg" "$OUT/competitions/nasa/red-planet-lab-interface"

# IEEE IC-SIT 2026 — MENAWAR
I="$DATA/ieee competition"
webp "$I/1782923469895.jpeg" "$OUT/competitions/ieee/menawar-app-greenhouse" 480
webp "$I/1782923470780.jpeg" "$OUT/competitions/ieee/menawar-poster"
webp "$I/1782923471540.jpeg" "$OUT/competitions/ieee/menawar-app-tracker-control" 480
webp "$I/1782923477494.jpeg" "$OUT/competitions/ieee/menawar-ai-diagnostics-dashboard"
webp "$I/1782923482647.jpeg" "$OUT/competitions/ieee/menawar-thingspeak-telemetry"
webp "$I/1782923485483.jpeg" "$OUT/competitions/ieee/menawar-wireshark-capture"
webp "$I/1782923488879.jpeg" "$OUT/competitions/ieee/menawar-prototype-hardware"
webp "$I/1785001377769.jpeg" "$OUT/competitions/ieee/award-team-photo"

# DEPI Intelligent Traffic Management Dashboard (screenshots from the previous site)
# The old file names did not match their content. Browser bars are cropped because one shows a server address.
webp "$LEGACY/depi-docker.jpeg" "$OUT/projects/traffic-docker"
webp "$LEGACY/depi-architecture.jpeg" "$OUT/projects/traffic-architecture"
webp "$LEGACY/depi-actions.jpeg" "$OUT/projects/traffic-pods"
T="$(mktemp -d)"
convert "$LEGACY/depi-grafana.jpeg" -gravity north -chop 0x5.4% "$T/app.png" && webp "$T/app.png" "$OUT/projects/traffic-app"
convert "$LEGACY/depi-dashboard.jpeg" -gravity north -chop 0x6% "$T/pipeline.png" && webp "$T/pipeline.png" "$OUT/projects/traffic-pipeline"
rm -rf "$T"

# Credentials (photographed / scanned certificates)
C="$DATA/certificates"
webp "$C/1753877357728.jpeg" "$OUT/credentials/cisco-ccna-itn" 480 960
webp "$C/1753877319648.jpeg" "$OUT/credentials/cisco-ccna-srwe" 480 960
webp "$C/1753877388087.jpeg" "$OUT/credentials/cisco-ccna-ensa" 480 960
webp "$C/1755866357593.jpeg" "$OUT/credentials/netova-2g" 480 960
webp "$C/1755866405007.jpeg" "$OUT/credentials/netova-3g" 480 960
webp "$C/1758013781104.jpeg" "$OUT/credentials/netova-4g" 480 960
webp "$C/1758013829994.jpeg" "$OUT/credentials/netova-5g" 480 960
webp "$C/1785697537135.jpeg" "$OUT/credentials/cib-generative-ai" 480 960
webp "$C/1786960900416.jpeg" "$OUT/credentials/ezz-steel-internship" 480 960
webp "$C/1789901463699.jpeg" "$OUT/credentials/depi-devops" 480 960
webp "$C/1791444687287.jpeg" "$OUT/credentials/depi-business-english" 480 960
webp "$I/1788175151866.jpeg" "$OUT/credentials/ieee-ic-sit-2026" 480 960
webp "$DATA/nasa hackthon/1794894648398.jpeg" "$OUT/credentials/nasa-space-apps-2026" 480 960

# DolfinED course-completion PDFs: render page 1, then mask the certificate ID strip
# (top band) before publishing.
dolfin() {
  local pdf="$1" name="$2"
  pdftoppm -r 110 -png -f 1 -l 1 -singlefile "$pdf" "$TMP/$name"
  local h w
  w=$(identify -format '%w' "$TMP/$name.png"); h=$(identify -format '%h' "$TMP/$name.png")
  convert "$TMP/$name.png" -fill white -draw "rectangle $((w*45/100)),0 $w,$((h*15/100))" "$TMP/$name-masked.png"
  webp "$TMP/$name-masked.png" "$OUT/credentials/$name" 480 960
}
dolfin "$C/_Youssef Mustafa__ - 2026-11-21.pdf"     dolfined-rhcsa-admin-1
dolfin "$C/_Youssef Mustafa__ - 2026-11-21 (3).pdf" dolfined-rhcsa-admin-2
dolfin "$C/_Youssef Mustafa__ - 2026-11-21 (4).pdf" dolfined-linux-bootcamp
dolfin "$C/_Youssef Mustafa__ - 2026-11-21 (5).pdf" dolfined-bash-scripting
dolfin "$C/_Youssef Mustafa__ - 2026-11-21 (1).pdf" dolfined-aws-core-services
dolfin "$C/_Youssef Mustafa__ - 2026-11-21 (2).pdf" dolfined-aws-python-automation

echo "Done. Images written to $OUT"
