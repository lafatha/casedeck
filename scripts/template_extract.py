#!/usr/bin/env python3
"""Read a client template (.potx/.pptx) or a reference deck and write a brand kit JSON for createDeck({ brand }).

Usage (run with python3 -I; write OUTSIDE the skill folder):
  python3 -I template_extract.py <template.potx|.pptx> <out_dir>
Writes <out_dir>/brand.json and, when the master holds a picture, <out_dir>/brand-logo.png (largest master/layout image).

brand.json: {"name", "palette": {"main", "light", "deep", "tint"}, "accents": [...], "font", "headFont", "logo"}
- main = the first theme accent that is neither near-white nor near-black
- font = the theme's body (minor) Latin font, headFont = heading (major) font
What it does NOT do: copy the template's master slides, backgrounds or placeholders. casedeck keeps its own layout and
applies the template's colours, font and logo. Say so to the user when you use it.
"""
import json, re, sys, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent


def lum(h):
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def mix(h, t):
    c = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    c = [round(v + (255 - v) * t) if t >= 0 else round(v * (1 + t)) for v in c]
    return "".join(f"{v:02X}" for v in c)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    if out.resolve().is_relative_to(HERE.parent):
        sys.exit("Refusing to write inside the skill folder.")
    out.mkdir(parents=True, exist_ok=True)
    z = zipfile.ZipFile(src)
    themes = sorted(n for n in z.namelist() if re.match(r"ppt/theme/theme\d+\.xml$", n))
    if not themes:
        sys.exit("No theme found: is this a .pptx/.potx file?")
    xml = z.read(themes[0]).decode("utf8", "ignore")
    accents = []
    for i in range(1, 7):
        m = re.search(rf"<a:accent{i}>.*?(?:srgbClr val=\"([0-9A-Fa-f]{{6}})\"|lastClr=\"([0-9A-Fa-f]{{6}})\")", xml, re.S)
        if m:
            accents.append((m.group(1) or m.group(2)).upper())
    main_c = next((a for a in accents if 40 < lum(a) < 215), accents[0] if accents else "C8102E")
    font = re.search(r"<a:minorFont>\s*<a:latin typeface=\"([^\"]*)\"", xml)
    head = re.search(r"<a:majorFont>\s*<a:latin typeface=\"([^\"]*)\"", xml)
    kit = {
        "name": src.stem,
        "palette": {"main": main_c, "light": mix(main_c, 0.18), "deep": mix(main_c, -0.45), "tint": mix(main_c, 0.9)},
        "accents": accents,
        "font": (font.group(1) if font and font.group(1) else "Arial"),
        "headFont": (head.group(1) if head and head.group(1) else "Arial"),
        "logo": None,
    }
    # logo: largest picture referenced by a slide master or layout
    pics = []
    for rel in (n for n in z.namelist() if re.match(r"ppt/slide(Master|Layout)s/_rels/.*\.rels$", n)):
        for t in re.findall(r'Target="\.\./media/([^"]+)"', z.read(rel).decode("utf8", "ignore")):
            pics.append("ppt/media/" + t)
    pics = [p for p in set(pics) if p in z.namelist() and p.lower().endswith((".png", ".jpg", ".jpeg"))]
    if pics:
        best = max(pics, key=lambda p: z.getinfo(p).file_size)
        dest = out / ("brand-logo" + Path(best).suffix.lower())
        dest.write_bytes(z.read(best))
        kit["logo"] = str(dest)
    (out / "brand.json").write_text(json.dumps(kit, indent=1))
    print(json.dumps(kit, indent=1))
    if kit["font"] not in ("Arial", "Helvetica", "Calibri", "Segoe UI", "Verdana", "Tahoma"):
        print(f"note: font '{kit['font']}' must be installed where the deck is opened, or PowerPoint substitutes it.", file=sys.stderr)


if __name__ == "__main__":
    main()
