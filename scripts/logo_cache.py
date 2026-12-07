#!/usr/bin/env python3
"""Look up logos and assets cached by earlier decks (get_asset.py --brand NAME --kind logo|mark|photo|screenshot).

Usage: python3 -I logo_cache.py list            all cached brands
       python3 -I logo_cache.py get <brand>     paths and sources for one brand (exit 1 if not cached)
Always look at a cached file again before using it, and still credit its original source in the source line.
"""
import json, os, re, sys
from pathlib import Path

IDX = Path(os.environ.get("CASEDECK_DEPS", Path.home() / ".cache" / "casedeck")) / "logos" / "logos.json"
data = json.loads(IDX.read_text()) if IDX.exists() else {}
if len(sys.argv) < 2 or sys.argv[1] not in ("list", "get"):
    sys.exit(__doc__)
if sys.argv[1] == "list":
    for k, v in sorted(data.items()):
        print(f"{k}: {', '.join(sorted(v))}")
    sys.exit(0)
slug = re.sub(r"[^a-z0-9]+", "-", " ".join(sys.argv[2:]).lower()).strip("-")
hit = data.get(slug)
if not hit or not all(Path(x["file"]).exists() for x in hit.values()):
    print(f"not cached: {slug}"); sys.exit(1)
for kind, x in hit.items():
    print(f"{kind}: {x['file']}  (source: {x['source']})")
