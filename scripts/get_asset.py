#!/usr/bin/env python3
"""Fetch an image asset, remove its background, trim it, and save a transparent PNG.

Usage (run with python3 -I; write output OUTSIDE the skill folder):
  python3 -I get_asset.py <url-or-local-path> <out.png> [--mode auto|flat|photo|keep] [--tolerance 28] [--max 1200]

Modes
  auto  (default) A uniform border (logo, icon, product on white) gets flood-fill. Anything else is treated as a photo.
  flat  Flood-fill from the border. Fast and crisp for flat backgrounds.
  photo Subject cut-out: `rembg` if installed, else macOS Vision subject lift (macOS 14+), else it fails.
  keep  Download, convert and trim only. Use it for screenshots and photos that should stay rectangular.
SVG input is rasterized automatically (sharp from setup.sh, else macOS qlmanage).
A flood-fill that would leave only a white mark (white logo on a coloured tile) keeps the tile instead.
Prints: <out> <w>x<h> background: <method>. Always look at the result before using it.
Helper binaries and caches go to ~/.cache/casedeck, never into the skill folder.
"""
import argparse, hashlib, io, json, os, re, shutil, subprocess, sys, tempfile, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
HERE = Path(__file__).resolve().parent
CACHE = Path(os.environ.get("CASEDECK_DEPS", Path.home() / ".cache" / "casedeck"))


# ------------------------------------------------------------------ load
def fetch(url: str) -> bytes:
    """Downloads are cached by URL in ~/.cache/casedeck/assets/raw, so a logo used before is not fetched again."""
    raw = CACHE / "assets" / "raw" / hashlib.sha1(url.encode()).hexdigest()
    if raw.exists() and raw.stat().st_size > 0:
        return raw.read_bytes()
    data = _download(url)
    raw.parent.mkdir(parents=True, exist_ok=True)
    raw.write_bytes(data)
    return data


