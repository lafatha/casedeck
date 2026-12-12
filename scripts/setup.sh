#!/usr/bin/env bash
# Installs casedeck's Node dependencies OUTSIDE the skill folder (default ~/.cache/casedeck)
# and prints the NODE_PATH to use. Safe to re-run; it skips work when already installed.
set -euo pipefail
DEPS="${CASEDECK_DEPS:-$HOME/.cache/casedeck}"
mkdir -p "$DEPS"
cd "$DEPS"
if node -e "for (const m of ['pptxgenjs','react','react-dom','react-icons/tb','sharp','jszip','xlsx']) require(require.resolve(m,{paths:['$DEPS']}))" >/dev/null 2>&1; then
  echo "deps ok"
else
  [ -f package.json ] || npm init -y >/dev/null
  npm install --silent pptxgenjs react react-dom react-icons sharp jszip xlsx >/dev/null
  echo "deps installed"
fi
echo "NODE_PATH=$DEPS/node_modules"
A3D="${CASEDECK_ASSETS3D:-$HOME/.cache/casedeck/assets3d}"
if [ -d "$A3D/256" ]; then echo "3d assets: $(ls "$A3D/256" | wc -l | tr -d ' ') rendered in $A3D" >&2
else echo "3d assets: none yet; render with scripts/gen_assets3d.py --budget <neurons> (see references/assets.md section 6)" >&2; fi
