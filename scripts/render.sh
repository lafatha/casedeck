#!/usr/bin/env bash
# Renders every slide of a .pptx to PNG for visual QA.
# Usage: render.sh /abs/path/deck.pptx /abs/path/outdir
# Uses Keynote on macOS, PowerPoint on Windows; falls back to LibreOffice + pdftoppm when available.
set -euo pipefail
DECK="$1"; OUT="$2"
rm -rf "$OUT"; mkdir -p "$OUT"
if [ -d /Applications/Keynote.app ]; then
  osascript <<EOF
tell application "Keynote"
  set d to open POSIX file "$DECK"
  export d to POSIX file "$OUT" as slide images with properties {image format:PNG, skipped slides:false}
  close d saving no
end tell
EOF
elif command -v powershell.exe >/dev/null && powershell.exe -NoProfile -Command "New-Object -ComObject PowerPoint.Application | Out-Null" >/dev/null 2>&1; then
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)/render_win.ps1" "$DECK" "$OUT" >/dev/null
elif command -v soffice >/dev/null && command -v pdftoppm >/dev/null; then
  soffice --headless --convert-to pdf --outdir "$OUT" "$DECK" >/dev/null
  pdftoppm -png -r 110 "$OUT"/*.pdf "$OUT/slide"
else
  echo "No renderer found (need Keynote, or LibreOffice + poppler)." >&2; exit 1
fi
ls -1 "$OUT"/*.png