def _download(url: str) -> bytes:
    try:  # system curl uses the OS certificate store (python.org builds often lack one)
        return subprocess.run(["curl", "-fsSL", "--max-time", "40", "--max-filesize", str(25 * 1024 * 1024),
                               "-A", UA, "-H", "Accept: image/*,*/*;q=0.8", url], check=True, capture_output=True).stdout
    except (FileNotFoundError, subprocess.CalledProcessError) as e:
        err = (getattr(e, "stderr", b"") or b"").decode(errors="ignore").strip()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*,*/*;q=0.8"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read(25 * 1024 * 1024)
        except Exception as e2:
            sys.exit(f"Download failed ({err or e2}). Retry in a moment (rate limit) or use another image URL.")


def rasterize_svg(data: bytes, width: int = 1600) -> bytes:
    """SVG logos (Wikimedia, Simple Icons, logo sites) -> PNG with sharp from casedeck's Node deps (setup.sh), else macOS qlmanage."""
    with tempfile.TemporaryDirectory() as td:
        src, out = Path(td) / "in.svg", Path(td) / "out.png"
        src.write_bytes(data)
        nm = CACHE / "node_modules"
        if (nm / "sharp").exists():
            js = ("const s=require('sharp');const [i,o,w]=process.argv.slice(1);"
                  "s(i,{density:300}).resize({width:+w,withoutEnlargement:false}).png().toFile(o).catch(e=>{console.error(e.message);process.exit(1)})")
            r = subprocess.run(["node", "-e", js, str(src), str(out), str(width)], capture_output=True, env={**os.environ, "NODE_PATH": str(nm)})
            if r.returncode == 0 and out.exists():
                return out.read_bytes()
        if sys.platform == "darwin":
            r = subprocess.run(["qlmanage", "-t", "-s", str(width), "-o", td, str(src)], capture_output=True)
            ql = Path(td) / "in.svg.png"
            if ql.exists():
                return ql.read_bytes()
    sys.exit("Could not rasterize the SVG: run scripts/setup.sh first (installs sharp), or pick a PNG URL.")


def mostly_white(img) -> bool:
    """True when the visible pixels are nearly all white: a white logo whose coloured background was just removed."""
    small = img.copy(); small.thumbnail((200, 200))
    vis = [p for p in pixels(small) if p[3] > 128]
    if not vis:
        return True
    return sum(1 for p in vis if min(p[:3]) > 225) > 0.8 * len(vis)


def load(src: str) -> Image.Image:
    data = fetch(src) if src.startswith(("http://", "https://")) else Path(src).read_bytes()
    if data[:5] == b"<?xml" or b"<svg" in data[:1024]:
        data = rasterize_svg(data)
    try:
        img = Image.open(io.BytesIO(data)); img.load()
    except Exception as e:
        sys.exit(f"Not an image ({e}). Open the result page and copy the DIRECT image URL "
                 "(Wikimedia: https://commons.wikimedia.org/wiki/Special:FilePath/<File_name>?width=1000).")
    return img.convert("RGBA")


# ------------------------------------------------------------------ background analysis
def pixels(img):
    """All pixel values (Pillow 12+ renamed getdata to get_flattened_data)."""
    f = getattr(img, "get_flattened_data", None)
    return list(f() if f else img.getdata())


def border_pixels(rgb):
    w, h = rgb.size
    return [rgb.getpixel((x, 0)) for x in range(w)] + [rgb.getpixel((x, h - 1)) for x in range(w)] + \
           [rgb.getpixel((0, y)) for y in range(h)] + [rgb.getpixel((w - 1, y)) for y in range(h)]


def dominant(pixels):
    buckets = {}
    for p in pixels:
        k = tuple(c // 16 for c in p[:3]); buckets[k] = buckets.get(k, 0) + 1
    k = max(buckets, key=buckets.get)
    return k, buckets[k] / len(pixels)


def already_transparent(img):
    a = img.getchannel("A")
    return a.getextrema()[0] < 20 and sum(1 for v in pixels(a) if v < 20) > 0.05 * img.width * img.height


# ------------------------------------------------------------------ removers
def remove_flat(img, tol):
    w, h = img.size
    rgb = img.convert("RGB")
    dom, _ = dominant(border_pixels(rgb))
    near = lambda p: all(abs(p[i] // 16 - dom[i]) <= 1 for i in range(3))
    work, marker = rgb.copy(), (1, 254, 3)
    step = max(1, min(w, h) // 60)
    seeds = [(x, 0) for x in range(0, w, step)] + [(x, h - 1) for x in range(0, w, step)] + \
            [(0, y) for y in range(0, h, step)] + [(w - 1, y) for y in range(0, h, step)]
    for s in seeds:
        if work.getpixel(s) != marker and near(work.getpixel(s)):
            ImageDraw.floodfill(work, s, marker, thresh=tol)
    mask = Image.new("L", (w, h), 255)
    mp, px = mask.load(), work.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == marker:
                mp[x, y] = 0
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    out = img.copy()
    out.putalpha(Image.composite(mask, Image.new("L", (w, h), 0), img.getchannel("A")))
    return out


def remove_rembg(img):
    try:
        from rembg import remove  # type: ignore
    except ImportError:
        return None
    return remove(img)


def remove_vision(img):
    if sys.platform != "darwin":
        return None
    binp = CACHE / "bin" / "lift_subject"
    src = HERE / "lift_subject.swift"
    if not binp.exists() or binp.stat().st_mtime < src.stat().st_mtime:
        binp.parent.mkdir(parents=True, exist_ok=True)
        r = subprocess.run(["swiftc", "-O", "-o", str(binp), str(src)], capture_output=True)
        if r.returncode:
            print("Vision helper build failed:", r.stderr.decode(errors="ignore")[:300], file=sys.stderr)
            return None
    with tempfile.TemporaryDirectory() as td:
        i, o = Path(td) / "in.png", Path(td) / "out.png"
        img.save(i)
        r = subprocess.run([str(binp), str(i), str(o)], capture_output=True)
        if r.returncode == 2:
            print("Vision found no clear subject in this image.", file=sys.stderr)
            return None
        if r.returncode or not o.exists():
            return None
        return Image.open(o).convert("RGBA")


def remove_photo(img):
    for name, fn in (("rembg", remove_rembg), ("macOS Vision", remove_vision)):
        out = fn(img)
        if out is not None:
            return out, name
    sys.exit("No photo cut-out available (install rembg: pip install rembg, or use macOS 14+). "
             "Pick an image on a plain background and use --mode flat.")


def trim(img, pad=6):
    bbox = img.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--mode", choices=["auto", "flat", "photo", "keep"], default="auto")
    ap.add_argument("--tolerance", type=int, default=28)
    ap.add_argument("--max", type=int, default=1200, help="longest side in px")
    ap.add_argument("--brand", help="register the result in the logo cache under this brand name (see logo_cache.py)")
    ap.add_argument("--kind", default="logo", choices=["logo", "mark", "photo", "screenshot"], help="what the asset is, stored with --brand")
    a = ap.parse_args()
    if Path(a.out).resolve().is_relative_to(HERE.parent):
        sys.exit("Refusing to write inside the skill folder; write to the scratchpad or the user's folder.")

    img = load(a.src)
    img.thumbnail((a.max * 2, a.max * 2))  # keep processing fast on huge images
    mode, method = a.mode, "kept"
    if mode == "auto":
        if already_transparent(img):
            mode = "keep"; method = "already transparent"
        else:
            _, share = dominant(border_pixels(img.convert("RGB")))
            mode = "flat" if share >= 0.6 else "photo"
    if mode == "flat":
        cut = remove_flat(img, a.tolerance)
        if mostly_white(cut):  # white mark on a coloured tile (e.g. a monogram on a green square): keep the tile, or it vanishes on white slides
            method = "kept (white logo on coloured background; flood-fill would make it invisible)"
        else:
            img, method = cut, "flood-fill"
    elif mode == "photo":
        img, method = remove_photo(img)
    img = trim(img)
    img.thumbnail((a.max, a.max))
    img.save(a.out, "PNG")
    print(f"{a.out}  {img.width}x{img.height}  background: {method}")
    if a.brand:
        register(a.brand, a.kind, Path(a.out), a.src)


def register(brand, kind, path, src):
    """Keep a copy in ~/.cache/casedeck/logos/<brand>-<kind>.png and index it in logos.json for later decks."""
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-")
    d = CACHE / "logos"; d.mkdir(parents=True, exist_ok=True)
    dest = d / f"{slug}-{kind}.png"
    shutil.copyfile(path, dest)
    idx = d / "logos.json"
    data = json.loads(idx.read_text()) if idx.exists() else {}
    data.setdefault(slug, {})[kind] = {"file": str(dest), "source": src}
    idx.write_text(json.dumps(data, indent=1))
    print(f"cached as {dest}")


if __name__ == "__main__":
    main()
