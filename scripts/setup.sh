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
