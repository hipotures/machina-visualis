#!/usr/bin/env bash
# Copy the published data that the site draws from a checkout of hipotures/machina-mundi:
#   results/*/data/*.scheme.txt and results/*/data/schemes/*.scheme.txt -> data/bilinear/<paper>/ plus data/bilinear/index.json
#   results/*/data/*_xstar.txt, *.cert.txt -> data/bilinear/<paper>/ (certified, not explicit)
#   assets/<paper>/*.svg        -> figures/<paper>/ (figures made by that repository's generators)
# Usage: scripts/sync-conjectures.sh /path/to/machina-mundi
set -euo pipefail
src=${1:?usage: $0 /path/to/machina-mundi}
src=$(cd "$src" && pwd)
cd "$(dirname "$0")/.."
rm -rf -- data/bilinear
mkdir -p -- data/bilinear
first=1
{
  echo '['
  for f in "$src"/results/*/data/*.scheme.txt "$src"/results/*/data/schemes/*.scheme.txt; do
    [ -e "$f" ] || continue
    rel=${f#"$src"/results/}; paper=${rel%%/*}; src_rel=${rel#"$paper"/}
    mkdir -p -- "data/bilinear/$paper"
    cp -- "$f" "data/bilinear/$paper/"
    shape=$(sed -n 's/^shape=//p' "$f" | head -n1)
    rank=$(sed -n 's/^# rank=//p' "$f" | head -n1)
    [ -n "$rank" ] || rank=$(grep -cE '^[0-9]+:' "$f")
    field=$(sed -n 's/^# field=\([^ ]*\).*/\1/p' "$f" | head -n1)
    [ $first = 1 ] || echo ','
    first=0
    printf '{"paper":"%s","file":"%s","src":"%s","shape":"%s","rank":%d,"field":"%s"}' \
      "$paper" "$(basename "$f")" "$src_rel" "$shape" "$rank" "${field:-?}"
  done
  echo
  echo ']'
} > data/bilinear/index.json
# Data of certified decompositions without explicit coefficients (drawn by their own pages, not by the gallery)
for f in "$src"/results/*/data/*_xstar.txt "$src"/results/*/data/*.cert.txt; do
  [ -e "$f" ] || continue
  rel=${f#"$src"/results/}; paper=${rel%%/*}
  mkdir -p -- "data/bilinear/$paper"
  cp -- "$f" "data/bilinear/$paper/"
done
n=0
for d in "$src"/assets/*/; do
  paper=$(basename "$d")
  for s in "$d"*.svg; do
    [ -e "$s" ] || continue
    mkdir -p -- "figures/$paper"
    cp -- "$s" "figures/$paper/"
    n=$((n+1))
  done
done
echo "synced $(grep -c '"file"' data/bilinear/index.json) schemes and $n figures from $src ($(git -C "$src" rev-parse --short HEAD 2>/dev/null || echo 'no git'))"
