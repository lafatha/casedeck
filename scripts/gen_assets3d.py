#!/usr/bin/env python3
"""Render the 3D asset library in references/assets3d.json with Cloudflare Workers AI.

Credentials come from the environment or from ~/.config/casedeck/cloudflare.env:
    CF_ACCOUNT_ID=...   CF_API_TOKEN=...   (token needs only "Workers AI" permission)

Output (outside the skill folder):
    ~/.cache/casedeck/assets3d/raw/<name>.jpg        the model output, 512x512
    ~/.cache/casedeck/assets3d/{512,256,128}/<name>.png   white removed, trimmed, square

Usage:
    python3 scripts/gen_assets3d.py                 # everything still missing
    python3 scripts/gen_assets3d.py --only lightbulb,coins
    python3 scripts/gen_assets3d.py --limit 20      # first 20 missing
    python3 scripts/gen_assets3d.py --reprocess     # redo background removal from raw/
    python3 scripts/gen_assets3d.py --sheet out.png # contact sheet of what exists

Cost, measured on the Workers AI dashboard: one 512x512 FLUX.2 klein 4B image is about 95 neurons,
so the free 10,000 neurons a day cover roughly 100 images. Always pass --budget (neurons left today,
read from the dashboard) so a run stops before the allowance. Smaller renders are not cheaper per image:
render 512 once and downscale to 256 and 128 locally.
"""
import argparse, base64, io, json, os, sys, time, uuid, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SK = Path(__file__).resolve().parent.parent
MANIFEST = SK / "references" / "assets3d.json"
OUT = Path(os.environ.get("CASEDECK_ASSETS3D", Path.home() / ".cache" / "casedeck" / "assets3d"))
SIZES = (512, 256, 128)
NEURONS = 95  # measured on the dashboard: one 512x512 FLUX.2 klein 4B image costs about 95 neurons


def creds():
    env = {}
    f = Path.home() / ".config" / "casedeck" / "cloudflare.env"
    if f.exists():
        for line in f.read_text().splitlines():
            if "=" in line:
                k, v = line.strip().split("=", 1)
                env[k] = v
    acc = os.environ.get("CF_ACCOUNT_ID") or env.get("CF_ACCOUNT_ID")
    tok = os.environ.get("CF_API_TOKEN") or env.get("CF_API_TOKEN")
    if not acc or not tok:
        sys.exit("Missing CF_ACCOUNT_ID / CF_API_TOKEN (env or ~/.config/casedeck/cloudflare.env)")
    return acc, tok


def multipart(fields):
    b = uuid.uuid4().hex
    body = b"".join(
        f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()
    ) + f"--{b}--\r\n".encode()
    return body, f"multipart/form-data; boundary={b}"


def render(acc, tok, model, prompt, size, tries=4):
    url = f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/{model}"
    body, ctype = multipart({"prompt": prompt, "width": size, "height": size})
    for i in range(tries):
        req = urllib.request.Request(url, data=body, method="POST",
                                     headers={"Authorization": f"Bearer {tok}", "Content-Type": ctype})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                d = json.load(r)
            return base64.b64decode(d["result"]["image"])
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1:
                time.sleep(5 * (i + 1)); continue
            raise RuntimeError(f"HTTP {e.code}: {msg}")
        except (urllib.error.URLError, TimeoutError) as e:
            if i < tries - 1:
                time.sleep(5 * (i + 1)); continue
            raise RuntimeError(str(e))


def cutout(img, thresh=52):
    """Remove the white studio background by flood-filling from the border, then soften the edge."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    key = (255, 0, 254)
    seeds = [(x, y) for x in range(0, w, 16) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 16) for x in (0, w - 1)]
    for sx, sy in seeds:
        p = rgb.getpixel((sx, sy))
        if p != key and min(p) > 200:
            ImageDraw.floodfill(rgb, (sx, sy), key, thresh=thresh)
    mask = Image.new("L", (w, h), 0)
    mp = mask.load(); rp = rgb.getpixel
    for y in range(h):
        for x in range(w):
            if rp((x, y)) != key:
                mp[x, y] = 255
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = img.convert("RGBA"); out.putalpha(mask)
    return out


def square(img, pad=0.06):
    bb = img.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()
    if bb:
        img = img.crop(bb)
    side = int(max(img.size) * (1 + 2 * pad))
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2), img)
    return canvas


def process(name):
    raw = OUT / "raw" / f"{name}.jpg"
    sq = square(cutout(Image.open(raw)))
    for s in SIZES:
        (OUT / str(s)).mkdir(parents=True, exist_ok=True)
        sq.resize((s, s), Image.LANCZOS).save(OUT / str(s) / f"{name}.png", optimize=True)


def sheet(path, names):
    cell = 128
    cols = 16
    rows = (len(names) + cols - 1) // cols
    s = Image.new("RGB", (cols * cell, rows * (cell + 14)), (238, 238, 238))
    d = ImageDraw.Draw(s)
    for i, n in enumerate(names):
        f = OUT / "128" / f"{n}.png"
        x, y = (i % cols) * cell, (i // cols) * (cell + 14)
        if f.exists():
            im = Image.open(f); s.paste(im, (x, y), im)
        d.text((x + 3, y + cell), n[:20], fill=(60, 60, 60))
    s.save(path)
    print("sheet ->", path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated names")
    ap.add_argument("--limit", type=int)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--budget", type=int, help="neurons this run may spend (about 95 per image, measured); check today's use in the dashboard first")
    ap.add_argument("--force", action="store_true", help="re-render even if raw exists")
    ap.add_argument("--reprocess", action="store_true", help="only redo cut-outs from raw/")
    ap.add_argument("--sheet", help="write a contact sheet PNG and exit")
    a = ap.parse_args()

    m = json.loads(MANIFEST.read_text(encoding="utf-8"))
    items = m["items"]
    if a.only:
        want = set(a.only.split(","))
        items = [i for i in items if i[0] in want]
    names = [i[0] for i in items]
    (OUT / "raw").mkdir(parents=True, exist_ok=True)

    if a.sheet:
        return sheet(a.sheet, names)
    if a.reprocess:
        for n in names:
            if (OUT / "raw" / f"{n}.jpg").exists():
                process(n)
        return print("reprocessed", len(names))

    todo = [i for i in items if a.force or not (OUT / "raw" / f"{i[0]}.jpg").exists()]
    if a.limit:
        todo = todo[: a.limit]
    if a.budget:  # hard stop so the free daily allowance (10,000 neurons) is never crossed
        todo = todo[: max(0, a.budget // NEURONS)]
    print(f"{len(todo)} to render with {m['model']} at {m['size']}px (about {len(todo) * NEURONS} neurons)")
    acc, tok = creds()

    def job(it):
        name, style, subject = it[0], it[1], it[2]
        prompt = f"{subject}. {m['styles'][style]}"
        try:
            data = render(acc, tok, m["model"], prompt, m["size"])
            (OUT / "raw" / f"{name}.jpg").write_bytes(data)
            process(name)
            return name, None
        except Exception as e:
            return name, str(e)

    fails = []
    with ThreadPoolExecutor(a.workers) as ex:
        for k, (name, err) in enumerate(ex.map(job, todo), 1):
            print(f"[{k}/{len(todo)}] {name}" + (f"  FAIL {err}" if err else ""), flush=True)
            if err:
                fails.append(name)
    print(f"done, {len(todo) - len(fails)} ok, {len(fails)} failed" + (": " + ",".join(fails) if fails else ""))
    print("output:", OUT)


if __name__ == "__main__":
    main()
