#!/usr/bin/env bash
# Snapshot tests for the block library: builds the gallery (v1-v2 blocks) and tests/blocks-spec.js (v3-v6 blocks, styles),
# runs qa.js on each deck, renders them and compares every slide with tests/baseline/.
# Usage: tests/run.sh            compare against the baseline (exit 1 on a difference)
#        tests/run.sh --update   accept the current renders as the new baseline (after checking them by eye)
# Run it after every change to scripts/casedeck.js. Needs Keynote (macOS) or LibreOffice for rendering.
set -euo pipefail
SK="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${CASEDECK_TEST_OUT:-${TMPDIR:-/tmp}/casedeck-tests}"
NP=$("$SK/scripts/setup.sh" | tail -1 | cut -d= -f2)
export CASEDECK="$SK" NODE_PATH="$NP"
rm -rf "$OUT"; mkdir -p "$OUT"
cp "$SK/templates/gallery-spec.js" "$OUT/gallery-spec.js"
node "$OUT/gallery-spec.js" "$OUT/gallery.pptx" >/dev/null
node "$SK/tests/blocks-spec.js" "$OUT" >/dev/null
status=0
for d in gallery blocks styles; do
  echo "== qa $d"; node "$SK/scripts/qa.js" "$OUT/$d.pptx" --no-density | tail -1 || status=1
  "$SK/scripts/render.sh" "$OUT/$d.pptx" "$OUT/img-$d" >/dev/null
  for f in "$OUT/img-$d"/*.png; do mv "$f" "$OUT/img-$d/$d-$(basename "$f" | grep -o '[0-9]\{3\}').png"; done
done
mkdir -p "$OUT/all"; cp "$OUT"/img-*/*.png "$OUT/all/"
if [ "${1:-}" = "--update" ]; then
  rm -rf "$SK/tests/baseline"; mkdir -p "$SK/tests/baseline"; cp "$OUT/all/"*.png "$SK/tests/baseline/"
  echo "baseline updated: $(ls "$SK/tests/baseline" | wc -l | tr -d ' ') slides"
  exit $status
fi
echo "== snapshot compare"
node "$SK/tests/compare.js" "$OUT/all" "$SK/tests/baseline" || status=1
echo "renders: $OUT/all"
exit $status
