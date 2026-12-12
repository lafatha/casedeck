// casedeck.js - dense, square-cornered "consulting case" slide blocks on top of pptxgenjs.
// Usage (from a spec file kept OUTSIDE the skill folder):
//   const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
//   const deck = cd.createDeck({ title, total: 4 });
//   const s = deck.slide({ title, subtitle, source, section });
//   await cd.kpiStrip(s, { x, y, w, h }, [...]);
//   await deck.save("out.pptx");
// All coordinates are inches on a 13.333 x 7.5 canvas. Content area: x 0.55-12.78, y 1.58-6.55. Bottom-left (y 6.8) is reserved for the source line only.

const fs = require("fs");
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const tb = require("react-icons/tb");
const JSZip = require("jszip");

// ---------------------------------------------------------------- palette
const PALETTES = {
  red:    { main: "C8102E", light: "E5232F", deep: "7F0A1C", tint: "FCE9EB" },
  navy:   { main: "1E3A8A", light: "3B5BDB", deep: "0B1A4A", tint: "E8EDFB" },
  green:  { main: "1F7A4D", light: "2FA866", deep: "0D3D25", tint: "E6F4EC" },
  purple: { main: "6D4AFF", light: "8B6CFF", deep: "3B1FB8", tint: "EEEAFF" },
  orange: { main: "D9480F", light: "F76707", deep: "8A2A05", tint: "FFF0E6" },
};
const INK = "111111", WHITE = "FFFFFF", RULE = "BDBDBD", MUTED = "4D4D4D";
let P = PALETTES.red; // active palette
// Deck-wide style ("style DNA"). Defaults are the casedeck look; change them ONLY when the user asks (their brand, template or saved profile).
// icons: "ring" (outlined circle) | "solid" (filled circle, white icon) | "bare" (icon only) ; fill: "grad" | "flat" (solid accent instead of gradient)
let FONT = "Arial", STYLE = { icons: "ring", fill: "grad" };
let pres = null;
const L = { left: 0.55, right: 12.78, width: 12.23 };

// ---------------------------------------------------------------- assets
const cache = {};
const resolveIcon = (I) => (typeof I === "string" ? tb[I] || (() => { throw new Error("Unknown Tabler icon: " + I); })() : I);
const iconMarkup = (I, px, c) => renderToStaticMarkup(React.createElement(resolveIcon(I), { size: px, color: "#" + c })).replace(/currentColor/g, "#" + c);
const toData = async (svg) => "image/png;base64," + (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64");
async function iconPng(I, c = INK) {
  if (!I) throw new Error("Missing icon: every item needs an icon (rule 7), a Tabler name such as \"TbTarget\" or a logo PNG path");
  const k = (typeof I === "string" ? I : I.name) + c;
  return cache[k] || (cache[k] = await toData(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">${iconMarkup(I, 256, c)}</svg>`));
}
async function gradPng(w, h) {
  const k = `g${P.main}${w}x${h}`;
  return cache[k] || (cache[k] = await toData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(8, Math.round(w * 150))}" height="${Math.max(8, Math.round(h * 150))}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#${P.light}"/><stop offset="1" stop-color="#${P.deep}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`));
}

// ---------------------------------------------------------------- primitives (square corners only)
// Text rules enforced here: no em/en dashes (always "-"), no unicode arrows (always "->"), Arial, never below 9 pt.
const MIN_PT = 9;
const clean = (t) => String(t).replace(/[\u2014\u2013\u2012\u2212]/g, "-").replace(/[\u2192\u27F6\u279C\u2794]/g, "->");
const cleanRuns = (text) => Array.isArray(text)
  ? text.map((r) => ({ text: clean(r.text), options: Object.assign({}, r.options, r.options && r.options.fontSize ? { fontSize: Math.max(MIN_PT, r.options.fontSize) } : {}) }))
  : clean(text);
const T = (s, text, o = {}) => s.addText(cleanRuns(text), Object.assign({ margin: 0, isTextBox: true, fontFace: FONT, fontSize: 10, color: INK, valign: "middle" }, o,
  { fontSize: Math.max(MIN_PT, o.fontSize || 10) }));
// Small arrow marker: "->" where it reads well, "|>" (bold, accent) where "->" would look too small.
const arrowMark = (s, x, y, h, o = {}) => T(s, o.text || "|>", { x, y, w: o.w || 0.3, h, fontSize: o.fontSize || 11, bold: true, color: o.color || P.main, align: "center" });
const box = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || WHITE },
  line: o.noLine ? { type: "none" } : { color: o.line || P.main, width: o.lw || 1 }, objectName: o.name });
const hline = (s, x, y, w, o = {}) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: o.color || RULE, width: o.w || 0.75, dashType: o.dash } });
const vline = (s, x, y, h, o = {}) => s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: o.color || RULE, width: o.w || 0.75, dashType: o.dash } });
// A logo file path works anywhere an icon name does: icon: "/abs/path/brand.png" puts the brand's logo in the ring or bullet.
const isLogo = (I) => typeof I === "string" && /[\\/]|\.(png|jpe?g|webp)$/i.test(I);
// 3D asset library (references/assets3d.json, rendered by scripts/gen_assets3d.py into ~/.cache/casedeck/assets3d).
// Use icon: "3d:lightbulb" anywhere an icon goes, or cd.asset3d("person-mother-hijab", 512) for a picture path.
const A3D = process.env.CASEDECK_ASSETS3D || require("path").join(require("os").homedir(), ".cache", "casedeck", "assets3d");
const is3d = (I) => typeof I === "string" && I.startsWith("3d:");
function asset3d(name, size = 256) {
  const f = require("path").join(A3D, String(size), name + ".png");
  if (!fs.existsSync(f)) throw new Error(`3D asset "${name}" not found at ${f}. Run: python3 scripts/gen_assets3d.py --only ${name} (names in references/assets3d.json)`);
  return f;
}
// Pick the smallest rendered size that stays sharp at k inches (about 150 px per inch on screen).
const res3d = (I, k = 0.5) => (is3d(I) ? asset3d(I.slice(3), k * 150 <= 128 ? 128 : k * 150 <= 256 ? 256 : 512) : I);
// Trim transparent margins (3D assets are padded squares) so a tall character fills its frame.
async function tight(file) {
  const path = require("path"), dir = path.join(require("os").tmpdir(), "casedeck-tight");
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, require("crypto").createHash("md5").update(file).digest("hex") + ".png");
  if (!fs.existsSync(out)) await sharp(file).trim().png().toFile(out);
  return out;
}
const wideWarned = new Set();
const icon = async (s, I, x, y, k = 0.2, c = INK) => {
  I = res3d(I, k);
  if (!isLogo(I)) return s.addImage({ data: await iconPng(I, c), x, y, w: k, h: k });
  const m = await sharp(I).metadata();
  if (m.width / m.height > 1.8 && !wideWarned.has(I)) { wideWarned.add(I); console.warn(`casedeck: wide logo in an icon slot (${I}); it renders tiny. Use the square mark/symbol file for icons, and the full wordmark in logoWall, assetStrip or picture.`); }
  return picture(s, { x, y, w: k, h: k }, I, { alt: "logo" });
};
async function grad(s, x, y, w, h) {
  if (STYLE.fill === "flat") return s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: P.main }, line: { type: "none" } });
  s.addImage({ data: await gradPng(w, h), x, y, w, h });
}
async function header(s, { x, y, w, h = 0.32 }, label, o = {}) {
  await grad(s, x, y, w, h);
  if (label) T(s, label, { x: x + 0.15, y, w: w - 0.3, h, fontSize: o.fontSize || 12, bold: true, color: WHITE, align: o.align || "left" });
}
async function ring(s, I, x, y, d, o = {}) {
  // A 3D asset ("3d:<name>") stands on its own: no ring, drawn a little larger than a ring icon.
  if (is3d(I)) { const k = d * 1.25; return icon(s, I, x + (d - k) / 2, y + (d - k) / 2, k); }
  const logo = isLogo(I), mode = STYLE.icons;
  if (mode === "bare" && !logo) { const k = d * 0.62; return icon(s, I, x + (d - k) / 2, y + (d - k) / 2, k, P.main); }
  const solid = mode === "solid" && !logo;
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: solid ? P.main : o.fill || WHITE }, line: { color: P.main, width: 1 } });
  const k = d * (logo ? 0.68 : 0.55); await icon(s, I, x + (d - k) / 2, y + (d - k) / 2, k, solid ? WHITE : INK);
}
function numSquare(s, label, x, y, d) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: d, h: d, fill: { color: P.main }, line: { type: "none" } });
  T(s, label, { x, y, w: d, h: d, fontSize: d >= 0.5 ? 18 : 14, bold: true, color: WHITE, align: "center" });
}
// Rough wrapped-text height in inches, used to centre groups inside cells (Arial averages ~0.5 em per character).
const estLines = (t, w, pt) => String(t || "").split("\n").reduce((n, ln) => n + Math.max(1, Math.ceil(ln.length * pt * 0.52 / 72 / Math.max(0.3, w))), 0);
const textH = (t, w, pt, lead = 1.22) => (t ? estLines(t, w, pt) * pt * lead / 72 : 0);
// Vertical stack centred in a cell: parts are {icon, k, ring?, color} or {text, pt, bold, italic, color}.
// Every block that puts an icon above text uses this, so content sits in the middle of its grid cell, never stuck to the top.
async function vstack(s, { x, y, w, h }, parts, { gap = 0.06, align = "center", color = INK } = {}) {
  parts = parts.filter((p) => p.icon || p.text);
  const hs = parts.map((p) => (p.icon ? p.k : textH(p.text, w, p.pt || 10) + 0.02));
  const tot = hs.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let cy = y + Math.max(0, (h - tot) / 2);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.icon) {
      const ix = align === "center" ? x + (w - p.k) / 2 : align === "right" ? x + w - p.k : x;
      if (p.ring) await ring(s, p.icon, ix, cy, p.k); else await icon(s, p.icon, ix, cy, p.k, p.color || color);
    } else T(s, p.text, { x, y: cy, w, h: hs[i], fontSize: p.pt || 10, bold: !!p.bold, italic: !!p.italic, color: p.color || color, align });
    cy += hs[i] + gap;
  }
  return tot;
}
const twoLine = (a, b, o = {}) => [{ text: a, options: { bold: true, fontSize: o.a || 11, breakLine: true } }, { text: b, options: { fontSize: o.b || 9, italic: !!o.italic } }];

// ---------------------------------------------------------------- deck
// Blend a hex colour toward white (t > 0) or black (t < 0); used to derive a full palette from one brand colour.
const mix = (hex, t) => { const n = parseInt(hex, 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t))); return c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase(); };
const fullPalette = (p) => ({ main: p.main, light: p.light || mix(p.main, 0.18), deep: p.deep || mix(p.main, -0.45), tint: p.tint || mix(p.main, 0.9) });

// createDeck options beyond title/total/palette (all optional, use them only when the user asks):
//   brand:   output of scripts/template_extract.py ({palette: {main, ...}, font}) - client template colours and font
//   style:   {icons: "ring"|"solid"|"bare", fill: "grad"|"flat", font} - a saved or requested style profile
//   tracker: ["Context", "Diagnosis", "Plan"] - chapter tracker top-right (long decks, when the user wants it)
function createDeck({ title = "Deck", total = 4, palette = "red", brand, style = {}, tracker } = {}) {
  P = fullPalette(brand && brand.palette ? brand.palette : typeof palette === "string" ? PALETTES[palette] : palette);
  FONT = (brand && brand.font) || style.font || "Arial";
  STYLE = { icons: style.icons || "ring", fill: style.fill || "grad" };
  pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = title;
  pres.defineSlideMaster({
    title: "CASE", background: { color: WHITE },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.55, y: 0.55, w: 12.23, h: 0.4, fontSize: 20, bold: true, color: INK, fontFace: FONT, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.55, y: 0.97, w: 12.23, h: 0.36, fontSize: 16, color: INK, fontFace: FONT, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { line: { x: 0.55, y: 1.4, w: 12.23, h: 0, line: { color: P.main, width: 1.5 } } },
    ],
  });
  let n = 0;
  return {
    pres,
    // notes: speaker notes (narrative for the presenter); footnotes: ["text", ...] numbered into the source line (mark them in the
    // slide text with cd.sup(1)); chapter: name in the tracker; appendix: true puts the slide in an "Appendix" section.
    slide({ title: t, subtitle = "", source = "", section, notes, footnotes = [], chapter, appendix = false }) {
      n += 1;
      const sec = appendix ? "Appendix" : section || `Slide ${n}`;
      pres.addSection({ title: sec });
      const s = pres.addSlide({ masterName: "CASE", sectionTitle: sec });
      s.addText(t, { placeholder: "title" });
      if (subtitle) s.addText(subtitle, { placeholder: "body" });
      if (tracker && chapter) {
        const cw = Math.min(1.7, 6.0 / tracker.length), x0 = 12.78 - cw * tracker.length;
        tracker.forEach((c, i) => {
          const on = c === chapter;
          box(s, x0 + i * cw, 0.18, cw - 0.04, 0.24, on ? { fill: P.main, noLine: true } : { fill: P.tint, noLine: true });
          T(s, c, { x: x0 + i * cw, y: 0.18, w: cw - 0.04, h: 0.24, fontSize: 9, bold: on, color: on ? WHITE : INK, align: "center" });
        });
      }
      // bottom-left holds ONLY the source line (footnotes join it); page number sits bottom-right
      const src = [footnotes.map((f, i) => `${i + 1}) ${f}`).join("  "), source].filter(Boolean).join("  ");
      if (src) T(s, src, { x: 0.55, y: 6.76, w: 11.0, h: 0.4, fontSize: 9, color: MUTED, valign: "top" });
      T(s, `${n} / ${total}`, { x: 11.78, y: 6.8, w: 1.0, h: 0.3, fontSize: 10, bold: true, align: "right" });
      if (notes) s.addNotes(notes);
      return s;
    },
    // --only previews: count a slide without building it, so the next slide keeps its real page number
    skip() { n += 1; },
    async save(file) {
      await pres.writeFile({ fileName: file });
      await applyThemeColors(file);
      return file;
    },
  };
}

async function applyThemeColors(file) {
  // fs is required at the top of the file
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const scheme = `<a:clrScheme name="Casedeck"><a:dk1><a:srgbClr val="${INK}"/></a:dk1><a:lt1><a:srgbClr val="${WHITE}"/></a:lt1><a:dk2><a:srgbClr val="${P.deep}"/></a:dk2><a:lt2><a:srgbClr val="${P.tint}"/></a:lt2><a:accent1><a:srgbClr val="${P.main}"/></a:accent1><a:accent2><a:srgbClr val="${P.light}"/></a:accent2><a:accent3><a:srgbClr val="${P.deep}"/></a:accent3><a:accent4><a:srgbClr val="${MUTED}"/></a:accent4><a:accent5><a:srgbClr val="8C8C8C"/></a:accent5><a:accent6><a:srgbClr val="${RULE}"/></a:accent6><a:hlink><a:srgbClr val="${P.main}"/></a:hlink><a:folHlink><a:srgbClr val="${P.deep}"/></a:folHlink></a:clrScheme>`;
  for (const name of Object.keys(zip.files).filter((f) => /^ppt\/theme\/theme\d+\.xml$/.test(f))) {
    const xml = await zip.file(name).async("string");
    zip.file(name, xml.replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme));
  }
  // rebuild without folder entries: some cloud services refuse to open or co-edit files that contain them
  const clean = new JSZip();
  for (const [name, f] of Object.entries(zip.files)) if (!f.dir) clean.file(name, await f.async("uint8array"), { createFolders: false });
  fs.writeFileSync(file, await clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

// ---------------------------------------------------------------- data, numbers, footnotes
// Read a table from .xlsx / .xls / .csv into rows of objects (first row = headers), so chart numbers come from the user's file.
function readData(file, { sheet } = {}) {
  const XLSX = require("xlsx"), wb = XLSX.readFile(file), ws = wb.Sheets[sheet || wb.SheetNames[0]];
  if (!ws) throw new Error(`Sheet not found: ${sheet}. Sheets: ${wb.SheetNames.join(", ")}`);
  return XLSX.utils.sheet_to_json(ws, { defval: null });
}
// One number style for the whole deck. lang "id" -> 1.234,5 ; "en" -> 1,234.5. prefix "Rp", suffix "%" or " bn".
function numFmt(v, { lang = "en", decimals = 0, prefix = "", suffix = "" } = {}) {
  return prefix + Number(v).toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
}
// Footnote marker inside a text run array: T(s, [{ text: "Savings 5%" }, cd.sup(1)], ...)
const sup = (t, o = {}) => ({ text: String(t), options: Object.assign({ superscript: true }, o) });

// ================================================================ BLOCKS
// Every block takes (slide, rect {x,y,w,h}, data). Keep text short: blocks do not auto-shrink.

// KPI strip: tinted band, 3-5 big numbers with icon rings and vertical separators.
// style: "tint" (default) | "outline" | "grad" (white text) | "plain" (rule above and below only)
async function kpiStrip(s, { x, y, w, h = 0.92 }, items, { style = "tint" } = {}) {
  if (style === "grad") await grad(s, x, y, w, h);
  else if (style === "plain") { hline(s, x, y, w, { color: INK, w: 1 }); hline(s, x, y + h, w, { color: INK, w: 1 }); }
  else box(s, x, y, w, h, style === "outline" ? {} : { fill: P.tint, noLine: true });
  const cw = w / items.length, c = style === "grad" ? WHITE : INK;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], cx = x + i * cw;
    if (i) s.addShape(pres.shapes.LINE, { x: cx, y: y + 0.14, w: 0, h: h - 0.28, line: { color: style === "grad" ? WHITE : RULE, width: 0.75 } });
    if (style === "grad") await icon(s, it.icon, cx + 0.22, y + (h - 0.4) / 2, 0.4, WHITE);
    else await ring(s, it.icon, cx + 0.2, y + (h - 0.5) / 2, 0.5);
    T(s, twoLine(it.value, it.label, { a: 18 }), { x: cx + 0.82, y: y + 0.04, w: cw - 0.9, h: h - 0.08, color: c });
  }
}

// Status table: icon + item + filled/outlined status chip. items: [{icon, text, ok}]
async function statusTable(s, { x, y, w, h }, { title, head = "grad", colItem = "Item", colStatus = "Status", yes = "Sudah", no = "Belum", items }) {
  if (!(await blockHead(s, { x, y, w }, title, head))) { y -= 0.38; h += 0.38; }
  T(s, colItem, { x, y: y + 0.38, w: w - 1.2, h: 0.24, bold: true });
  T(s, colStatus, { x: x + w - 1.05, y: y + 0.38, w: 1.0, h: 0.24, bold: true, align: "center" });
  hline(s, x, y + 0.63, w, { color: INK, w: 1 });
  const rh = Math.min(0.5, (h - 0.67) / items.length);
  for (let i = 0; i < items.length; i++) {
    const it = items[i], ry = y + 0.67 + i * rh;
    if (it.icon) await icon(s, it.icon, x + 0.02, ry + (rh - 0.2) / 2, 0.2);
    T(s, it.text, { x: x + (it.icon ? 0.32 : 0), y: ry, w: w - 1.45, h: rh });
    box(s, x + w - 1.05, ry + (rh - 0.23) / 2, 1.0, 0.23, it.ok ? {} : { fill: P.main, noLine: true });
    T(s, it.ok ? yes : no, { x: x + w - 1.05, y: ry + (rh - 0.23) / 2, w: 1.0, h: 0.23, fontSize: 9, bold: true, color: it.ok ? INK : WHITE, align: "center" });
    hline(s, x, ry + rh - 0.01, w);
  }
}

// Vertical timeline: icon rings on a colored spine. steps: [{icon, title, text}], optional note (tinted box at bottom).
async function timeline(s, { x, y, w, h }, { title, head = "grad", steps, note }) {
  if (!(await blockHead(s, { x, y, w }, title, head))) { y -= 0.45; h += 0.45; }
  const avail = h - 0.45 - (note ? 0.5 : 0), sh = avail / steps.length;
  s.addShape(pres.shapes.LINE, { x: x + 0.42, y: y + 0.45 + sh / 2, w: 0, h: sh * (steps.length - 1), line: { color: P.main, width: 1.5 } });
  for (let i = 0; i < steps.length; i++) {
    const sy = y + 0.45 + i * sh;
    await ring(s, steps[i].icon, x + 0.17, sy + (sh - 0.5) / 2, 0.5);
    T(s, twoLine(steps[i].title, steps[i].text, { b: 9.5 }), { x: x + 0.85, y: sy, w: w - 0.9, h: sh });
  }
  if (note) { box(s, x, y + h - 0.42, w, 0.42, { fill: P.tint, noLine: true }); T(s, note, { x: x + 0.12, y: y + h - 0.42, w: w - 0.24, h: 0.42, fontSize: 9, italic: true }); }
}

// Cause chain: outlined boxes joined by down arrows, ending in a gradient result box. steps: [{title, text}], result: {title, text}
async function chain(s, { x, y, w, h }, { title, head = "grad", steps, result, note }) {
  if (!(await blockHead(s, { x, y, w }, title, head))) { y -= 0.45; h += 0.45; }
  const n = steps.length + 1, gap = 0.3, avail = h - 0.45 - (note ? 0.5 : 0), bh = (avail - gap * (n - 1)) / n;
  for (let i = 0; i < steps.length; i++) {
    const by = y + 0.45 + i * (bh + gap);
    box(s, x, by, w, bh);
    T(s, twoLine(steps[i].title, steps[i].text, { a: 10.5 }), { x: x + 0.12, y: by, w: w - 0.24, h: bh });
    s.addShape(pres.shapes.DOWN_ARROW, { x: x + w / 2 - 0.17, y: by + bh + 0.02, w: 0.34, h: gap - 0.04, fill: { color: INK }, line: { type: "none" } });
  }
  const ry = y + 0.45 + steps.length * (bh + gap);
  await grad(s, x, ry, w, bh);
  T(s, twoLine(result.title, result.text, { a: 10.5 }), { x: x + 0.12, y: ry, w: w - 0.24, h: bh, color: WHITE });
  if (note) T(s, note, { x, y: y + h - 0.45, w, h: 0.45, fontSize: 9 });
}

// Transposed matrix: items are COLUMNS, aspects are horizontal BANDS.
// bands: [{label, h, type: "icontext"|"text"|"pills"|"arrow"}]; cols: [{num, title, sub, highlight, cells: [...] }]
// cell per band type: icontext {icon,text} | text "..." | pills ["a","b"] | arrow "..."
async function matrix(s, { x, y, w, h }, { labelW = 1.45, headH = 0.72, bands, cols }) {
  const gap = 0.08, cx0 = x + labelW + 0.1, cw = (w - labelW - 0.1 - gap * (cols.length - 1)) / cols.length;
  const bandTop = y + headH + 0.12;
  cols.forEach((c, i) => { if (c.highlight) box(s, cx0 + i * (cw + gap), y, cw, h, { fill: P.tint, noLine: true }); });
  let by = bandTop;
  const ys = bands.map((b) => { const r = by; by += b.h; return r; });
  bands.forEach((b, j) => { T(s, b.label, { x, y: ys[j], w: labelW, h: b.h, fontSize: 10.5, bold: true }); hline(s, x, ys[j] - 0.04, w); });
  hline(s, x, y + h, w, { color: INK, w: 1 });
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i], cx = cx0 + i * (cw + gap);
    if (c.highlight) await grad(s, cx, y, cw, headH); else box(s, cx, y, cw, headH);
    numSquare(s, c.num, cx + 0.1, y + (headH - 0.52) / 2, 0.52);
    T(s, twoLine(c.title, c.sub || "", { a: 11.5 }), { x: cx + 0.72, y, w: cw - 0.8, h: headH, color: c.highlight ? WHITE : INK });
    for (let j = 0; j < bands.length; j++) {
      const b = bands[j], cell = c.cells[j], cy = ys[j];
      if (b.type === "icontext") { await ring(s, cell.icon, cx + 0.08, cy + (b.h - 0.5) / 2, 0.5); T(s, cell.text, { x: cx + 0.68, y: cy, w: cw - 0.75, h: b.h, fontSize: 10.5, bold: true }); }
      else if (b.type === "pills") cell.forEach((p, k) => { const py = cy + (b.h - (cell.length * 0.29 - 0.04)) / 2 + k * 0.29; box(s, cx + 0.08, py, cw - 0.16, 0.25, { fill: c.highlight ? WHITE : P.tint, noLine: true }); T(s, p, { x: cx + 0.15, y: py, w: cw - 0.3, h: 0.25, fontSize: 9 }); });
      else if (b.type === "arrow") { arrowMark(s, cx + 0.04, cy, b.h); T(s, cell, { x: cx + 0.38, y: cy, w: cw - 0.45, h: b.h, fontSize: 9.5, bold: true }); }
      else T(s, cell, { x: cx + 0.08, y: cy, w: cw - 0.16, h: b.h, fontSize: 9.5 });
    }
  }
}

// Stack panel: header + stacked rows (icon ring, bold title, text, italic note). Optional tinted footnote.
async function stackPanel(s, { x, y, w, h }, { title, head = "grad", rows, footnote }) {
  if (!(await blockHead(s, { x, y, w, h: 0.42 }, title, head))) { y -= 0.5; h += 0.5; }
  const avail = h - 0.5 - (footnote ? 0.45 : 0), rh = avail / rows.length;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], ry = y + 0.5 + i * rh;
    await ring(s, r.icon, x, ry + (rh - 0.5) / 2, 0.5);
    const runs = [{ text: r.title, options: { bold: true, fontSize: 11, breakLine: true } }, { text: r.text, options: { fontSize: 10, breakLine: !!r.note } }];
    if (r.note) runs.push({ text: r.note, options: { fontSize: 9, italic: true } });
    T(s, runs, { x: x + 0.65, y: ry, w: w - 0.7, h: rh - 0.04 });
    hline(s, x, ry + rh - 0.02, w);
  }
  if (footnote) { box(s, x, y + h - 0.38, w, 0.38, { fill: P.tint, noLine: true }); T(s, footnote, { x: x + 0.12, y: y + h - 0.38, w: w - 0.24, h: 0.38, fontSize: 9, bold: true }); }
}

// Card grid: outlined cards, number square in the corner, dashed rule, icon bullets, right-aligned footer.
// cards: [{num, title, bullets: [{icon, text, italic}], footer: [{text, bold}] | "..."}]
// mark: "num" (number square, default) | "ring" (card.icon in a circle) | "fill" (whole card head tinted, no number)
async function cardGrid(s, { x, y, w, h }, { cols = 2, cards, mark = "num" }) {
  const g = 0.1, rows = Math.ceil(cards.length / cols), cw = (w - g * (cols - 1)) / cols, ch = (h - g * (rows - 1)) / rows;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i], cx = x + (i % cols) * (cw + g), cy = y + Math.floor(i / cols) * (ch + g);
    box(s, cx, cy, cw, ch);
    if (mark === "ring") await ring(s, c.icon, cx + 0.06, cy + 0.04, 0.4);
    else if (mark === "fill") { box(s, cx, cy, cw, 0.46, { fill: P.tint, noLine: true }); if (c.icon) await icon(s, c.icon, cx + 0.14, cy + 0.11, 0.24, P.main); }
    else numSquare(s, c.num, cx, cy, 0.42);
    T(s, c.title, { x: cx + (mark === "fill" && !c.icon ? 0.14 : 0.55), y: cy, w: cw - 0.65, h: 0.42, fontSize: 11.5, bold: true });
    if (mark !== "fill") hline(s, cx + 0.12, cy + 0.5, cw - 0.24, { color: P.main, dash: "dash", w: 1 });
    // bullets fill the body between the head rule and the footer, centred, so tall cards have no empty bottom band
    const bodyT = cy + 0.56, bodyH = ch - 0.56 - (c.footer ? 0.32 : 0.08), bh = Math.min(0.55, bodyH / c.bullets.length);
    const b0 = bodyT + (bodyH - bh * c.bullets.length) / 2;
    for (let j = 0; j < c.bullets.length; j++) {
      const b = c.bullets[j], by = b0 + j * bh;
      await icon(s, b.icon, cx + 0.14, by + (bh - 0.2) / 2, 0.2);
      T(s, b.text, { x: cx + 0.44, y: by, w: cw - 0.55, h: bh, fontSize: 9.5, italic: !!b.italic });
    }
    if (c.footer) T(s, typeof c.footer === "string" ? c.footer : c.footer.map((f) => ({ text: f.text, options: { bold: !!f.bold } })),
      { x: cx + 0.14, y: cy + ch - 0.28, w: cw - 0.28, h: 0.24, fontSize: 9, align: "right" });
  }
}

// Number strip: rule on top, columns with colored icon, bold value, small label; vertical separators.
async function numberStrip(s, { x, y, w, h = 1.1 }, items) {
  hline(s, x, y, w, { color: INK, w: 1 });
  const cw = w / items.length;
  for (let i = 0; i < items.length; i++) {
    const cx = x + i * cw;
    if (i) vline(s, cx, y + 0.15, h - 0.3);
    await vstack(s, { x: cx + 0.12, y: y + 0.04, w: cw - 0.2, h: h - 0.04 }, [{ icon: items[i].icon, k: 0.3, color: P.main },
      { text: items[i].value, pt: 12, bold: true }, { text: items[i].label, pt: 9 }], { align: "left", gap: 0.04 });
  }
}

// Verdict strip: one gradient band with 3-4 white takeaways.
async function verdictStrip(s, { x, y, w, h = 0.72 }, items) {
  await grad(s, x, y, w, h);
  const cw = w / items.length;
  for (let i = 0; i < items.length; i++) {
    const cx = x + i * cw;
    if (i) s.addShape(pres.shapes.LINE, { x: cx, y: y + 0.12, w: 0, h: h - 0.24, line: { color: WHITE, width: 0.75 } });
    await icon(s, items[i].icon, cx + 0.18, y + (h - 0.32) / 2, 0.32, WHITE);
    T(s, twoLine(items[i].title, items[i].text), { x: cx + 0.62, y, w: cw - 0.7, h, color: WHITE });
  }
}

// Butterfly table: left text right-aligned | tinted centre label with icon | right text. rows: [{icon, mid, left, right}]
async function butterfly(s, { x, y, w, h }, { left, mid, right, rows, midW = 2.13 }) {
  const sideW = (w - midW - 0.2) / 2, mx = x + sideW + 0.1, rx = mx + midW + 0.1;
  T(s, left, { x, y, w: sideW, h: 0.26, fontSize: 11, bold: true, align: "right" });
  T(s, mid, { x: mx, y, w: midW, h: 0.26, fontSize: 11, bold: true, align: "center" });
  T(s, right, { x: rx, y, w: sideW, h: 0.26, fontSize: 11, bold: true });
  hline(s, x, y + 0.3, w, { color: INK, w: 1 });
  const rh = (h - 0.36) / rows.length;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], ry = y + 0.36 + i * rh;
    box(s, mx, ry, midW, rh - 0.04, { fill: P.tint, noLine: true });
    if (r.icon) await icon(s, r.icon, mx + 0.12, ry + (rh - 0.25) / 2, 0.21, P.main);
    T(s, r.mid, { x: mx + 0.42, y: ry, w: midW - 0.5, h: rh - 0.04, fontSize: 10.5, bold: true });
    T(s, r.left, { x, y: ry, w: sideW - 0.12, h: rh - 0.04, fontSize: 9.5, align: "right" });
    T(s, r.right, { x: rx + 0.14, y: ry, w: sideW - 0.14, h: rh - 0.04, fontSize: 9.5 });
    arrowMark(s, mx + midW - 0.02, ry, rh - 0.04, { w: 0.14, fontSize: 10 });
    hline(s, x, ry + rh - 0.02, w);
  }
}

// Note tiles: bold label on the left, then a row of tiles (tinted = fact, outlined = open question).
async function noteTiles(s, { x, y, w, h = 0.72 }, { title, tiles, titleW = 2.0 }) {
  T(s, title, { x, y, w: titleW, h, fontSize: 11, bold: true });
  const g = 0.1, tw = (w - titleW - 0.05 - g * (tiles.length - 1)) / tiles.length;
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i], tx = x + titleW + 0.05 + i * (tw + g);
    box(s, tx, y, tw, h, t.outline ? {} : { fill: P.tint, noLine: true });
    await icon(s, t.icon, tx + 0.1, y + (h - 0.24) / 2, 0.24, P.main);
    T(s, twoLine(t.title, t.text, { a: 10, b: 9 }), { x: tx + 0.42, y: y + 0.04, w: tw - 0.5, h: h - 0.08 });
  }
}

// Callout: colored icon + bold lead + sentence, on a single line band (optionally outlined).
async function callout(s, { x, y, w, h = 0.5 }, { icon: I = "TbKey", lead, text, outline = false }) {
  if (outline) box(s, x, y, w, h);
  await icon(s, I, x + 0.08, y + (h - 0.3) / 2, 0.3, P.main);
  T(s, [{ text: lead + " ", options: { bold: true } }, { text }], { x: x + 0.48, y, w: w - 0.56, h, fontSize: 10.5 });
}

// Diagnosis flow: rows of [label box] ¦ [cause] + [cause] ➜ [tinted outcome].
// rows: [{icon, label, causes: [{icon,title,text},{...}], outcome: {icon,title,text}}]
async function flowRows(s, { x, y, w, h }, { title, head = "grad", rows }) {
  if (!(await blockHead(s, { x, y, w, h: 0.34 }, title, head))) { y -= 0.48; h += 0.48; }
  const g = 0.15, rh = (h - 0.48 - g * (rows.length - 1)) / rows.length;
  const lw = w * 0.215, cw = w * 0.225, ow = w * 0.19;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], ry = y + 0.48 + i * (rh + g);
    box(s, x, ry, lw, rh);
    await vstack(s, { x: x + 0.05, y: ry, w: lw - 0.1, h: rh }, [{ icon: r.icon, k: 0.5 }, { text: r.label, pt: 11, bold: true }], { gap: 0.1 });
    vline(s, x + lw + 0.12, ry, rh, { color: INK, w: 1, dash: "dash" });
    for (let j = 0; j < 2; j++) {
      const c = r.causes[j], cx = x + lw + 0.25 + j * (cw + 0.3);
      box(s, cx, ry, cw, rh);
      await vstack(s, { x: cx + 0.08, y: ry, w: cw - 0.16, h: rh }, [{ icon: c.icon, k: 0.28 }, { text: c.title, pt: 11, bold: true }, { text: c.text, pt: 9.5 }]);
    }
    T(s, "+", { x: x + lw + 0.25 + cw, y: ry, w: 0.3, h: rh, fontSize: 20, bold: true, align: "center" });
    const ax = x + lw + 0.25 + 2 * cw + 0.38;
    s.addShape(pres.shapes.RIGHT_ARROW, { x: ax, y: ry + rh / 2 - 0.19, w: 0.34, h: 0.38, fill: { color: INK }, line: { type: "none" } });
    const ox = x + w - ow;
    box(s, ox, ry + 0.06, ow, rh - 0.12, { fill: P.tint, noLine: true });
    await vstack(s, { x: ox + 0.08, y: ry + 0.06, w: ow - 0.16, h: rh - 0.12 }, [{ icon: r.outcome.icon, k: 0.28, color: P.main },
      { text: r.outcome.title, pt: 10.5, bold: true }, { text: r.outcome.text, pt: 9.5 }]);
  }
}

// Picture: place a (transparent) PNG/JPG inside rect, aspect ratio kept ("contain"), aligned in the box.
// Use files produced by scripts/get_asset.py. Returns the placed {x,y,w,h}.
async function picture(s, { x, y, w, h }, file, { align = "center", valign = "middle", alt = "" } = {}) {
  const m = await sharp(file).metadata();
  const r = Math.min(w / m.width, h / m.height), pw = m.width * r, ph = m.height * r;
  const px = align === "left" ? x : align === "right" ? x + w - pw : x + (w - pw) / 2;
  const py = valign === "top" ? y : valign === "bottom" ? y + h - ph : y + (h - ph) / 2;
  s.addImage({ path: file, x: px, y: py, w: pw, h: ph, altText: alt });
  return { x: px, y: py, w: pw, h: ph };
}

// Generated asset (flowchart, isometric/3D illustration, custom diagram) from an SVG string you write.
// Build the SVG with palette() colours only (main, light, deep, tint + black/white), Arial text, square corners,
// strokes 1-1.5 px per 96 px, no filters (no shadows, glows, blur). Placed "contain" inside the rect.
async function svgAsset(s, { x, y, w, h }, svg, { align = "center", valign = "middle", alt = "generated diagram", scale = 3 } = {}) {
  const buf = await sharp(Buffer.from(svg), { density: 72 * scale }).png().toBuffer();
  const m = await sharp(buf).metadata();
  const r = Math.min(w / m.width, h / m.height), pw = m.width * r, ph = m.height * r;
  const px = align === "left" ? x : align === "right" ? x + w - pw : x + (w - pw) / 2;
  const py = valign === "top" ? y : valign === "bottom" ? y + h - ph : y + (h - ph) / 2;
  s.addImage({ data: "image/png;base64," + buf.toString("base64"), x: px, y: py, w: pw, h: ph, altText: alt });
  return { x: px, y: py, w: pw, h: ph };
}

// Logo/asset strip: tinted panel with a bold caption and 2-5 cut-out assets in equal cells.
// items: [{file, label?}] - labels print small under each asset.
async function assetStrip(s, { x, y, w, h = 1.0 }, { title, items }) {
  box(s, x, y, w, h, { fill: P.tint, noLine: true });
  T(s, title, { x: x + 0.15, y: y + 0.06, w: w - 0.3, h: 0.26, fontSize: 10.5, bold: true, align: "center" });
  const cw = (w - 0.3) / items.length, top = y + 0.36, lab = items.some((i) => i.label) ? 0.2 : 0, ih = h - 0.44 - lab;
  for (let i = 0; i < items.length; i++) {
    const cx = x + 0.15 + i * cw;
    await picture(s, { x: cx + 0.08, y: top, w: cw - 0.16, h: ih }, items[i].file, { alt: items[i].label || "" });
    if (items[i].label) T(s, items[i].label, { x: cx, y: top + ih + 0.02, w: cw, h: lab, fontSize: 9, align: "center" });
  }
}

// ================================================================ V2: LAYOUT HELPERS, HEADINGS, MORE BLOCKS
// Content area as a rect, and helpers to cut any rect into columns/rows by weights.
// cols(CONTENT, [1, 2]) -> two rects, the right one twice as wide. Use these to "pull" layouts around.
const CONTENT = { x: 0.55, y: 1.58, w: 12.23, h: 4.92 };
function cols(r, weights, gap = 0.25) {
  const tot = weights.reduce((a, b) => a + b, 0), free = r.w - gap * (weights.length - 1);
  let cx = r.x; return weights.map((k) => { const o = { x: cx, y: r.y, w: free * k / tot, h: r.h }; cx += o.w + gap; return o; });
}
function rows(r, weights, gap = 0.18) {
  const tot = weights.reduce((a, b) => a + b, 0), free = r.h - gap * (weights.length - 1);
  let cy = r.y; return weights.map((k) => { const o = { x: r.x, y: cy, w: r.w, h: free * k / tot }; cy += o.h + gap; return o; });
}
// Fixed-height cuts: rowsFixed(r, [0.92, null, 0.5]) -> null takes what is left.
function rowsFixed(r, hs, gap = 0.18) {
  const fixed = hs.filter((v) => v != null).reduce((a, b) => a + b, 0), nulls = hs.filter((v) => v == null).length;
  const flex = (r.h - fixed - gap * (hs.length - 1)) / Math.max(1, nulls);
  let cy = r.y; return hs.map((v) => { const o = { x: r.x, y: cy, w: r.w, h: v == null ? flex : v }; cy += o.h + gap; return o; });
}

// Block heading in five looks so panels do not all share the gradient bar.
// style: "grad" (gradient bar, white text) | "tint" | "ink" (black bar) | "line" (bold text over black rule) | "none"
// Returns the vertical space used (0 for none).
async function blockHead(s, { x, y, w, h = 0.32 }, title, style = "grad") {
  if (!title || style === "none") return 0;
  if (style === "grad") await header(s, { x, y, w, h }, title);
  else if (style === "tint" || style === "ink") {
    box(s, x, y, w, h, { fill: style === "ink" ? INK : P.tint, noLine: true });
    T(s, title, { x: x + 0.12, y, w: w - 0.24, h, fontSize: 12, bold: true, color: style === "ink" ? WHITE : INK });
  } else { T(s, title, { x, y, w, h: h - 0.04, fontSize: 12, bold: true }); hline(s, x, y + h, w, { color: INK, w: 1 }); }
  return h + 0.13;
}
const noteBox = (s, x, y, w, h, text) => { box(s, x, y, w, h, { fill: P.tint, noLine: true }); T(s, text, { x: x + 0.12, y, w: w - 0.24, h, fontSize: 9, italic: true }); };
const line2 = (s, x1, y1, x2, y2, o = {}) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
  flipV: (x2 - x1) * (y2 - y1) < 0, line: { color: o.color || RULE, width: o.w || 0.75, dashType: o.dash } });

// Horizontal process / timeline. marker: "ring" (icons on a line) | "num" (number squares on a line) | "chevron" (arrow bands, last one solid)
// steps: [{icon, title, text}]; optional note band under the steps.
async function processH(s, { x, y, w, h }, { title, head = "grad", steps, marker = "ring", note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), n = steps.length, cw = w / n;
  const noteH = note ? 0.42 : 0, md = marker === "chevron" ? 0.5 : 0.56, chev = marker === "chevron";
  if (chev) {
    for (let i = 0; i < n; i++) {
      const cx = x + i * cw, last = i === n - 1;
      s.addShape(i ? pres.shapes.CHEVRON : pres.shapes.PENTAGON, { x: cx, y: top, w: last ? cw : cw + 0.14, h: md, fill: { color: last ? P.main : P.tint }, line: { color: WHITE, width: 2 } });
      T(s, steps[i].title, { x: cx + (i ? 0.3 : 0.14), y: top, w: cw - 0.5, h: md, fontSize: 11, bold: true, color: last ? WHITE : INK });
    }
  } else {
    hline(s, x + cw / 2, top + md / 2, cw * (n - 1), { color: P.main, w: 1.5 });
    for (let i = 0; i < n; i++) {
      const cx = x + i * cw + (cw - md) / 2;
      if (marker === "num") numSquare(s, String(i + 1).padStart(2, "0"), cx, top, md); else await ring(s, steps[i].icon, cx, top, md);
    }
  }
  const ty = top + md + 0.14, th = y + h - noteH - ty - (note ? 0.08 : 0);
  for (let i = 0; i < n; i++) {
    const cx = x + i * cw, st = steps[i];
    if (chev) {
      let off = 0; if (st.icon) { await icon(s, st.icon, cx + 0.14, ty, 0.28, P.main); off = 0.38; }
      T(s, st.text, { x: cx + 0.14, y: ty + off, w: cw - 0.28, h: th - off, fontSize: 9.5, valign: "top" });
    } else T(s, twoLine(st.title, st.text, { b: 9.5 }), { x: cx + 0.08, y: ty, w: cw - 0.16, h: th, align: "center", valign: "top" });
  }
  if (note) noteBox(s, x, y + h - noteH, w, noteH, note);
}

// Paired horizontal bars per metric (before vs after, plan vs actual) with a change column on the right.
// rows: [{icon, label, a, b, aText, bText, change}]; legend: [labelA, labelB]
async function barCompare(s, { x, y, w, h }, { title, head = "grad", legend = ["Sebelum", "Sesudah"], rows: rs, max, changeLabel = "Perubahan", note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head));
  const lw = Math.min(2.6, w * 0.32), chw = 1.0, bx = x + lw + 0.1, bw = w - lw - 0.1 - chw - 0.75;
  box(s, bx, top + 0.07, 0.14, 0.14, { fill: RULE, noLine: true }); T(s, legend[0], { x: bx + 0.2, y: top, w: 1.5, h: 0.28, fontSize: 9 });
  box(s, bx + 1.7, top + 0.07, 0.14, 0.14, { fill: P.main, noLine: true }); T(s, legend[1], { x: bx + 1.9, y: top, w: 1.5, h: 0.28, fontSize: 9 });
  T(s, changeLabel, { x: x + w - chw - 0.2, y: top, w: chw + 0.2, h: 0.28, fontSize: 9.5, bold: true, align: "right" });
  const noteH = note ? 0.32 : 0, r0 = top + 0.34, rh = (y + h - noteH - r0) / rs.length;
  const M = max || Math.max(...rs.flatMap((r) => [r.a, r.b]));
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = r0 + i * rh, bh = Math.min(0.2, rh * 0.28);
    let lx = x; if (r.icon) { await ring(s, r.icon, x, ry + (rh - 0.42) / 2, 0.42); lx = x + 0.52; }
    T(s, r.label, { x: lx, y: ry, w: lw - (lx - x), h: rh, fontSize: 10, bold: true });
    const y1 = ry + rh / 2 - bh - 0.03, y2 = ry + rh / 2 + 0.03, w1 = Math.max(0.04, bw * r.a / M), w2 = Math.max(0.04, bw * r.b / M);
    box(s, bx, y1, w1, bh, { fill: RULE, noLine: true }); T(s, r.aText ?? String(r.a), { x: bx + w1 + 0.06, y: y1 - 0.04, w: 0.7, h: bh + 0.08, fontSize: 9 });
    box(s, bx, y2, w2, bh, { fill: P.main, noLine: true }); T(s, r.bText ?? String(r.b), { x: bx + w2 + 0.06, y: y2 - 0.04, w: 0.7, h: bh + 0.08, fontSize: 9, bold: true });
    if (r.change) T(s, r.change, { x: x + w - chw, y: ry, w: chw, h: rh, fontSize: 12, bold: true, color: P.main, align: "right" });
    if (i < rs.length - 1) hline(s, x, ry + rh, w);
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// Ranked single bars (share, frequency, score). items: [{label, value, text, highlight}] in the order given.
async function barRank(s, { x, y, w, h }, { title, head = "grad", items, max, unit = "", note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head));
  const noteH = note ? 0.32 : 0, lw = Math.min(2.8, w * 0.36), bx = x + lw + 0.1, bw = w - lw - 0.1 - 0.8;
  const rh = (y + h - noteH - top) / items.length, M = max || Math.max(...items.map((i) => i.value));
  for (let i = 0; i < items.length; i++) {
    const it = items[i], ry = top + i * rh, bh = Math.min(0.3, rh * 0.55), b1 = Math.max(0.04, bw * it.value / M);
    T(s, it.label, { x, y: ry, w: lw, h: rh, fontSize: 10, bold: !!it.highlight });
    if (it.highlight) await grad(s, bx, ry + (rh - bh) / 2, b1, bh); else box(s, bx, ry + (rh - bh) / 2, b1, bh, { fill: P.tint, lw: 0.75 });
    T(s, it.text ?? `${it.value}${unit}`, { x: bx + b1 + 0.08, y: ry, w: 0.75, h: rh, fontSize: 10, bold: true });
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// Vertical columns: value on top, label under (trend by year, size by group). items: [{label, value, text, highlight}]
async function columnChart(s, { x, y, w, h }, { title, head = "grad", items, max, note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), noteH = note ? 0.32 : 0, labH = 0.42, valH = 0.28;
  const base = y + h - noteH - labH, ah = base - top - valH, n = items.length, cw = w / n, bw = Math.min(0.95, cw * 0.55);
  const M = max || Math.max(...items.map((i) => i.value));
  hline(s, x, base, w, { color: INK, w: 1 });
  for (let i = 0; i < n; i++) {
    const it = items[i], bh = Math.max(0.03, ah * it.value / M), bx = x + i * cw + (cw - bw) / 2, by = base - bh;
    if (it.highlight) await grad(s, bx, by, bw, bh); else box(s, bx, by, bw, bh, { fill: P.tint, lw: 0.75 });
    T(s, it.text ?? String(it.value), { x: x + i * cw, y: by - valH, w: cw, h: valH, fontSize: 10, bold: true, align: "center" });
    T(s, it.label, { x: x + i * cw + 0.04, y: base + 0.05, w: cw - 0.08, h: labH - 0.05, fontSize: 9, align: "center", valign: "top" });
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// Waterfall: start total, plus/minus steps, end total. items: [{label, value, text, type: "total"|"step"}]
// A "total" without value takes the running sum. Totals are solid, rises tinted, falls outlined in black.
async function waterfall(s, { x, y, w, h }, { title, head = "grad", items, note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), noteH = note ? 0.32 : 0, labH = 0.42, valH = 0.28;
  let run = 0;
  const bars = items.map((it) => {
    if (it.type === "total") { run = it.value ?? run; return { ...it, lo: 0, hi: run, end: run }; }
    const lo = run; run += it.value; return { ...it, lo: Math.min(lo, run), hi: Math.max(lo, run), end: run, neg: it.value < 0 };
  });
  const base = y + h - noteH - labH, ah = base - top - valH, M = Math.max(...bars.map((b) => b.hi)), k = ah / M;
  const n = bars.length, cw = w / n, bw = Math.min(0.95, cw * 0.6);
  hline(s, x, base, w, { color: INK, w: 1 });
  for (let i = 0; i < n; i++) {
    const b = bars[i], bx = x + i * cw + (cw - bw) / 2, by = base - b.hi * k, bh = Math.max(0.03, (b.hi - b.lo) * k);
    if (b.type === "total") box(s, bx, by, bw, bh, { fill: P.main, noLine: true });
    else box(s, bx, by, bw, bh, b.neg ? { line: INK } : { fill: P.tint, lw: 0.75 });
    const txt = b.text ?? (b.type === "total" ? String(b.hi) : (b.value > 0 ? "+" : "") + b.value);
    T(s, txt, { x: x + i * cw, y: by - valH, w: cw, h: valH, fontSize: 10, bold: true, align: "center" });
    T(s, b.label, { x: x + i * cw + 0.04, y: base + 0.05, w: cw - 0.08, h: labH - 0.05, fontSize: 9, align: "center", valign: "top" });
    if (i < n - 1) hline(s, bx + bw, base - b.end * k, cw - bw, { color: MUTED, dash: "dash" });
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// 2x2 matrix with axis arrows. quads: [top-left, top-right, bottom-left, bottom-right], each {icon, title, text, highlight}
async function quadrant(s, { x, y, w, h }, { xAxis, yAxis, quads, xLow = "Rendah", xHigh = "Tinggi", yLow = "Rendah", yHigh = "Tinggi" }) {
  const ax = 0.5, gx = x + ax, gw = w - ax, gh = h - 0.42, g = 0.08, qw = (gw - g) / 2, qh = (gh - g) / 2;
  s.addShape(pres.shapes.LINE, { x: x + 0.38, y, w: 0, h: gh, line: { color: INK, width: 1, beginArrowType: "triangle" } });
  s.addShape(pres.shapes.LINE, { x: gx, y: y + gh + 0.08, w: gw, h: 0, line: { color: INK, width: 1, endArrowType: "triangle" } });
  T(s, yAxis, { x: x + 0.15 - gh / 2, y: y + gh / 2 - 0.13, w: gh, h: 0.26, rotate: 270, fontSize: 10, bold: true, align: "center" });
  T(s, yHigh, { x, y, w: 0.32, h: 0.4, fontSize: 9, rotate: 270, align: "center" });
  T(s, xAxis, { x: gx + 1.3, y: y + gh + 0.12, w: gw - 2.6, h: 0.28, fontSize: 10, bold: true, align: "center" });
  T(s, xLow, { x: gx, y: y + gh + 0.12, w: 1.2, h: 0.28, fontSize: 9 });
  T(s, xHigh, { x: gx + gw - 1.4, y: y + gh + 0.12, w: 1.2, h: 0.28, fontSize: 9, align: "right" });
  for (let i = 0; i < 4; i++) {
    const q = quads[i], qx = gx + (i % 2) * (qw + g), qy = y + Math.floor(i / 2) * (qh + g), c = q.highlight ? WHITE : INK;
    if (q.highlight) await grad(s, qx, qy, qw, qh); else box(s, qx, qy, qw, qh, i % 3 === 0 ? { fill: P.tint, noLine: true } : {});
    // head row (ring + title) and text are centred as one group in the quadrant
    const tH = textH(q.text, qw - 0.3, 10) + 0.04, gH = 0.46 + 0.1 + tH, gy = qy + Math.max(0.12, (qh - gH) / 2);
    await ring(s, q.icon, qx + 0.15, gy, 0.46);
    T(s, q.title, { x: qx + 0.72, y: gy, w: qw - 0.85, h: 0.46, fontSize: 11.5, bold: true, color: c });
    T(s, q.text, { x: qx + 0.15, y: gy + 0.56, w: qw - 0.3, h: tH, fontSize: 10, color: c });
  }
}

// Pyramid (top narrowest) or funnel (top widest) of square bands, explanations on the right.
// levels top to bottom: [{value, title, text, icon, highlight}]; value prints in the band (else 01, 02...).
async function pyramid(s, { x, y, w, h }, { title, head = "none", levels, funnel = false, shapeW }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), n = levels.length, g = 0.07;
  const bh = (y + h - top - g * (n - 1)) / n, pw = shapeW || w * 0.42, mw = pw * 0.32;
  for (let i = 0; i < n; i++) {
    const l = levels[i], t = n > 1 ? i / (n - 1) : 1, bw = funnel ? pw - (pw - mw) * t : mw + (pw - mw) * t;
    const bx = x + (pw - bw) / 2, by = top + i * (bh + g), c = l.highlight ? WHITE : INK;
    if (l.highlight) await grad(s, bx, by, bw, bh); else box(s, bx, by, bw, bh, { fill: P.tint, lw: 0.75 });
    T(s, l.value ?? String(i + 1).padStart(2, "0"), { x: bx, y: by, w: bw, h: bh, fontSize: 13, bold: true, color: c, align: "center" });
    hline(s, bx + bw + 0.06, by + bh / 2, x + pw + 0.2 - (bx + bw + 0.06), { dash: "dash", color: MUTED });
    let tx = x + pw + 0.3; if (l.icon) { await icon(s, l.icon, tx, by + (bh - 0.3) / 2, 0.3, P.main); tx += 0.42; }
    T(s, twoLine(l.title, l.text, { b: 9.5 }), { x: tx, y: by, w: x + w - tx, h: bh });
  }
}

// Hub and spoke: one solid centre circle, items split into a left and right column joined by thin lines.
// center: {icon, title}; items: [{icon, title, text}] (4-6)
async function hubSpoke(s, { x, y, w, h }, { center, items }) {
  const d = Math.min(h * 0.55, 2.1), cx = x + w / 2, cy = y + h / 2, colW = (w - d) / 2 - 0.55;
  const L = Math.ceil(items.length / 2), R = items.length - L, pos = [];
  items.forEach((it, i) => { const left = i < L, k = left ? i : i - L, m = left ? L : R; pos.push({ it, left, iy: y + (k + 0.5) * h / m }); });
  for (const p of pos) line2(s, p.left ? x + colW + 0.5 : x + w - colW - 0.5, p.iy, cx, cy, { color: P.main });
  s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: P.main }, line: { color: WHITE, width: 3 } });
  // logo centres sit on a white disc so the brand keeps its own colours on the accent circle
  const k = isLogo(center.icon) ? 0.62 : 0.5, inner = d * 0.72;
  if (isLogo(center.icon)) {
    const tw = inner, th = textH(center.title, tw, 12), gh = k + 0.24 + 0.08 + th, gy = cy - gh / 2;
    s.addShape(pres.shapes.OVAL, { x: cx - (k + 0.24) / 2, y: gy, w: k + 0.24, h: k + 0.24, fill: { color: WHITE }, line: { type: "none" } });
    await icon(s, center.icon, cx - k / 2, gy + 0.12, k);
    T(s, center.title, { x: cx - tw / 2, y: gy + k + 0.32, w: tw, h: th + 0.02, fontSize: 12, bold: true, color: WHITE, align: "center" });
  } else await vstack(s, { x: cx - inner / 2, y: cy - inner / 2, w: inner, h: inner }, [{ icon: center.icon, k, color: WHITE }, { text: center.title, pt: 12, bold: true, color: WHITE }], { gap: 0.1 });
  for (const p of pos) {
    const rx = p.left ? x + colW : x + w - colW - 0.5;
    await ring(s, p.it.icon, rx, p.iy - 0.25, 0.5);
    T(s, twoLine(p.it.title, p.it.text, { b: 9.5 }), { x: p.left ? x : rx + 0.62, y: p.iy - 0.45, w: colW - 0.12, h: 0.9, align: p.left ? "right" : "left" });
  }
}

// Free table. cols: ["", "A", "B"]; rows: [{icon, cells: ["label", "...", "..."], bold}]; colW: weights; hiCol: column to tint.
// headStyle: "line" | "grad" | "tint" | "ink"
async function table(s, { x, y, w, h }, { cols: hd, rows: rs, colW, hiCol = -1, headStyle = "line", fontSize = 9.5, headH = 0.36 }) {
  const wt = colW || hd.map(() => 1), tot = wt.reduce((a, b) => a + b, 0), cw = wt.map((k) => w * k / tot), xs = [];
  cw.reduce((a, v) => { xs.push(a); return a + v; }, x);
  if (hiCol >= 0) box(s, xs[hiCol], y, cw[hiCol], h, { fill: P.tint, noLine: true });
  if (headStyle === "grad") await grad(s, x, y, w, headH);
  else if (headStyle === "ink") box(s, x, y, w, headH, { fill: INK, noLine: true });
  else if (headStyle === "tint") box(s, x, y, w, headH, { fill: P.tint, noLine: true });
  const hc = headStyle === "grad" || headStyle === "ink" ? WHITE : INK;
  hd.forEach((t, j) => T(s, t, { x: xs[j] + 0.08, y, w: cw[j] - 0.16, h: headH, fontSize: 10, bold: true, color: hc }));
  hline(s, x, y + headH, w, { color: INK, w: 1 });
  const rh = (h - headH) / rs.length;
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = y + headH + i * rh;
    for (let j = 0; j < hd.length; j++) {
      let tx = xs[j] + 0.08; if (j === 0 && r.icon) { await icon(s, r.icon, tx, ry + (rh - 0.22) / 2, 0.22, P.main); tx += 0.32; }
      T(s, r.cells[j], { x: tx, y: ry, w: xs[j] + cw[j] - 0.08 - tx, h: rh, fontSize, bold: j === 0 || !!r.bold });
    }
    hline(s, x, ry + rh, w, i === rs.length - 1 ? { color: INK, w: 1 } : {});
  }
}

// Hero number: one big figure with its meaning, then supporting points. style: "grad" | "tint" | "outline"
// points: [{icon, text}]
async function heroStat(s, { x, y, w, h }, { value, label, text = "", points = [], style = "grad" }) {
  const bh = points.length ? Math.min(2.0, h * 0.46) : h, c = style === "grad" ? WHITE : INK;
  if (style === "grad") await grad(s, x, y, w, bh); else box(s, x, y, w, bh, style === "outline" ? {} : { fill: P.tint, noLine: true });
  T(s, value, { x: x + 0.22, y: y + 0.1, w: w - 0.44, h: bh * 0.5, fontSize: 40, bold: true, color: style === "grad" ? WHITE : P.main, valign: "bottom" });
  T(s, twoLine(label, text, { a: 12, b: 10 }), { x: x + 0.22, y: y + bh * 0.5 + 0.16, w: w - 0.44, h: bh * 0.5 - 0.26, color: c, valign: "top" });
  if (!points.length) return;
  const ph = (h - bh - 0.1) / points.length;
  for (let i = 0; i < points.length; i++) {
    const py = y + bh + 0.1 + i * ph;
    await icon(s, points[i].icon, x + 0.05, py + (ph - 0.26) / 2, 0.26, P.main);
    T(s, points[i].text, { x: x + 0.45, y: py, w: w - 0.5, h: ph, fontSize: 10 });
    if (i < points.length - 1) hline(s, x, py + ph, w);
  }
}

// Verbatim quotes as tiles (interviews, open answers). quotes: [{text, who}]. Quote ONLY words that are in the source.
async function quoteWall(s, { x, y, w, h }, { title, head = "grad", quotes, cols: nc = 2 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), g = 0.12, nr = Math.ceil(quotes.length / nc);
  const tw = (w - g * (nc - 1)) / nc, th = (y + h - top - g * (nr - 1)) / nr;
  for (let i = 0; i < quotes.length; i++) {
    const q = quotes[i], tx = x + (i % nc) * (tw + g), ty = top + Math.floor(i / nc) * (th + g);
    box(s, tx, ty, tw, th, (i + Math.floor(i / nc)) % 2 === 0 ? { fill: P.tint, noLine: true } : {});
    await icon(s, "TbQuote", tx + 0.12, ty + 0.12, 0.3, P.main);
    T(s, q.text, { x: tx + 0.52, y: ty + 0.1, w: tw - 0.64, h: th - 0.42, fontSize: 10, italic: true, valign: "top" });
    T(s, "- " + q.who, { x: tx + 0.52, y: ty + th - 0.32, w: tw - 0.64, h: 0.24, fontSize: 9, bold: true, align: "right" });
  }
}

// Light Gantt: periods across the top, one bar per task. rows: [{icon, label, from, to, text, highlight}] (period indexes, inclusive)
async function gantt(s, { x, y, w, h }, { title, head = "none", periods, rows: rs, labelW = 3.0 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), ph = 0.32, gx = x + labelW, pw = (w - labelW) / periods.length;
  const rh = (y + h - top - ph) / rs.length;
  periods.forEach((p, j) => {
    box(s, gx + j * pw, top, pw - 0.03, ph, j % 2 ? { fill: P.tint, noLine: true } : { fill: P.tint, noLine: true });
    T(s, p, { x: gx + j * pw, y: top, w: pw - 0.03, h: ph, fontSize: 9.5, bold: true, align: "center" });
    if (j) vline(s, gx + j * pw - 0.015, top + ph, h - (top - y) - ph, { dash: "dash" });
  });
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = top + ph + i * rh, bh = Math.min(0.3, rh * 0.55), bx = gx + r.from * pw + 0.05, bw = (r.to - r.from + 1) * pw - 0.13;
    let tx = x; if (r.icon) { await icon(s, r.icon, x, ry + (rh - 0.24) / 2, 0.24, P.main); tx += 0.36; }
    T(s, r.label, { x: tx, y: ry, w: labelW - (tx - x) - 0.1, h: rh, fontSize: 10, bold: true });
    if (r.highlight) await grad(s, bx, ry + (rh - bh) / 2, bw, bh); else box(s, bx, ry + (rh - bh) / 2, bw, bh, { fill: WHITE, lw: 1 });
    if (r.text) T(s, r.text, { x: bx + 0.08, y: ry + (rh - bh) / 2, w: bw - 0.16, h: bh, fontSize: 9, color: r.highlight ? WHITE : INK });
    hline(s, x, ry + rh, w);
  }
}

// Score grid: items x criteria with circle marks (2 = solid, 1 = tinted, 0 = empty outline) and a legend.
// criteria: [...]; rows: [{icon, label, scores: [2,1,0...], highlight}]; legend: [strong, partial, weak]
async function scoreGrid(s, { x, y, w, h }, { criteria, rows: rs, labelW = 2.6, legend = ["Kuat", "Sebagian", "Lemah"] }) {
  const headH = 0.5, legH = 0.3, cw = (w - labelW) / criteria.length, rh = (h - headH - legH - 0.08) / rs.length, d = Math.min(0.3, rh * 0.55);
  const mark = (cx, cy, v) => s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d,
    fill: { color: v === 2 ? P.main : v === 1 ? P.tint : WHITE }, line: { color: v === 0 ? RULE : P.main, width: 1 } });
  criteria.forEach((c, j) => T(s, c, { x: x + labelW + j * cw + 0.04, y, w: cw - 0.08, h: headH, fontSize: 9.5, bold: true, align: "center", valign: "bottom" }));
  hline(s, x, y + headH + 0.02, w, { color: INK, w: 1 });
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = y + headH + 0.04 + i * rh;
    if (r.highlight) box(s, x, ry, w, rh - 0.02, { fill: P.tint, noLine: true });
    let tx = x + 0.06; if (r.icon) { await icon(s, r.icon, tx, ry + (rh - 0.24) / 2, 0.24, P.main); tx += 0.36; }
    T(s, r.label, { x: tx, y: ry, w: labelW - (tx - x), h: rh, fontSize: 10, bold: true });
    r.scores.forEach((v, j) => mark(x + labelW + (j + 0.5) * cw, ry + rh / 2, v));
    hline(s, x, ry + rh, w);
  }
  const ly = y + h - legH; let lx = x + w;
  for (let k = 2; k >= 0; k--) { lx -= 1.25; mark(lx + 0.15, ly + legH / 2, k); T(s, legend[2 - k], { x: lx + 0.38, y: ly, w: 0.85, h: legH, fontSize: 9 }); }
}

// Two panels side by side (now vs target, option A vs B) with a block arrow between; the right one is emphasised.
// left/right: {title, items: [{icon, title, text}]}; arrow: true | false
async function sideBySide(s, { x, y, w, h }, { left, right, arrow = true, emphasis = "right" }) {
  const aw = arrow ? 0.7 : 0.25, pw = (w - aw) / 2;
  for (const [p, px, em] of [[left, x, emphasis === "left"], [right, x + pw + aw, emphasis === "right"]]) {
    const top = y + (await blockHead(s, { x: px, y, w: pw, h: 0.4 }, p.title, em ? "grad" : "line"));
    const bodyH = y + h - top;
    if (em) box(s, px, top - 0.13, pw, bodyH + 0.13, { fill: P.tint, noLine: true });
    const rh = bodyH / p.items.length;
    for (let i = 0; i < p.items.length; i++) {
      const it = p.items[i], ry = top + i * rh;
      await icon(s, it.icon, px + 0.14, ry + (rh - 0.3) / 2, 0.3, em ? P.main : INK);
      T(s, twoLine(it.title, it.text, { b: 9.5 }), { x: px + 0.58, y: ry, w: pw - 0.7, h: rh });
      if (i < p.items.length - 1) hline(s, px + 0.14, ry + rh, pw - 0.28, { color: em ? WHITE : RULE });
    }
  }
  if (arrow) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + pw + 0.12, y: y + h / 2 - 0.25, w: aw - 0.24, h: 0.5, fill: { color: INK }, line: { type: "none" } });
}

// Logic / issue tree: root -> branches -> leaves with elbow connectors.
// root: {icon, title, text}; branches: [{icon, title, leaves: [{title, text}]}]
async function logicTree(s, { x, y, w, h }, { root, branches, gap = 0.14 }) {
  const cg = 0.45, rw = w * 0.19, bw = w * 0.22, lx = x + rw + cg + bw + cg, lw = x + w - lx;
  const nb = branches.length, bandH = (h - gap * (nb - 1)) / nb, rh = Math.min(h, 1.7), ry = y + (h - rh) / 2;
  const bcy = branches.map((_, i) => y + i * (bandH + gap) + bandH / 2), m1 = x + rw + cg / 2;
  hline(s, x + rw, y + h / 2, cg / 2, { color: INK, w: 1 }); vline(s, m1, bcy[0], bcy[nb - 1] - bcy[0], { color: INK, w: 1 });
  await grad(s, x, ry, rw, rh);
  await vstack(s, { x: x + 0.15, y: ry, w: rw - 0.3, h: rh }, [{ icon: root.icon, k: 0.36, color: WHITE },
    { text: root.title, pt: 12, bold: true, color: WHITE }, { text: root.text, pt: 9.5, color: WHITE }], { align: "left", gap: 0.08 });
  for (let i = 0; i < nb; i++) {
    const b = branches[i], by = y + i * (bandH + gap), bx = x + rw + cg, bh = Math.min(bandH, 0.95);
    hline(s, m1, bcy[i], cg / 2, { color: INK, w: 1 });
    box(s, bx, bcy[i] - bh / 2, bw, bh);
    await ring(s, b.icon, bx + 0.1, bcy[i] - 0.22, 0.44);
    T(s, b.title, { x: bx + 0.64, y: bcy[i] - bh / 2, w: bw - 0.72, h: bh, fontSize: 11, bold: true });
    const nl = b.leaves.length, lg = 0.06, lh = (bandH - lg * (nl - 1)) / nl, m2 = bx + bw + cg / 2;
    const lcy = b.leaves.map((_, j) => by + j * (lh + lg) + lh / 2);
    hline(s, bx + bw, bcy[i], cg / 2, { color: INK, w: 1 });
    if (nl > 1) vline(s, m2, lcy[0], lcy[nl - 1] - lcy[0], { color: INK, w: 1 });
    for (let j = 0; j < nl; j++) {
      hline(s, m2, lcy[j], cg / 2, { color: INK, w: 1 });
      box(s, lx, by + j * (lh + lg), lw, lh, { fill: P.tint, noLine: true });
      T(s, twoLine(b.leaves[j].title, b.leaves[j].text, { a: 10, b: 9 }), { x: lx + 0.12, y: by + j * (lh + lg), w: lw - 0.24, h: lh });
    }
  }
}

// Icon list with a value column and an optional total band. rows: [{icon, title, text, note, value}]
async function iconList(s, { x, y, w, h }, { title, head = "grad", rows: rs, total, valueW = 1.4 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), tH = total ? 0.42 : 0;
  const rh = (y + h - tH - (total ? 0.08 : 0) - top) / rs.length, hasV = rs.some((r) => r.value);
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = top + i * rh;
    await ring(s, r.icon, x, ry + (rh - 0.48) / 2, 0.48);
    const runs = [{ text: r.title, options: { bold: true, fontSize: 11, breakLine: true } }, { text: r.text, options: { fontSize: 10, breakLine: !!r.note } }];
    if (r.note) runs.push({ text: r.note, options: { fontSize: 9, italic: true } });
    T(s, runs, { x: x + 0.62, y: ry, w: w - 0.66 - (hasV ? valueW : 0), h: rh });
    if (r.value) T(s, r.value, { x: x + w - valueW, y: ry, w: valueW, h: rh, fontSize: 14, bold: true, color: P.main, align: "right" });
    if (i < rs.length - 1) hline(s, x, ry + rh, w);
  }
  if (total) { hline(s, x, y + h - tH - 0.04, w, { color: INK, w: 1 }); T(s, [{ text: total.label + "  ", options: { bold: true } }, { text: total.value, options: { bold: true, color: P.main } }], { x: x + 0.12, y: y + h - tH, w: w - 0.24, h: tH, fontSize: 11, align: hasV ? "right" : "left" }); }
}

// ================================================================ V3: MORE VARIETY, REAL ASSETS
// Icon grid: N x M tiles, each with a ring, bold title and short text, centred in its tile. items: [{icon, title, text, highlight}]
// style: "outline" (boxed tiles) | "tint" (checkerboard tint) | "plain" (thin rules between tiles, no boxes)
async function iconGrid(s, { x, y, w, h }, { title, head = "grad", cols: nc = 3, items, style = "outline" }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), plain = style === "plain", g = plain ? 0 : 0.1;
  const nr = Math.ceil(items.length / nc), tw = (w - g * (nc - 1)) / nc, th = (y + h - top - g * (nr - 1)) / nr;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], c = i % nc, r = Math.floor(i / nc), tx = x + c * (tw + g), ty = top + r * (th + g), col = it.highlight ? WHITE : INK;
    if (it.highlight) await grad(s, tx, ty, tw, th);
    else if (style === "outline") box(s, tx, ty, tw, th);
    else if (style === "tint") box(s, tx, ty, tw, th, (c + r) % 2 === 0 ? { fill: P.tint, noLine: true } : {});
    if (plain) { if (c) vline(s, tx, ty + 0.12, th - 0.24); if (r) hline(s, tx + 0.12, ty, tw - 0.24); }
    await vstack(s, { x: tx + 0.15, y: ty + 0.06, w: tw - 0.3, h: th - 0.12 }, [{ icon: it.icon, k: Math.min(0.56, th * 0.3), ring: true },
      { text: it.title, pt: 11.5, bold: true, color: col }, { text: it.text, pt: 10, color: col }], { gap: 0.08 });
  }
}

// Staircase: maturity levels or a build-up as square columns rising left to right; the highlighted (default: last) step is gradient.
// steps: [{icon, title, text, highlight}] (3-5). Title and text sit right above each column, centred.
async function stairs(s, { x, y, w, h }, { title, head = "none", steps }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), n = steps.length, g = 0.1, cw = (w - g * (n - 1)) / n, H = y + h - top;
  const band = Math.min(1.3, H * 0.38), maxH = H - band, minH = Math.min(maxH, Math.max(1.3, maxH * 0.35)); // 1.3 in fits ring + number
  const anyHi = steps.some((st) => st.highlight);
  for (let i = 0; i < n; i++) {
    const st = steps[i], colH = minH + (maxH - minH) * (n > 1 ? i / (n - 1) : 1), cx = x + i * (cw + g), cy = y + h - colH;
    const hi = anyHi ? !!st.highlight : i === n - 1;
    if (hi) await grad(s, cx, cy, cw, colH); else box(s, cx, cy, cw, colH, { fill: P.tint, lw: 0.75 });
    await ring(s, st.icon, cx + (cw - 0.52) / 2, cy + 0.16, 0.52);
    T(s, String(i + 1).padStart(2, "0"), { x: cx, y: y + h - 0.5, w: cw, h: 0.42, fontSize: 18, bold: true, color: hi ? WHITE : P.main, align: "center" });
    await vstack(s, { x: cx + 0.05, y: cy - band, w: cw - 0.1, h: band - 0.06 }, [{ text: st.title, pt: 11.5, bold: true }, { text: st.text, pt: 9.5 }], { gap: 0.04 });
  }
}

// Photo panel: a REAL picture (product shot, software screenshot, place, object) in a thin frame, with a caption band and 2-4 icon points.
// layout: "stack" (picture on top, points below) | "side" (picture left, points right). points: [{icon, title, text}]
async function photoPanel(s, { x, y, w, h }, { file, title, head = "line", caption, points = [], layout = "stack", picW = 0.56 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), H = y + h - top;
  let pic, pts;
  if (layout === "side") { const pw = w * picW; pic = { x, y: top, w: pw, h: H }; pts = { x: x + pw + 0.22, y: top, w: w - pw - 0.22, h: H }; }
  else { const ph = points.length ? Math.min(0.5 * points.length, H * 0.42) : 0; pic = { x, y: top, w, h: H - ph - (ph ? 0.12 : 0) }; pts = { x, y: y + h - ph, w, h: ph }; }
  const capH = caption ? 0.32 : 0;
  box(s, pic.x, pic.y, pic.w, pic.h, { line: RULE, lw: 0.75 });
  await picture(s, { x: pic.x + 0.12, y: pic.y + 0.12, w: pic.w - 0.24, h: pic.h - 0.24 - capH }, file, { alt: caption || title || "" });
  if (caption) { box(s, pic.x, pic.y + pic.h - capH, pic.w, capH, { fill: P.tint, noLine: true }); T(s, caption, { x: pic.x + 0.12, y: pic.y + pic.h - capH, w: pic.w - 0.24, h: capH, fontSize: 9, italic: true }); }
  if (!points.length) return;
  const rh = pts.h / points.length;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], ry = pts.y + i * rh;
    await ring(s, p.icon, pts.x, ry + (rh - 0.42) / 2, 0.42);
    T(s, p.title ? twoLine(p.title, p.text || "", { a: 11, b: 9.5 }) : p.text, { x: pts.x + 0.54, y: ry, w: pts.w - 0.56, h: rh, fontSize: 10 });
    if (i < points.length - 1) hline(s, pts.x, ry + rh, pts.w);
  }
}

// Logo wall: grid of tiles, each a brand logo ("contain", centred) over its name and an optional one-line role.
// items: [{file, label, text, highlight}]. Use for ecosystems, integrations, tool stacks, partners, competitors.
async function logoWall(s, { x, y, w, h }, { title, head = "tint", cols: nc = 4, items }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), g = 0.1, nr = Math.ceil(items.length / nc);
  const tw = (w - g * (nc - 1)) / nc, th = (y + h - top - g * (nr - 1)) / nr, labH = items.some((it) => it.text) ? 0.52 : 0.32;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], tx = x + (i % nc) * (tw + g), ty = top + Math.floor(i / nc) * (th + g);
    box(s, tx, ty, tw, th, it.highlight ? { fill: P.tint, lw: 1.25 } : { line: RULE, lw: 0.75 });
    const area = th - labH - 0.26, lh = Math.min(area, 1.25); // logos stay logo-sized, centred in the tile, not blown up
    await picture(s, { x: tx + 0.3, y: ty + 0.14 + (area - lh) / 2, w: tw - 0.6, h: lh }, it.file, { alt: it.label || "logo" });
    hline(s, tx + 0.12, ty + th - labH - 0.04, tw - 0.24);
    T(s, it.text ? twoLine(it.label || "", it.text, { a: 10.5, b: 9 }) : it.label || "", { x: tx + 0.08, y: ty + th - labH, w: tw - 0.16, h: labH - 0.04, fontSize: 10.5, bold: !it.text, align: "center" });
  }
}

// ================================================================ V3b: CONSULTING STAPLES
// Executive summary / argument list: numbered action statements, each with its support and an optional tag on the right.
// rows: [{icon, lead, text, tag}]; the first row can be emphasised with emphasis: 0 (gradient band). Use 3-5 rows.
async function argumentList(s, { x, y, w, h }, { title, head = "line", rows: rs, emphasis = -1, tagW = 1.6 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), g = 0.08, rh = (y + h - top - g * (rs.length - 1)) / rs.length;
  const hasTag = rs.some((r) => r.tag);
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = top + i * (rh + g), em = i === emphasis, c = em ? WHITE : INK;
    if (em) await grad(s, x, ry, w, rh); else box(s, x, ry, w, rh, i % 2 ? { line: RULE, lw: 0.75 } : { fill: P.tint, noLine: true });
    numSquare(s, String(i + 1), x, ry, Math.min(rh, 0.5));
    if (r.icon) await icon(s, r.icon, x + 0.66, ry + (rh - 0.3) / 2, 0.3, em ? WHITE : P.main);
    const tx = x + (r.icon ? 1.1 : 0.7), tw = w - (tx - x) - (hasTag ? tagW + 0.15 : 0.15);
    T(s, [{ text: r.lead, options: { bold: true, fontSize: 12, breakLine: !!r.text } }, ...(r.text ? [{ text: r.text, options: { fontSize: 10 } }] : [])], { x: tx, y: ry, w: tw, h: rh, color: c });
    if (r.tag) { vline(s, x + w - tagW - 0.05, ry + 0.1, rh - 0.2, { color: em ? WHITE : RULE }); T(s, r.tag, { x: x + w - tagW, y: ry, w: tagW - 0.12, h: rh, fontSize: 10, bold: true, color: em ? WHITE : P.main, align: "center" }); }
  }
}

// House framework: roof (ambition, gradient band), pillars (workstreams), foundation (enablers band). Classic strategy "temple".
// roof: {title, text}; pillars: [{icon, title, bullets: [text]}] (3-5); base: [{icon, text}] (2-4)
async function house(s, { x, y, w, h }, { roof, pillars, base }) {
  const roofH = 0.62, baseH = base && base.length ? 0.55 : 0, g = 0.1, n = pillars.length;
  await grad(s, x, y, w, roofH);
  T(s, [{ text: roof.title + (roof.text ? "  " : ""), options: { bold: true, fontSize: 13 } }, ...(roof.text ? [{ text: roof.text, options: { fontSize: 10.5 } }] : [])], { x: x + 0.2, y, w: w - 0.4, h: roofH, color: WHITE, align: "center" });
  const py = y + roofH + g, ph = h - roofH - baseH - g * (baseH ? 2 : 1), pw = (w - 0.3 - g * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const p = pillars[i], px = x + 0.15 + i * (pw + g);
    box(s, px, py, pw, ph);
    await ring(s, p.icon, px + (pw - 0.5) / 2, py + 0.14, 0.5);
    T(s, p.title, { x: px + 0.08, y: py + 0.7, w: pw - 0.16, h: 0.4, fontSize: 11.5, bold: true, align: "center" });
    hline(s, px + 0.15, py + 1.12, pw - 0.3, { color: P.main, w: 1 });
    const bt = py + 1.2, bh = Math.min(0.5, (ph - 1.3) / p.bullets.length), b0 = bt + (py + ph - 0.08 - bt - bh * p.bullets.length) / 2;
    p.bullets.forEach((b, j) => { arrowMark(s, px + 0.06, b0 + j * bh, bh, { w: 0.22, fontSize: 9 }); T(s, b, { x: px + 0.3, y: b0 + j * bh, w: pw - 0.38, h: bh, fontSize: 9.5 }); });
  }
  if (!baseH) return;
  const by = y + h - baseH, bw = w / base.length;
  box(s, x, by, w, baseH, { fill: P.tint, noLine: true });
  for (let i = 0; i < base.length; i++) {
    const bx = x + i * bw;
    if (i) vline(s, bx, by + 0.1, baseH - 0.2, { color: WHITE, w: 1.5 });
    await icon(s, base[i].icon, bx + 0.18, by + (baseH - 0.26) / 2, 0.26, P.main);
    T(s, base[i].text, { x: bx + 0.55, y: by, w: bw - 0.65, h: baseH, fontSize: 10, bold: true });
  }
}

// Heatmap: rows x columns, each cell shaded by level 0-3 (white, tint, main, deep) with optional short text; legend below.
// cols: [..]; rows: [{icon, label, cells: [level | {v, text}]}]; legend: [4 labels for levels 0-3]
async function heatmap(s, { x, y, w, h }, { title, head = "none", cols: hd, rows: rs, legend = ["None", "Low", "Medium", "High"], labelW = 2.4 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), headH = 0.42, legH = legend ? 0.32 : 0, g = 0.05;
  const cw = (w - labelW) / hd.length, rh = (y + h - top - headH - legH - 0.08) / rs.length;
  const fill = [WHITE, P.tint, P.main, P.deep], fg = [INK, INK, WHITE, WHITE];
  hd.forEach((c, j) => T(s, c, { x: x + labelW + j * cw, y: top, w: cw, h: headH, fontSize: 9.5, bold: true, align: "center", valign: "bottom" }));
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = top + headH + 0.04 + i * rh;
    let tx = x; if (r.icon) { await icon(s, r.icon, x, ry + (rh - 0.24) / 2, 0.24, P.main); tx += 0.36; }
    T(s, r.label, { x: tx, y: ry, w: labelW - (tx - x) - 0.1, h: rh, fontSize: 10, bold: true });
    r.cells.forEach((cell, j) => {
      const v = typeof cell === "object" ? cell.v : cell, t = typeof cell === "object" ? cell.text : "";
      box(s, x + labelW + j * cw + g / 2, ry + g / 2, cw - g, rh - g, v === 0 ? { line: RULE, lw: 0.75 } : { fill: fill[v], noLine: true });
      if (t) T(s, t, { x: x + labelW + j * cw + 0.06, y: ry, w: cw - 0.12, h: rh, fontSize: 9, bold: v >= 2, color: fg[v], align: "center" });
    });
  }
  const ly = y + h - legH; let lx = x + w;
  if (legend) for (let k = 3; k >= 0; k--) { lx -= 1.25; box(s, lx, ly + 0.08, 0.3, legH - 0.16, k === 0 ? { line: RULE, lw: 0.75 } : { fill: fill[k], noLine: true }); T(s, legend[k], { x: lx + 0.36, y: ly, w: 0.86, h: legH, fontSize: 9 }); }
}

// (heatmap: legend: null drops the legend row when a panel title already explains the shades.)
// Stacked columns: mix or share per group (100% or absolute). series: 2-4 legend names; items: [{label, values: [...], total}]
// fmt: formats absolute segment values (e.g. v => cd.numFmt(v, { lang: "id" }) for thousands separators).
// Segments use deep, main, tint and white (outlined), in that order; the value prints inside when the segment is tall enough.
async function stackedBars(s, { x, y, w, h }, { title, head = "grad", series, items, percent = true, note, unit = "%", fmt = String }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), noteH = note ? 0.3 : 0, legH = 0.3, labH = 0.42, totH = percent ? 0 : 0.26;
  const fills = [P.deep, P.main, P.tint, WHITE], fg = [WHITE, WHITE, INK, INK];
  const step = Math.min(1.95, w / series.length); let lx = x; // legend stays inside the block width
  series.forEach((sr, k) => { box(s, lx, top + 0.08, 0.16, 0.16, k === 3 ? { line: INK, lw: 0.75 } : { fill: fills[k], noLine: true }); T(s, sr, { x: lx + 0.22, y: top, w: step - 0.27, h: legH, fontSize: 9 }); lx += step; });
  const base = y + h - noteH - labH, ah = base - top - legH - 0.1 - totH, n = items.length, cw = w / n, bw = Math.min(1.1, cw * 0.58);
  const M = percent ? 100 : Math.max(...items.map((it) => it.values.reduce((a, b) => a + b, 0)));
  hline(s, x, base, w, { color: INK, w: 1 });
  for (let i = 0; i < n; i++) {
    const it = items[i], sum = it.values.reduce((a, b) => a + b, 0), bx = x + i * cw + (cw - bw) / 2;
    let cy = base;
    it.values.forEach((v, k) => {
      const share = percent ? (v / sum) * 100 : v, sh = ah * share / M; cy -= sh;
      box(s, bx, cy, bw, sh, k === 3 ? { line: INK, lw: 0.75 } : { fill: fills[k], line: WHITE, lw: 0.75 });
      if (sh > 0.24) T(s, percent ? Math.round(share) + unit : fmt(v), { x: bx, y: cy, w: bw, h: sh, fontSize: 9.5, bold: true, color: fg[k], align: "center" });
    });
    if (!percent) T(s, it.total ?? String(sum), { x: x + i * cw, y: cy - totH, w: cw, h: totH, fontSize: 10, bold: true, align: "center" });
    T(s, it.label, { x: x + i * cw + 0.04, y: base + 0.05, w: cw - 0.08, h: labH - 0.05, fontSize: 9.5, align: "center", valign: "top" });
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// Bubble chart: options placed on two axes (0-1 each), bubble area = size; dashed mid-lines split it into four zones.
// items: [{label, x, y, size, highlight}]; size is relative (largest = biggest bubble). Full circles only.
async function bubbleChart(s, { x, y, w, h }, { title, head = "none", xAxis, yAxis, items, xLow = "Low", xHigh = "High", yLow = "Low", yHigh = "High", zones }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), ax = 0.5, gx = x + ax, gy = top, gw = w - ax, gh = y + h - top - 0.42;
  s.addShape(pres.shapes.LINE, { x: x + 0.38, y: gy, w: 0, h: gh, line: { color: INK, width: 1, beginArrowType: "triangle" } });
  s.addShape(pres.shapes.LINE, { x: gx, y: gy + gh + 0.08, w: gw, h: 0, line: { color: INK, width: 1, endArrowType: "triangle" } });
  T(s, yAxis, { x: x + 0.15 - gh / 2, y: gy + gh / 2 - 0.13, w: gh, h: 0.26, rotate: 270, fontSize: 10, bold: true, align: "center" });
  T(s, xAxis, { x: gx + 1.3, y: gy + gh + 0.12, w: gw - 2.6, h: 0.28, fontSize: 10, bold: true, align: "center" });
  T(s, xLow, { x: gx, y: gy + gh + 0.12, w: 1.2, h: 0.28, fontSize: 9 }); T(s, xHigh, { x: gx + gw - 1.2, y: gy + gh + 0.12, w: 1.2, h: 0.28, fontSize: 9, align: "right" });
  T(s, yHigh, { x, y: gy, w: 0.32, h: 0.5, fontSize: 9, rotate: 270, align: "center" }); T(s, yLow, { x, y: gy + gh - 0.5, w: 0.32, h: 0.5, fontSize: 9, rotate: 270, align: "center" });
  vline(s, gx + gw / 2, gy, gh, { dash: "dash" }); hline(s, gx, gy + gh / 2, gw, { dash: "dash" });
  if (zones) zones.forEach((z, i) => T(s, z, { x: gx + (i % 2) * gw / 2 + 0.1, y: gy + Math.floor(i / 2) * gh / 2 + 0.06, w: gw / 2 - 0.2, h: 0.26, fontSize: 9, italic: true, color: MUTED, align: i % 2 ? "right" : "left" }));
  const M = Math.max(...items.map((it) => it.size)), dMax = Math.min(1.3, gh * 0.3);
  for (const it of items) {
    const d = Math.max(0.3, dMax * Math.sqrt(it.size / M)), cx = gx + 0.2 + it.x * (gw - 0.4), cy = gy + 0.2 + (1 - it.y) * (gh - 0.4);
    s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: it.highlight ? P.main : P.tint }, line: { color: P.main, width: 1 } });
    const right = it.x < 0.7;
    T(s, it.label, { x: right ? cx + d / 2 + 0.06 : cx - d / 2 - 1.56, y: cy - 0.2, w: 1.5, h: 0.4, fontSize: 9.5, bold: !!it.highlight, align: right ? "left" : "right" });
  }
}

// Slope chart: each item's value at two points (before/after, two years); highlighted lines in accent, others grey.
// items: [{label, a, b, aText, bText, highlight}]
async function slope(s, { x, y, w, h }, { title, head = "none", left, right, items, max, labelW: lw0 = 2.3 }) {
  const labelW = Math.min(lw0, w * 0.27); // keep at least ~40% of the width for the slopes themselves
  const top = y + (await blockHead(s, { x, y, w }, title, head)), hh = 0.34, x1 = x + labelW + 0.55, x2 = x + w - labelW - 0.55;
  T(s, left, { x: x1 - 0.8, y: top, w: 1.6, h: hh, fontSize: 11, bold: true, align: "center" }); T(s, right, { x: x2 - 0.8, y: top, w: 1.6, h: hh, fontSize: 11, bold: true, align: "center" });
  const gy = top + hh + 0.2, gh = y + h - gy - 0.15, vals = items.flatMap((i) => [i.a, i.b]), M = max || Math.max(...vals), m = Math.min(0, ...vals);
  const Y = (v) => gy + gh - (gh * (v - m)) / (M - m || 1);
  vline(s, x1, gy - 0.1, gh + 0.2, { color: INK, w: 1 }); vline(s, x2, gy - 0.1, gh + 0.2, { color: INK, w: 1 });
  for (const it of [...items].sort((p, q) => !!p.highlight - !!q.highlight)) {
    const c = it.highlight ? P.main : RULE, ya = Y(it.a), yb = Y(it.b);
    line2(s, x1, ya, x2, yb, { color: c, w: it.highlight ? 2.25 : 1.25 });
    for (const [xx, yy] of [[x1, ya], [x2, yb]]) s.addShape(pres.shapes.OVAL, { x: xx - 0.07, y: yy - 0.07, w: 0.14, h: 0.14, fill: { color: it.highlight ? P.main : WHITE }, line: { color: it.highlight ? P.main : MUTED, width: 1 } });
    T(s, [{ text: (it.aText ?? String(it.a)) + "  ", options: { bold: true } }, { text: it.label }], { x: x, y: ya - 0.14, w: labelW + 0.45, h: 0.28, fontSize: 9.5, align: "right", color: it.highlight ? P.main : INK });
    T(s, [{ text: (it.bText ?? String(it.b)) + "  ", options: { bold: true } }, { text: it.label }], { x: x2 + 0.12, y: yb - 0.14, w: labelW + 0.45, h: 0.28, fontSize: 9.5, color: it.highlight ? P.main : INK });
  }
}

// ================================================================ V4: MORE SHAPES OF ARGUMENT
// Straight connector with an arrowhead at (x2, y2).
const arrowLine = (s, x1, y1, x2, y2, o = {}) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(0.001, Math.abs(x2 - x1)), h: Math.max(0.001, Math.abs(y2 - y1)),
  flipH: x2 < x1, flipV: y2 < y1, line: { color: o.color || P.main, width: o.w || 1.25, endArrowType: "triangle" } });

// Venn: 2 or 3 overlapping full circles (tinted, see-through), a label inside each, and the overlap named in the middle.
// sets: [{icon, title, text}] (2-3); overlap: {title, text}
async function venn(s, { x, y, w, h }, { sets, overlap }) {
  const n = sets.length, d = n === 2 ? Math.min(h * 0.95, w * 0.62) : Math.min(h * 0.64, w * 0.5), cx = x + w / 2, cy = y + h / 2;
  const off = d * 0.3, pos = n === 2 ? [[cx - off, cy], [cx + off, cy]] : [[cx, cy - off * 0.95], [cx - off * 1.05, cy + off * 0.75], [cx + off * 1.05, cy + off * 0.75]];
  pos.forEach(([px, py], i) => s.addShape(pres.shapes.OVAL, { x: px - d / 2, y: py - d / 2, w: d, h: d, fill: { color: i === 0 ? P.main : P.light, transparency: i === 0 ? 82 : 86 }, line: { color: P.main, width: 1 } }));
  for (let i = 0; i < n; i++) {
    const [px, py] = pos[i], dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1, lx = px + (dx / len) * d * 0.2, ly = py + (dy / len) * d * 0.2, bw = d * 0.5;
    await vstack(s, { x: lx - bw / 2, y: ly - d * 0.25, w: bw, h: d * 0.5 }, [{ icon: sets[i].icon, k: 0.42, ring: true }, { text: sets[i].title, pt: 11.5, bold: true }, { text: sets[i].text, pt: 9.5 }], { gap: 0.05 });
  }
  if (overlap) {
    const ow = n === 2 ? d * 0.34 : d * 0.42, oy = n === 2 ? cy : cy + off * 0.15;
    box(s, cx - ow / 2, oy - 0.36, ow, 0.72, { fill: P.main, noLine: true });
    T(s, overlap.text ? twoLine(overlap.title, overlap.text, { a: 10.5, b: 9 }) : overlap.title, { x: cx - ow / 2 + 0.06, y: oy - 0.36, w: ow - 0.12, h: 0.72, fontSize: 10.5, bold: !overlap.text, color: WHITE, align: "center" });
  }
}

// Milestones: a horizontal line with dated points; labels alternate above and below so 5-8 milestones fit without crowding.
// items: [{date, icon, title, text, highlight}]
async function milestones(s, { x, y, w, h }, { title, head = "none", items }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), H = y + h - top, ly = top + H / 2, n = items.length, cw = w / n, bh = H / 2 - 0.42;
  s.addShape(pres.shapes.LINE, { x, y: ly, w, h: 0, line: { color: INK, width: 1.5, endArrowType: "triangle" } });
  for (let i = 0; i < n; i++) {
    const it = items[i], mx = x + i * cw + cw / 2, up = i % 2 === 0, hi = !!it.highlight;
    s.addShape(pres.shapes.OVAL, { x: mx - 0.11, y: ly - 0.11, w: 0.22, h: 0.22, fill: { color: hi ? P.main : WHITE }, line: { color: P.main, width: 1.5 } });
    T(s, it.date, { x: mx - cw / 2, y: up ? ly + 0.14 : ly - 0.38, w: cw, h: 0.24, fontSize: 10, bold: true, color: P.main, align: "center" });
    const by = up ? top : ly + 0.42, bw = Math.min(cw * 1.7, 2.6), bx = Math.min(Math.max(x, mx - bw / 2), x + w - bw); // boxes stay inside the rect
    vline(s, mx, up ? by + bh : ly + 0.11, up ? ly - 0.11 - (by + bh) : by - ly - 0.11, { color: P.main, w: 1 });
    if (hi) await grad(s, bx, by, bw, bh); else box(s, bx, by, bw, bh, { fill: P.tint, noLine: true });
    await vstack(s, { x: bx + 0.1, y: by, w: bw - 0.2, h: bh }, [{ icon: it.icon, k: 0.3, color: hi ? WHITE : P.main }, { text: it.title, pt: 11, bold: true, color: hi ? WHITE : INK }, { text: it.text, pt: 9.5, color: hi ? WHITE : INK }], { gap: 0.04 });
  }
}

// Statement: one big sentence that carries the slide (the "so what"), with 2-4 proof points under or beside it.
// style: "grad" | "tint" | "outline"; layout: "top" (statement band, points in a row) | "left" (statement panel, points stacked)
async function statement(s, { x, y, w, h }, { text, sub, points = [], style = "grad", layout = "top" }) {
  const left = layout === "left", sw = left ? w * 0.48 : w, sh = left ? h : (points.length ? Math.min(h * 0.5, 2.3) : h), c = style === "grad" ? WHITE : INK;
  if (style === "grad") await grad(s, x, y, sw, sh); else box(s, x, y, sw, sh, style === "outline" ? { lw: 1.5 } : { fill: P.tint, noLine: true });
  T(s, "“", { x: x + 0.2, y: y + 0.08, w: 0.6, h: 0.6, fontSize: 40, bold: true, color: style === "grad" ? WHITE : P.main, valign: "top" });
  T(s, [{ text, options: { bold: true, fontSize: 20, breakLine: !!sub } }, ...(sub ? [{ text: sub, options: { fontSize: 11 } }] : [])], { x: x + 0.75, y, w: sw - 1.0, h: sh, color: c, valign: "middle" });
  if (!points.length) return;
  if (left) {
    const px = x + sw + 0.25, pw = w - sw - 0.25, ph = h / points.length;
    for (let i = 0; i < points.length; i++) {
      const p = points[i], py = y + i * ph;
      await ring(s, p.icon, px, py + (ph - 0.5) / 2, 0.5);
      T(s, twoLine(p.title, p.text, { a: 11.5, b: 10 }), { x: px + 0.65, y: py, w: pw - 0.7, h: ph });
      if (i < points.length - 1) hline(s, px, py + ph, pw);
    }
  } else {
    const py = y + sh + 0.18, ph = y + h - py, pw = w / points.length;
    for (let i = 0; i < points.length; i++) {
      const p = points[i], px = x + i * pw;
      if (i) vline(s, px, py + 0.1, ph - 0.2);
      await vstack(s, { x: px + 0.2, y: py, w: pw - 0.4, h: ph }, [{ icon: p.icon, k: 0.5, ring: true }, { text: p.title, pt: 11.5, bold: true }, { text: p.text, pt: 10 }], { gap: 0.06 });
    }
  }
}

// Org / governance tree, top-down: one root, 2-5 children, each with a short list under it. Elbow connectors.
// root: {icon, title, text}; children: [{icon, title, text, items: [text], highlight}]
async function orgTree(s, { x, y, w, h }, { root, children }) {
  const n = children.length, g = 0.15, rw = Math.min(4.2, Math.max(3.0, w * 0.45)), rh = 0.8, cw = (w - g * (n - 1)) / n, cy = y + rh + 0.5, ch = y + h - cy;
  await grad(s, x + (w - rw) / 2, y, rw, rh);
  await ring(s, root.icon, x + (w - rw) / 2 + 0.12, y + (rh - 0.46) / 2, 0.46);
  T(s, twoLine(root.title, root.text || "", { a: 12, b: 9.5 }), { x: x + (w - rw) / 2 + 0.7, y, w: rw - 0.8, h: rh, color: WHITE });
  const mid = y + rh + 0.25, xs = children.map((_, i) => x + i * (cw + g) + cw / 2);
  vline(s, x + w / 2, y + rh, 0.25, { color: INK, w: 1 }); hline(s, xs[0], mid, xs[n - 1] - xs[0], { color: INK, w: 1 });
  for (let i = 0; i < n; i++) {
    const c = children[i], bx = x + i * (cw + g);
    vline(s, xs[i], mid, cy - mid, { color: INK, w: 1 });
    box(s, bx, cy, cw, ch, c.highlight ? { fill: P.tint, lw: 1.25 } : {});
    await ring(s, c.icon, bx + 0.12, cy + 0.12, 0.46);
    T(s, twoLine(c.title, c.text || "", { a: 11, b: 9 }), { x: bx + 0.66, y: cy + 0.06, w: cw - 0.74, h: 0.58 });
    hline(s, bx + 0.12, cy + 0.7, cw - 0.24, { color: P.main, dash: "dash", w: 1 });
    const its = c.items || [], ih = Math.min(0.45, (ch - 0.82) / Math.max(1, its.length)), i0 = cy + 0.76 + (ch - 0.82 - ih * its.length) / 2;
    its.forEach((t, j) => { arrowMark(s, bx + 0.08, i0 + j * ih, ih, { w: 0.22, fontSize: 9 }); T(s, t, { x: bx + 0.32, y: i0 + j * ih, w: cw - 0.42, h: ih, fontSize: 9.5 }); });
  }
}

// Cycle: 3-6 steps on a circle around a centre idea, joined by arrows (a loop that repeats: flywheel, review rhythm).
// center: {title, text}; steps: [{icon, title, text}]
async function cycle(s, { x, y, w, h }, { center, steps }) {
  const n = steps.length, cx = x + w / 2, cy = y + h / 2, R = Math.min(h / 2 - 0.45, w / 2 - 1.9), d = 0.62, cd2 = Math.min(R * 1.05, 2.0);
  s.addShape(pres.shapes.OVAL, { x: cx - cd2 / 2, y: cy - cd2 / 2, w: cd2, h: cd2, fill: { color: P.tint }, line: { color: P.main, width: 1 } });
  T(s, twoLine(center.title, center.text || "", { a: 12, b: 9.5 }), { x: cx - cd2 * 0.4, y: cy - cd2 * 0.3, w: cd2 * 0.8, h: cd2 * 0.6, align: "center" });
  const pts = steps.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a), a]; });
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), k = (d / 2 + 0.08) / L;
    arrowLine(s, x1 + dx * k, y1 + dy * k, x2 - dx * k, y2 - dy * k);
  }
  for (let i = 0; i < n; i++) {
    const [px, py, a] = pts[i], st = steps[i], right = Math.cos(a) > 0.2, leftSide = Math.cos(a) < -0.2, lw = 1.75;
    await ring(s, st.icon, px - d / 2, py - d / 2, d, { fill: WHITE });
    const tx = right ? px + d / 2 + 0.1 : leftSide ? px - d / 2 - 0.1 - lw : px + d / 2 + 0.1;
    T(s, twoLine(st.title, st.text || "", { a: 11, b: 9 }), { x: tx, y: py - 0.4, w: lw, h: 0.8, align: leftSide ? "right" : "left" });
  }
}

module.exports = {
  PALETTES, INK, WHITE, RULE, MUTED, L, tb, CONTENT,
  createDeck, palette: () => P,
  // layout helpers
  cols, rows, rowsFixed,
  // primitives
  T, box, hline, vline, line2, icon, isLogo, grad, header, blockHead, ring, numSquare, twoLine, arrowMark, clean, noteBox, vstack, textH,
  // blocks (v1)
  kpiStrip, statusTable, timeline, chain, matrix, stackPanel, cardGrid, numberStrip, verdictStrip, butterfly, noteTiles, callout, flowRows,
  picture, assetStrip, svgAsset,
  // blocks (v2)
  processH, barCompare, barRank, columnChart, waterfall, quadrant, pyramid, hubSpoke, table, heroStat, quoteWall, gantt, scoreGrid,
  sideBySide, logicTree, iconList,
  // blocks (v3)
  iconGrid, stairs, photoPanel, logoWall, argumentList, house, heatmap, stackedBars, bubbleChart, slope,
  // blocks (v4)
  venn, milestones, statement, orgTree, cycle, arrowLine,
  // blocks (v5)
  driverTree, marimekko, dumbbell, annotatedPicture, prosCons, fourBox, spectrum, textColumns, questionGrid, zigzag,
  // v6: editable charts, data, numbers, footnotes
  nativeChart, readData, numFmt, sup, fullPalette, saveProfile, loadProfile, listProfiles,
};

// ================================================================ V5: NEW STRUCTURES (so slides differ in build, not only in skin)
// Value driver tree, left to right: a value at each node and the operator that links siblings (x, +, -).
// root: {label, value}; children: [{label, value, op, children: [{label, value, op}]}] - op sits between a node and the one above it.
async function driverTree(s, { x, y, w, h }, { root, children }) {
  const cg = 0.55, colW = (w - 2 * cg) / 3, nw = Math.min(colW, 3.0), x1 = x, x2 = x + colW + cg, x3 = x + 2 * (colW + cg);
  const leaves = children.reduce((a, c) => a + Math.max(1, (c.children || []).length), 0), lh = h / leaves, nh = Math.min(0.78, lh - 0.12);
  const node = async (nx, cy, n, hi) => {
    if (hi) await grad(s, nx, cy - nh / 2, nw, nh); else box(s, nx, cy - nh / 2, nw, nh, { fill: P.tint, noLine: true });
    T(s, [{ text: n.value, options: { bold: true, fontSize: 15, color: hi ? WHITE : P.main, breakLine: true } }, { text: n.label, options: { fontSize: 9.5, color: hi ? WHITE : INK } }], { x: nx + 0.12, y: cy - nh / 2, w: nw - 0.24, h: nh });
  };
  const op = (cx, cy, t) => { s.addShape(pres.shapes.OVAL, { x: cx - 0.15, y: cy - 0.15, w: 0.3, h: 0.3, fill: { color: WHITE }, line: { color: INK, width: 1 } }); T(s, t, { x: cx - 0.15, y: cy - 0.15, w: 0.3, h: 0.3, fontSize: 11, bold: true, align: "center" }); };
  let k = 0; const cys = [];
  for (const c of children) {
    const nl = Math.max(1, (c.children || []).length), top = y + k * lh, cy = top + (nl * lh) / 2; cys.push(cy);
    const lcy = (c.children || []).map((_, j) => top + (j + 0.5) * lh), mx = x2 + nw + cg / 2;
    if (lcy.length) { hline(s, x2 + nw, cy, cg / 2, { color: INK, w: 1 }); vline(s, mx, lcy[0], lcy[lcy.length - 1] - lcy[0], { color: INK, w: 1 }); }
    for (let j = 0; j < lcy.length; j++) { hline(s, mx, lcy[j], cg / 2, { color: INK, w: 1 }); await node(x3, lcy[j], c.children[j], false); if (j && c.children[j].op) op(mx, (lcy[j - 1] + lcy[j]) / 2, c.children[j].op); }
    k += nl;
  }
  const rcy = y + h / 2, m1 = x1 + nw + cg / 2;
  hline(s, x1 + nw, rcy, cg / 2, { color: INK, w: 1 }); vline(s, m1, cys[0], cys[cys.length - 1] - cys[0], { color: INK, w: 1 });
  for (let i = 0; i < children.length; i++) { hline(s, m1, cys[i], x2 - m1, { color: INK, w: 1 }); await node(x2, cys[i], children[i], !!children[i].highlight); if (i && children[i].op) op(m1, (cys[i - 1] + cys[i]) / 2, children[i].op); }
  await node(x1, rcy, root, true);
}

// Marimekko: column WIDTH = size of each group, segment HEIGHT = mix inside it. series: 2-4 names; items: [{label, values: [...]}]
async function marimekko(s, { x, y, w, h }, { title, head = "none", series, items, note }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), legH = 0.3, labH = 0.46, noteH = note ? 0.3 : 0;
  const fills = [P.deep, P.main, P.tint, WHITE], fg = [WHITE, WHITE, INK, INK];
  const step = Math.min(1.95, w / series.length); let lx = x; // legend stays inside the block width
  series.forEach((sr, k) => { box(s, lx, top + 0.08, 0.16, 0.16, k === 3 ? { line: INK, lw: 0.75 } : { fill: fills[k], noLine: true }); T(s, sr, { x: lx + 0.22, y: top, w: step - 0.27, h: legH, fontSize: 9 }); lx += step; });
  const gy = top + legH + 0.08, gh = y + h - noteH - labH - gy, tot = items.reduce((a, it) => a + it.values.reduce((p, q) => p + q, 0), 0);
  let cx = x;
  for (const it of items) {
    const sum = it.values.reduce((p, q) => p + q, 0), cw = (w * sum) / tot; let cy = gy + gh;
    it.values.forEach((v, k) => { const sh = (gh * v) / sum; cy -= sh; box(s, cx, cy, cw, sh, k === 3 ? { line: INK, lw: 0.75 } : { fill: fills[k], line: WHITE, lw: 1 }); if (sh > 0.26 && cw > 0.5) T(s, Math.round((v / sum) * 100) + "%", { x: cx, y: cy, w: cw, h: sh, fontSize: 9.5, bold: true, color: fg[k], align: "center" }); });
    T(s, twoLine(it.label, Math.round((sum / tot) * 100) + "% of total", { a: 10, b: 9 }), { x: cx + 0.02, y: gy + gh + 0.04, w: cw - 0.04, h: labH - 0.04, align: "center", valign: "top" });
    cx += cw;
  }
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// Dumbbell: two dots per row on a shared scale (before -> after, us vs benchmark), joined by a bar; gap printed on the right.
// rows: [{icon, label, a, b, aText, bText, gap}]; legend: [labelA, labelB]
async function dumbbell(s, { x, y, w, h }, { title, head = "none", legend = ["Before", "After"], rows: rs, min = 0, max, labelW: lw0 = 2.6 }) {
  const labelW = Math.min(lw0, w * 0.3), top = y + (await blockHead(s, { x, y, w }, title, head)), gx = x + labelW, gw = w - labelW - (rs.some((r) => r.gap) ? 0.9 : 0.1), M = max || Math.max(...rs.flatMap((r) => [r.a, r.b]));
  const X = (v) => gx + 0.3 + ((gw - 1.2) * (v - min)) / (M - min || 1); // room for the value label right of the dot
  s.addShape(pres.shapes.OVAL, { x: gx, y: top + 0.08, w: 0.16, h: 0.16, fill: { color: WHITE }, line: { color: P.main, width: 1.5 } }); T(s, legend[0], { x: gx + 0.22, y: top, w: 1.6, h: 0.3, fontSize: 9 });
  s.addShape(pres.shapes.OVAL, { x: gx + 1.9, y: top + 0.08, w: 0.16, h: 0.16, fill: { color: P.main }, line: { color: P.main, width: 1.5 } }); T(s, legend[1], { x: gx + 2.12, y: top, w: 1.6, h: 0.3, fontSize: 9 });
  const r0 = top + 0.4, rh = (y + h - r0) / rs.length;
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], cy = r0 + i * rh + rh / 2, xa = X(r.a), xb = X(r.b);
    let tx = x; if (r.icon) { await icon(s, r.icon, x, cy - 0.12, 0.24, P.main); tx += 0.36; }
    T(s, r.label, { x: tx, y: cy - rh / 2, w: labelW - (tx - x) - 0.1, h: rh, fontSize: 10, bold: true });
    hline(s, gx + 0.3, cy, gw - 0.6, { dash: "dash" });
    box(s, Math.min(xa, xb), cy - 0.035, Math.abs(xb - xa), 0.07, { fill: P.tint, noLine: true });
    s.addShape(pres.shapes.OVAL, { x: xa - 0.12, y: cy - 0.12, w: 0.24, h: 0.24, fill: { color: WHITE }, line: { color: P.main, width: 1.5 } });
    s.addShape(pres.shapes.OVAL, { x: xb - 0.12, y: cy - 0.12, w: 0.24, h: 0.24, fill: { color: P.main }, line: { color: P.main, width: 1.5 } });
    const ab = xa <= xb;
    T(s, r.aText ?? String(r.a), { x: ab ? xa - 0.9 : xa + 0.16, y: cy - 0.3, w: 0.74, h: 0.22, fontSize: 9, align: ab ? "right" : "left" });
    T(s, r.bText ?? String(r.b), { x: ab ? xb + 0.16 : xb - 0.9, y: cy - 0.3, w: 0.74, h: 0.22, fontSize: 9, bold: true, color: P.main, align: ab ? "left" : "right" });
    if (r.gap) T(s, r.gap, { x: x + w - 0.95, y: cy - rh / 2, w: 0.95, h: rh, fontSize: 12, bold: true, color: P.main, align: "right" });
    if (i < rs.length - 1) hline(s, x, cy + rh / 2, w);
  }
}

// Annotated picture: a REAL screenshot or photo with numbered markers on it and the matching numbered notes beside it.
// marks: [{x, y, title, text}] with x/y as 0-1 of the picture; side: "left" (picture left) | "right"; caption = credit.
async function annotatedPicture(s, { x, y, w, h }, { file, marks, side = "left", picW = 0.6, caption, title, head = "none" }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), H = y + h - top, pw = w * picW, px = side === "left" ? x : x + w - pw, nx = side === "left" ? x + pw + 0.25 : x, nw = w - pw - 0.25;
  const capH = caption ? 0.3 : 0;
  box(s, px, top, pw, H, { line: RULE, lw: 0.75 });
  const pr = await picture(s, { x: px + 0.12, y: top + 0.12, w: pw - 0.24, h: H - 0.24 - capH }, file, { alt: caption || "annotated picture" });
  if (caption) T(s, caption, { x: px + 0.12, y: top + H - capH, w: pw - 0.24, h: capH, fontSize: 9, italic: true, color: MUTED });
  const nh = H / marks.length;
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i], mx = pr.x + m.x * pr.w, my = pr.y + m.y * pr.h;
    s.addShape(pres.shapes.OVAL, { x: mx - 0.17, y: my - 0.17, w: 0.34, h: 0.34, fill: { color: P.main }, line: { color: WHITE, width: 1.5 } });
    T(s, String(i + 1), { x: mx - 0.17, y: my - 0.17, w: 0.34, h: 0.34, fontSize: 11, bold: true, color: WHITE, align: "center" });
    const ny = top + i * nh;
    numSquare(s, String(i + 1), nx, ny + (nh - 0.4) / 2, 0.4);
    T(s, twoLine(m.title, m.text || "", { a: 11, b: 9.5 }), { x: nx + 0.52, y: ny, w: nw - 0.54, h: nh });
    if (i < marks.length - 1) hline(s, nx, ny + nh, nw);
  }
}

// Pros and cons: two lists with check / cross icons, and an optional verdict band under them.
// pros/cons: {title, items: [text]}; verdict: {icon, lead, text}
async function prosCons(s, { x, y, w, h }, { pros, cons, verdict }) {
  const vh = verdict ? 0.6 : 0, g = 0.25, cw = (w - g) / 2, ch = h - vh - (verdict ? 0.15 : 0);
  for (const [p, cx, ok] of [[pros, x, true], [cons, x + cw + g, false]]) {
    const hh = 0.42;
    box(s, cx, y, cw, hh, ok ? { fill: P.tint, noLine: true } : { fill: INK, noLine: true });
    await icon(s, ok ? "TbThumbUp" : "TbThumbDown", cx + 0.14, y + 0.09, 0.24, ok ? P.main : WHITE);
    T(s, p.title, { x: cx + 0.5, y, w: cw - 0.6, h: hh, fontSize: 12, bold: true, color: ok ? INK : WHITE });
    const rh = (ch - hh - 0.06) / p.items.length;
    for (let i = 0; i < p.items.length; i++) {
      const ry = y + hh + 0.06 + i * rh;
      await icon(s, ok ? "TbCircleCheck" : "TbCircleX", cx + 0.12, ry + (rh - 0.26) / 2, 0.26, ok ? P.main : INK);
      T(s, p.items[i], { x: cx + 0.52, y: ry, w: cw - 0.6, h: rh, fontSize: 10.5 });
      if (i < p.items.length - 1) hline(s, cx, ry + rh, cw);
    }
  }
  if (verdict) await callout(s, { x, y: y + h - vh, w, h: vh }, { icon: verdict.icon || "TbScale", lead: verdict.lead, text: verdict.text, outline: true });
}

// Four boxes (no axes): four list panels with a head band; one may be highlighted (strengths / weaknesses / opportunities / threats, or any 4 lenses).
// boxes: [{icon, title, items: [text], highlight}]
async function fourBox(s, { x, y, w, h }, { boxes }) {
  const g = 0.12, bw = (w - g) / 2, bh = (h - g) / 2, hh = 0.44;
  for (let i = 0; i < 4; i++) {
    const b = boxes[i], bx = x + (i % 2) * (bw + g), by = y + Math.floor(i / 2) * (bh + g), hi = !!b.highlight;
    box(s, bx, by, bw, bh);
    if (hi) await grad(s, bx, by, bw, hh); else box(s, bx, by, bw, hh, { fill: i % 3 === 0 ? P.tint : WHITE, noLine: i % 3 === 0 });
    await icon(s, b.icon, bx + 0.14, by + (hh - 0.26) / 2, 0.26, hi ? WHITE : P.main);
    T(s, b.title, { x: bx + 0.5, y: by, w: bw - 0.6, h: hh, fontSize: 12, bold: true, color: hi ? WHITE : INK });
    if (!hi && i % 3 !== 0) hline(s, bx, by + hh, bw, { color: P.main, w: 1 });
    const ih = Math.min(0.42, (bh - hh - 0.12) / b.items.length), i0 = by + hh + (bh - hh - ih * b.items.length) / 2;
    b.items.forEach((t, j) => { arrowMark(s, bx + 0.12, i0 + j * ih, ih, { w: 0.22, fontSize: 9 }); T(s, t, { x: bx + 0.4, y: i0 + j * ih, w: bw - 0.52, h: ih, fontSize: 10 }); });
  }
}

// Spectrum: options placed along one scale between two poles (centralised <-> local, manual <-> automated); labels alternate above and below.
// left/right: pole names; items: [{label, text, v (0-1), highlight}]; zones: optional names under the scale, equal widths
async function spectrum(s, { x, y, w, h }, { left, right, items, zones }) {
  const ly = y + h / 2, pad = 1.6, sx = x + pad, sw = w - 2 * pad;
  T(s, left, { x, y: ly - 0.3, w: pad - 0.15, h: 0.6, fontSize: 11, bold: true, align: "right" });
  T(s, right, { x: x + w - pad + 0.15, y: ly - 0.3, w: pad - 0.15, h: 0.6, fontSize: 11, bold: true });
  box(s, sx, ly - 0.06, sw, 0.12, { fill: P.tint, noLine: true });
  s.addShape(pres.shapes.LINE, { x: sx, y: ly, w: sw, h: 0, line: { color: INK, width: 1, beginArrowType: "triangle", endArrowType: "triangle" } });
  if (zones) zones.forEach((z, i) => { const zw = sw / zones.length; if (i) vline(s, sx + i * zw, ly - 0.2, 0.4, { color: INK, w: 1 }); T(s, z, { x: sx + i * zw, y: ly + 0.1, w: zw, h: 0.26, fontSize: 9, italic: true, color: MUTED, align: "center" }); });
  const bw = Math.min(2.3, sw / Math.max(2, items.length / 2 + 0.5)), bh = h / 2 - 0.55;
  const order = items.map((it, i) => [it, i]).sort((a, b) => a[0].v - b[0].v);
  for (let k = 0; k < order.length; k++) {
    const [it] = order[k], mx = sx + it.v * sw, up = k % 2 === 0, hi = !!it.highlight, by = up ? y : ly + 0.55, bx = Math.min(Math.max(x, mx - bw / 2), x + w - bw);
    s.addShape(pres.shapes.OVAL, { x: mx - 0.13, y: ly - 0.13, w: 0.26, h: 0.26, fill: { color: hi ? P.main : WHITE }, line: { color: P.main, width: 1.5 } });
    vline(s, mx, up ? by + bh : ly + 0.13, up ? ly - 0.13 - (by + bh) : by - ly - 0.13, { color: P.main, w: 1 });
    if (hi) await grad(s, bx, by, bw, bh); else box(s, bx, by, bw, bh, { line: RULE, lw: 0.75 });
    T(s, twoLine(it.label, it.text || "", { a: 11, b: 9.5 }), { x: bx + 0.1, y: by, w: bw - 0.2, h: bh, align: "center", color: hi ? WHITE : INK });
  }
}

// Text columns: an editorial slide - 2-4 columns, each with a kicker (small label), a bold lead sentence and a short paragraph.
// cols: [{icon, kicker, lead, text}]; numbered: big "01" instead of an icon
async function textColumns(s, { x, y, w, h }, { cols: cs, numbered = false }) {
  const g = 0.3, cw = (w - g * (cs.length - 1)) / cs.length, markH = numbered ? 0.6 : 0.42;
  // all columns share one top line, and the group (rule, mark, kicker, lead, paragraph) is centred in the rect
  const gHs = cs.map((c) => 0.14 + markH + 0.18 + (c.kicker ? 0.3 : 0) + textH(c.lead, cw, 13) + 0.14 + textH(c.text, cw, 10.5) + 0.06);
  const y0 = y + Math.max(0, (h - Math.max(...gHs)) / 2);
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i], cx = x + i * (cw + g), leadH = textH(c.lead, cw, 13) + 0.06, bodyH = textH(c.text, cw, 10.5) + 0.06;
    hline(s, cx, y0, cw, { color: INK, w: 1.5 });
    let cy = y0 + 0.14;
    if (numbered) T(s, String(i + 1).padStart(2, "0"), { x: cx, y: cy, w: 1.2, h: markH, fontSize: 30, bold: true, color: P.main });
    else await icon(s, c.icon, cx, cy, markH, P.main);
    cy += markH + 0.18;
    if (c.kicker) { T(s, c.kicker, { x: cx, y: cy, w: cw, h: 0.26, fontSize: 9.5, bold: true, color: P.main }); cy += 0.3; }
    T(s, c.lead, { x: cx, y: cy, w: cw, h: leadH, fontSize: 13, bold: true }); cy += leadH + 0.08;
    T(s, c.text, { x: cx, y: cy, w: cw, h: bodyH, fontSize: 10.5 });
  }
}

// Question grid: the questions the audience will ask, each answered in two lines. items: [{icon, q, a}]
async function questionGrid(s, { x, y, w, h }, { items, cols: nc = 2, title, head = "none" }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), g = 0.14, nr = Math.ceil(items.length / nc), tw = (w - g * (nc - 1)) / nc, th = (y + h - top - g * (nr - 1)) / nr;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], tx = x + (i % nc) * (tw + g), ty = top + Math.floor(i / nc) * (th + g);
    box(s, tx, ty, tw, th, (i + Math.floor(i / nc)) % 2 ? { line: RULE, lw: 0.75 } : { fill: P.tint, noLine: true });
    T(s, "?", { x: tx + 0.12, y: ty + (th - 0.5) / 2, w: 0.45, h: 0.5, fontSize: 26, bold: true, color: P.main, align: "center" });
    if (it.icon) await icon(s, it.icon, tx + tw - 0.38, ty + 0.12, 0.24, P.main);
    T(s, [{ text: it.q, options: { bold: true, fontSize: 11, breakLine: true } }, { text: it.a, options: { fontSize: 10 } }], { x: tx + 0.65, y: ty, w: tw - 1.1, h: th });
  }
}

// Zigzag: steps alternate left and right of a central spine with number squares on it (a vertical story of 3-6 steps).
// steps: [{icon, title, text, highlight}]
async function zigzag(s, { x, y, w, h }, { steps }) {
  const n = steps.length, cx = x + w / 2, rh = h / n, d = Math.min(0.5, rh * 0.7), bw = w / 2 - d / 2 - 0.35;
  vline(s, cx, y + rh / 2, h - rh, { color: P.main, w: 1.5 });
  for (let i = 0; i < n; i++) {
    const st = steps[i], cy = y + i * rh + rh / 2, left = i % 2 === 0, bx = left ? cx - d / 2 - 0.25 - bw : cx + d / 2 + 0.25, hi = !!st.highlight, bh = rh - 0.1;
    numSquare(s, String(i + 1).padStart(2, "0"), cx - d / 2, cy - d / 2, d);
    hline(s, left ? bx + bw : cx + d / 2, cy, 0.25, { color: P.main, w: 1 });
    if (hi) await grad(s, bx, cy - bh / 2, bw, bh); else box(s, bx, cy - bh / 2, bw, bh, { fill: i % 2 ? WHITE : P.tint, line: RULE, lw: 0.75, noLine: i % 2 === 0 });
    await icon(s, st.icon, left ? bx + bw - 0.4 : bx + 0.14, cy - 0.13, 0.26, hi ? WHITE : P.main);
    T(s, twoLine(st.title, st.text || "", { a: 11, b: 9.5 }), { x: left ? bx + 0.14 : bx + 0.52, y: cy - bh / 2, w: bw - 0.66, h: bh, align: left ? "right" : "left", color: hi ? WHITE : INK });
  }
}

// ================================================================ V6: NATIVE (EDITABLE) CHARTS
// A real PowerPoint chart: the client can open "Edit data" and change the numbers. Styled to the deck: palette colours,
// deck font, no gridlines, no shadows, data labels on. Use it whenever the deck will be reused or edited by the client.
// type: "col" | "bar" (horizontal) | "line" | "area" | "stacked" | "stacked100"
// categories: [...]; series: [{name, values: [...]}]; highlight: category index to colour in accent (single series col/bar only)
async function nativeChart(s, { x, y, w, h }, { title, head = "none", type = "col", categories, series, highlight = -1, valueFormat = "#,##0", labels = true, note, legend }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), noteH = note ? 0.3 : 0, ch = y + h - top - noteH;
  const isBar = ["col", "bar", "stacked", "stacked100"].includes(type), stacked = type === "stacked" || type === "stacked100";
  let data = series.map((sr) => ({ name: sr.name, labels: categories, values: sr.values })), colors = [P.main, P.deep, P.tint, INK];
  let grouping = type === "stacked100" ? "percentStacked" : stacked ? "stacked" : "clustered", fmt = valueFormat, showLegend = legend ?? series.length > 1;
  if (isBar && !stacked && series.length === 1 && highlight >= 0) {
    // highlight trick: two stacked series, the highlighted category in accent, the rest in tint; zero labels hidden
    const v = series[0].values;
    data = [{ name: series[0].name, labels: categories, values: v.map((q, i) => (i === highlight ? 0 : q)) }, { name: series[0].name + " ", labels: categories, values: v.map((q, i) => (i === highlight ? q : 0)) }];
    colors = [P.tint, P.main]; grouping = "stacked"; fmt = `${valueFormat};-${valueFormat};;`; showLegend = false;
  }
  const t = isBar ? pres.charts.BAR : type === "line" ? pres.charts.LINE : pres.charts.AREA;
  s.addChart(t, data, {
    x, y: top, w, h: ch, barDir: type === "bar" ? "bar" : "col", barGrouping: grouping, barGapWidthPct: 55, chartColors: colors,
    catAxisLabelFontFace: FONT, catAxisLabelFontSize: 10, catAxisLabelColor: INK, catAxisLineShow: true, catAxisLineColor: INK,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showValue: labels, dataLabelFontFace: FONT, dataLabelFontSize: 9, dataLabelColor: stacked ? WHITE : INK, dataLabelFontBold: true,
    dataLabelPosition: stacked || grouping === "stacked" ? "ctr" : type === "line" ? "t" : "outEnd", dataLabelFormatCode: fmt,
    showLegend, legendPos: "t", legendFontFace: FONT, legendFontSize: 9,
    lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 7, border: { pt: 0, color: WHITE },
  });
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
}

// ================================================================ STYLE PROFILES (saved only when the user asks)
// A profile is {palette, style: {icons, fill, font}, brand} stored in ~/.cache/casedeck/profiles/<name>.json, outside the skill.
// Use: const prof = cd.loadProfile("acme"); cd.createDeck({ title, total, ...prof });
const PROFILE_DIR = () => require("path").join(process.env.CASEDECK_DEPS || require("path").join(require("os").homedir(), ".cache", "casedeck"), "profiles");
const slugName = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function saveProfile(name, { palette, style, brand } = {}) {
  const dir = PROFILE_DIR(); fs.mkdirSync(dir, { recursive: true });
  const f = require("path").join(dir, slugName(name) + ".json");
  fs.writeFileSync(f, JSON.stringify({ name, palette, style, brand, saved: new Date().toISOString().slice(0, 10) }, null, 1));
  return f;
}
function loadProfile(name) {
  const f = require("path").join(PROFILE_DIR(), slugName(name) + ".json");
  if (!fs.existsSync(f)) throw new Error(`No style profile "${name}". Saved: ${listProfiles().join(", ") || "none"}`);
  const { palette, style, brand } = JSON.parse(fs.readFileSync(f, "utf8"));
  return Object.fromEntries(Object.entries({ palette, style, brand }).filter(([, v]) => v != null));
}
function listProfiles() { const d = PROFILE_DIR(); return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : []; }

// ================================================================ V7: CASE AND PROCESS STRUCTURES
// Structures for arguing a case and diagnosing a process:
// a key-takeaway strip, a situation-to-impact summary, personas, yes/no capability grids, fishbone,
// Pareto, control chart, risk matrix, journey with an emotion line, letter frameworks, market sizing,
// formula cards and current-versus-future flows. Same rules as every block: square corners, palette only.

// Key takeaway strip: dashed accent outline, icon in a solid circle on the left, one bold sentence.
// Put it at the foot of a dense slide (rest/foot grid). text: string; label: optional small lead ("Key takeaway").
async function takeaway(s, { x, y, w, h = 0.78 }, { text, icon: I = "TbBulb", label }) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: WHITE }, line: { color: P.main, width: 1.25, dashType: "dash" } });
  const d = Math.min(0.56, h - 0.16), cx = x + 0.16;
  if (is3d(I)) await icon(s, I, cx - 0.04, y + (h - d - 0.08) / 2, d + 0.08);
  else { s.addShape(pres.shapes.OVAL, { x: cx, y: y + (h - d) / 2, w: d, h: d, fill: { color: P.main }, line: { type: "none" } });
    const k = d * 0.56; await icon(s, I, cx + (d - k) / 2, y + (h - k) / 2, k, WHITE); }
  const tx = cx + d + 0.2, tw = w - (tx - x) - 0.2;
  const runs = label ? [{ text: label + ": ", options: { bold: true, color: P.main } }, { text, options: { bold: true, italic: true } }] : [{ text, options: { bold: true, italic: true } }];
  T(s, runs, { x: tx, y: y + 0.04, w: tw, h: h - 0.08, fontSize: 11.5, align: "left" });
}

// Situation -> complication -> question -> answer -> impact, one row each, labels in a left column.
// rows: [{label, text} | {label, items: [{title, text, icon}]} | {label, kpis: [{value, label}]} ], hi: index of the row in the accent (usually the question or answer).
async function scqa(s, { x, y, w, h }, { rows: rs, hi = -1, labelW = 1.7 }) {
  const g = 0.1, n = rs.length;
  const weight = rs.map((r) => (r.items || r.kpis ? 1.35 : 1)), tot = weight.reduce((a, b) => a + b, 0);
  let cy = y;
  for (let i = 0; i < n; i++) {
    const r = rs[i], rh = (h - g * (n - 1)) * weight[i] / tot, cx = x + labelW + 0.12, cw = w - labelW - 0.12;
    await grad(s, x, cy, labelW, rh);
    const lk = r.icon ? Math.min(0.5, rh * 0.62) : 0;
    if (r.icon) await icon(s, r.icon, x + 0.08, cy + (rh - lk) / 2, lk, WHITE);
    T(s, r.label, { x: x + 0.12 + lk, y: cy, w: labelW - 0.2 - lk, h: rh, fontSize: 12, bold: true, color: WHITE });
    if (r.items) {
      const m = r.items.length, ig = 0.1, iw = (cw - ig * (m - 1)) / m;
      for (let j = 0; j < m; j++) {
        const it = r.items[j], ix = cx + j * (iw + ig);
        box(s, ix, cy, iw, rh, i === hi ? {} : { fill: P.tint, noLine: true });
        const k = Math.min(0.42, rh * 0.38);
        await icon(s, it.icon, ix + 0.12, cy + (rh - k) / 2, k, P.main);
        T(s, twoLine(it.title, it.text || "", { a: 10.5, b: 9 }), { x: ix + 0.2 + k, y: cy + 0.04, w: iw - k - 0.3, h: rh - 0.08, align: "left" });
      }
    } else if (r.kpis) {
      const m = r.kpis.length, kw = cw / m;
      box(s, cx, cy, cw, rh, {});
      for (let j = 0; j < m; j++) {
        if (j) vline(s, cx + j * kw, cy + 0.1, rh - 0.2);
        const kk = r.kpis[j].icon ? Math.min(0.55, rh * 0.7) : 0, run = [{ text: r.kpis[j].value, options: { bold: true, fontSize: 18, color: P.main, breakLine: true } }, { text: r.kpis[j].label, options: { fontSize: 9 } }];
        if (kk) { await icon(s, r.kpis[j].icon, cx + j * kw + 0.25, cy + (rh - kk) / 2, kk, P.main); T(s, run, { x: cx + j * kw + 0.35 + kk, y: cy, w: kw - kk - 0.5, h: rh, align: "left" }); }
        else T(s, run, { x: cx + j * kw + 0.08, y: cy, w: kw - 0.16, h: rh, align: "center" });
      }
    } else if (i === hi) {
      await grad(s, cx, cy, cw, rh);
      T(s, r.text, { x: cx + 0.18, y: cy, w: cw - 0.36, h: rh, fontSize: 12, bold: true, italic: true, color: WHITE, align: "center" });
    } else {
      box(s, cx, cy, cw, rh, {});
      const tk = r.textIcon ? Math.min(0.5, rh * 0.7) : 0;
      if (tk) await icon(s, r.textIcon, cx + 0.15, cy + (rh - tk) / 2, tk, P.main);
      T(s, r.text, { x: cx + 0.15 + (tk ? tk + 0.15 : 0), y: cy, w: cw - 0.3 - (tk ? tk + 0.15 : 0), h: rh, fontSize: 10.5 });
    }
    cy += rh + g;
  }
}

// Persona card: a character picture (3D asset or photo) beside name, tagline band and label/value rows.
// image: path or "3d:<name>"; rows: [{label: "Behaviour", text}] (Behaviour, Pain, Goal, Needs is the usual set).
async function persona(s, { x, y, w, h }, { image, name, tagline, rows: rs, imageW, layout = "stack" }) {
  // stack (default): the character and the name sit in a top band, the label/value rows run the full card width under it,
  // so no empty column is left under the picture. side: the old layout, picture in a left column beside everything.
  const stack = layout !== "side", nameH = 0.36, tagH = tagline ? 0.34 : 0;
  const bandH = stack ? Math.max(nameH + tagH + 0.1, Math.min(1.25, h * 0.27)) : h;
  // stack: the picture sits over the label column and the name starts on the value column's left edge (one grid line)
  const lwS = Math.min(rs.some((r) => r.icon) ? 1.35 : 1.0, w * 0.36);
  const iw = stack ? lwS : imageW || Math.min(1.9, w * 0.3);
  if (image) await picture(s, { x, y, w: iw, h: bandH }, await tight(res3d(image, 3)), { alt: "persona", valign: stack ? "middle" : "top" });
  const tx = x + iw + (stack ? 0.06 : 0.12), tw = x + w - tx, ny = stack ? y + (bandH - nameH - tagH) / 2 : y;
  T(s, name, { x: tx, y: ny, w: tw, h: nameH, fontSize: 14, bold: true });
  if (tagline) { await grad(s, tx, ny + nameH, tw, tagH); T(s, tagline, { x: tx + 0.1, y: ny + nameH, w: tw - 0.2, h: tagH, fontSize: 10.5, bold: true, italic: true, color: WHITE, align: "center" }); }
  const rx = stack ? x : tx, rw = stack ? w : tw, lw = stack ? lwS : Math.min(rs.some((r) => r.icon) ? 1.35 : 1.0, rw * 0.36);
  const top = stack ? y + bandH + 0.1 : ny + nameH + tagH + 0.08, g = 0.06, rh = (y + h - top - g * (rs.length - 1)) / rs.length;
  for (let i = 0; i < rs.length; i++) {
    const ry = top + i * (rh + g);
    box(s, rx, ry, lw, rh, { fill: P.tint, noLine: true });
    const pk = rs[i].icon ? Math.min(0.32, rh * 0.6) : 0;
    if (pk) await icon(s, rs[i].icon, rx + 0.07, ry + (rh - pk) / 2, pk, P.main);
    T(s, rs[i].label, { x: rx + 0.12 + pk, y: ry, w: lw - 0.16 - pk, h: rh, fontSize: 9.5, bold: true, align: "left" });
    box(s, rx + lw + 0.06, ry, rw - lw - 0.06, rh, { line: RULE, lw: 0.75 });
    T(s, rs[i].text, { x: rx + lw + 0.16, y: ry, w: rw - lw - 0.26, h: rh, fontSize: 9.5 });
  }
}

// Yes/no capability grid (resource tests, competitor feature check): a filled accent circle with a check for yes,
// an outlined black circle with a cross for no, text cells allowed. cols: ["Valuable", ...]; rows: [{label, icon, cells: [true, false, "text"], result}]
// resultHead: title of an optional last column that states the consequence (accent when every cell is true).
async function checkMatrix(s, { x, y, w, h }, { cols: cs, rows: rs, labelW = 3.0, resultHead, labelHead = "" }) {
  const hh = 0.4, resW = resultHead ? Math.min(2.2, w * 0.28) : 0, cw = (w - labelW - resW) / cs.length, rh = (h - hh - 0.06) / rs.length;
  await header(s, { x, y, w: labelW - 0.04, h: hh }, labelHead);
  cs.forEach((c, j) => { box(s, x + labelW + j * cw, y, cw - 0.04, hh, { fill: P.tint, noLine: true }); T(s, c, { x: x + labelW + j * cw, y, w: cw - 0.04, h: hh, fontSize: 10, bold: true, align: "center" }); });
  if (resultHead) { await grad(s, x + w - resW, y, resW, hh); T(s, resultHead, { x: x + w - resW, y, w: resW, h: hh, fontSize: 10, bold: true, color: WHITE, align: "center" }); }
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = y + hh + 0.06 + i * rh;
    if (i) hline(s, x, ry, w);
    const k = Math.min(0.34, rh * 0.6);
    if (r.icon) await icon(s, r.icon, x + 0.08, ry + (rh - k) / 2, k, P.main);
    T(s, r.label, { x: x + (r.icon ? k + 0.18 : 0.08), y: ry, w: labelW - (r.icon ? k + 0.26 : 0.16), h: rh, fontSize: 10, bold: true });
    for (let j = 0; j < cs.length; j++) {
      const v = r.cells[j], cx = x + labelW + j * cw, d = Math.min(0.34, rh * 0.62);
      if (typeof v === "boolean") {
        const ox = cx + (cw - 0.04 - d) / 2, oy = ry + (rh - d) / 2;
        s.addShape(pres.shapes.OVAL, { x: ox, y: oy, w: d, h: d, fill: { color: v ? P.main : WHITE }, line: { color: v ? P.main : INK, width: 1 } });
        await icon(s, v ? "TbCheck" : "TbX", ox + d * 0.2, oy + d * 0.2, d * 0.6, v ? WHITE : INK);
      } else T(s, String(v), { x: cx + 0.04, y: ry, w: cw - 0.12, h: rh, fontSize: 9.5, align: "center" });
    }
    if (resultHead) {
      const all = r.cells.every((v) => v === true);
      T(s, r.result || "", { x: x + w - resW + 0.08, y: ry, w: resW - 0.16, h: rh, fontSize: 9.5, bold: all, color: all ? P.main : INK, align: "center" });
    }
  }
}

// Fishbone (cause and effect): spine to an effect box on the right, bones alternate above and below.
// effect: string; bones: [{label, causes: ["...", "..."]}] (4-6 bones, 2-3 short causes each).
async function fishbone(s, { x, y, w, h }, { effect, bones }) {
  const ew = Math.min(2.2, w * 0.2), sx = x, ex = x + w - ew, my = y + h / 2;
  await grad(s, ex, my - 0.5, ew, 1.0);
  T(s, effect, { x: ex + 0.1, y: my - 0.5, w: ew - 0.2, h: 1.0, fontSize: 11, bold: true, color: WHITE, align: "center" });
  s.addShape(pres.shapes.LINE, { x: sx, y: my, w: ex - sx, h: 0, line: { color: INK, width: 2, endArrowType: "triangle" } });
  const top = bones.filter((_, i) => i % 2 === 0), bot = bones.filter((_, i) => i % 2 === 1), per = Math.max(top.length, bot.length);
  const slot = (ex - sx - 0.3) / per, bh = h / 2 - 0.42, lab = 0.42, dx = Math.min(0.9, slot * 0.45);
  const draw = async (b, i, up) => {
    const bx = sx + 0.15 + i * slot, tipX = bx + dx + slot * 0.35, ly = up ? y : y + h - lab;
    box(s, bx, ly, slot * 0.82, lab, { fill: P.tint, noLine: true });
    if (b.icon) await icon(s, b.icon, bx + 0.06, ly + 0.02, lab - 0.04, P.main);
    T(s, b.label, { x: bx + (b.icon ? lab : 0), y: ly, w: slot * 0.82 - (b.icon ? lab : 0), h: lab, fontSize: 10.5, bold: true, align: "center" });
    const y1 = up ? y + lab : y + h - lab, x1 = bx + slot * 0.41;
    line2(s, x1, y1, tipX, my, { color: P.main, w: 1.25 });
    const cs = b.causes || [];
    for (let c = 0; c < cs.length; c++) {
      const f = (c + 1) / (cs.length + 1), cy = y1 + (my - y1) * f, cx = x1 + (tipX - x1) * f;
      hline(s, cx - 0.05, cy, 0.25, { color: INK });
      T(s, cs[c], { x: cx + 0.24, y: cy - 0.17, w: slot * 0.75, h: 0.34, fontSize: 9, align: "left" });
    }
  };
  for (let i = 0; i < top.length; i++) await draw(top[i], i, true);
  for (let i = 0; i < bot.length; i++) await draw(bot[i], i, false);
}

// Pareto: bars sorted high to low, cumulative share line with dots, dashed 80% line; bars up to the 80% cut in the accent.
// items: [{label, value}]; unit for the value labels.
async function pareto(s, { x, y, w, h }, { title, head = "grad", items, unit = "", cut = 80 }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), labH = 0.44, axW = 0.4;
  const its = [...items].sort((a, b) => b.value - a.value), sum = its.reduce((a, b) => a + b.value, 0), M = its[0].value;
  const gx = x + axW, gw = w - 2 * axW, base = y + h - labH, gh = base - top - 0.25, n = its.length, cw = gw / n, bw = cw * 0.62;
  hline(s, gx, base, gw, { color: INK, w: 1 });
  const cutY = base - gh * cut / 100;
  hline(s, gx, cutY, gw, { color: P.main, dash: "dash" });
  T(s, cut + "%", { x: gx + gw + 0.04, y: cutY - 0.12, w: axW, h: 0.24, fontSize: 9, bold: true, color: P.main });
  let run = 0, prev = null;
  for (let i = 0; i < n; i++) {
    const it = its[i], bh = Math.max(0.03, gh * (its.some((q) => q.icon) ? 0.72 : 0.92) * it.value / M), bx = gx + i * cw + (cw - bw) / 2, inCut = run / sum * 100 < cut;
    if (inCut) await grad(s, bx, base - bh, bw, bh); else box(s, bx, base - bh, bw, bh, { fill: P.tint, lw: 0.75 });
    T(s, it.value + unit, { x: gx + i * cw, y: base - bh - 0.24, w: cw, h: 0.22, fontSize: 9, bold: true, align: "center" });
    if (it.icon) { const pk = Math.min(0.42, cw * 0.5); await icon(s, it.icon, gx + i * cw + (cw - pk) / 2, base - bh - 0.28 - pk, pk, P.main); }
    T(s, it.label, { x: gx + i * cw + 0.03, y: base + 0.04, w: cw - 0.06, h: labH - 0.04, fontSize: 9, align: "center", valign: "top" });
    run += it.value;
    const pt = { x: gx + i * cw + cw / 2, y: base - gh * run / sum };
    if (prev) line2(s, prev.x, prev.y, pt.x, pt.y, { color: INK, w: 1.25 });
    prev = pt;
  }
  run = 0;
  for (let i = 0; i < n; i++) {
    run += its[i].value; const px = gx + i * cw + cw / 2, py = base - gh * run / sum;
    s.addShape(pres.shapes.OVAL, { x: px - 0.05, y: py - 0.05, w: 0.1, h: 0.1, fill: { color: INK }, line: { type: "none" } });
  }
}

// Control chart: observations as a line, centre line and upper/lower control limits; points outside the limits in the accent.
// points: [numbers]; cl, ucl, lcl: numbers; labels: optional {cl, ucl, lcl} text.
async function controlChart(s, { x, y, w, h }, { title, head = "grad", points, cl, ucl, lcl, labels = {} }) {
  const top = y + (await blockHead(s, { x, y, w }, title, head)), labW = 1.0, gx = x, gw = w - labW, gh = y + h - top - 0.1;
  const lo = Math.min(lcl, ...points), hi = Math.max(ucl, ...points), pad = (hi - lo) * 0.12, Y = (v) => top + gh - gh * (v - lo + pad) / (hi - lo + 2 * pad);
  box(s, gx, top, gw, gh, { line: RULE, lw: 0.75 });
  const lim = [[ucl, labels.ucl || "Batas atas " + ucl, P.main, "dash"], [cl, labels.cl || "Rata-rata " + cl, INK, undefined], [lcl, labels.lcl || "Batas bawah " + lcl, P.main, "dash"]];
  for (const [v, t, c, d] of lim) { hline(s, gx, Y(v), gw, { color: c, w: 1, dash: d }); T(s, t, { x: gx + gw + 0.06, y: Y(v) - 0.14, w: labW - 0.06, h: 0.28, fontSize: 9, bold: true, color: c }); }
  const n = points.length, dx = gw / (n + 1);
  for (let i = 1; i < n; i++) line2(s, gx + i * dx, Y(points[i - 1]), gx + (i + 1) * dx, Y(points[i]), { color: INK, w: 1 });
  for (let i = 0; i < n; i++) {
    const out = points[i] > ucl || points[i] < lcl, d = out ? 0.14 : 0.08;
    s.addShape(pres.shapes.OVAL, { x: gx + (i + 1) * dx - d / 2, y: Y(points[i]) - d / 2, w: d, h: d, fill: { color: out ? P.main : INK }, line: { type: "none" } });
  }
}

// Risk matrix: likelihood (x) by impact (y) grid shaded from tint to accent, numbered circles in their cells,
// the risk list with mitigations beside it. risks: [{label, mitigation, likelihood: 1..n, impact: 1..n}]
async function riskMatrix(s, { x, y, w, h }, { risks, n = 3, gridW, xAxis = "Kemungkinan", yAxis = "Dampak", listTitle = "Risiko dan mitigasi" }) {
  const gw0 = gridW || Math.min(h, w * 0.4), ax = 0.36, gx = x + ax, gs = Math.min(gw0 - ax, h - ax), cs = gs / n, gy = y;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const sc = (c + 1) * (n - r) / (n * n); // likelihood x impact, 0..1
    const fill = sc >= 0.6 ? P.main : sc >= 0.3 ? mix(P.main, 0.35) : sc >= 0.2 ? mix(P.main, 0.65) : P.tint;
    box(s, gx + c * cs, gy + r * cs, cs - 0.03, cs - 0.03, { fill, noLine: true });
  }
  T(s, yAxis, { x: x - gs / 2 + 0.14, y: gy + gs / 2 - 0.13, w: gs, h: 0.26, rotate: 270, fontSize: 10, bold: true, align: "center" });
  T(s, xAxis, { x: gx, y: gy + gs + 0.04, w: gs, h: 0.28, fontSize: 10, bold: true, align: "center" });
  const used = {};
  risks.forEach((rk, i) => {
    const c = rk.likelihood - 1, r = n - rk.impact, key = r + "," + c, k = used[key] = (used[key] || 0) + 1, d = Math.min(0.36, cs * 0.34);
    const ox = gx + c * cs + (cs - d) / 2 + (k - 1) * d * 0.7 - (k > 1 ? d * 0.35 : 0), oy = gy + r * cs + (cs - d) / 2;
    s.addShape(pres.shapes.OVAL, { x: ox, y: oy, w: d, h: d, fill: { color: WHITE }, line: { color: INK, width: 1 } });
    T(s, String(i + 1), { x: ox, y: oy, w: d, h: d, fontSize: 10, bold: true, align: "center" });
  });
  const lx = gx + gs + 0.35, lw = x + w - lx;
  const top = y + (await blockHead(s, { x: lx, y, w: lw }, listTitle, "grad")), rh = (y + h - top) / risks.length;
  for (let i = 0; i < risks.length; i++) { const rk = risks[i];
    const ry = top + i * rh;
    if (i) hline(s, lx, ry, lw);
    numSquare(s, String(i + 1), lx, ry + (rh - 0.32) / 2, 0.32);
    const rkk = rk.icon ? Math.min(0.42, rh * 0.7) : 0;
    if (rkk) await icon(s, rk.icon, lx + 0.4, ry + (rh - rkk) / 2, rkk, P.main);
    T(s, rk.label, { x: lx + 0.42 + (rkk ? rkk + 0.06 : 0), y: ry, w: lw * 0.42 - 0.42 - (rkk ? rkk + 0.06 : 0), h: rh, fontSize: 10, bold: true });
    arrowMark(s, lx + lw * 0.42, ry, rh);
    T(s, rk.mitigation, { x: lx + lw * 0.42 + 0.32, y: ry, w: lw * 0.58 - 0.32, h: rh, fontSize: 9.5 });
  }
}

// Customer journey: stage chevrons on top, an emotion line through the stages (feel -2..2) with mood icons, rows below.
// stages: [{label, icon, feel, rows: ["doing", "pain"]}]; rowLabels: ["Aktivitas", "Titik masalah"].
async function journey(s, { x, y, w, h }, { stages, rowLabels = [], labelW = 1.3 }) {
  const n = stages.length, lw = rowLabels.length ? labelW : 0, gx = x + lw, cw = (w - lw) / n, chH = 0.42;
  for (let i = 0; i < n; i++) {
    const cx = gx + i * cw;
    s.addShape(pres.shapes.CHEVRON, { x: cx, y, w: cw + (i < n - 1 ? 0.12 : 0), h: chH, fill: { color: i === n - 1 ? P.main : P.tint }, line: { type: "none" } });
    T(s, stages[i].label, { x: cx + 0.22, y, w: cw - 0.3, h: chH, fontSize: 10, bold: true, color: i === n - 1 ? WHITE : INK, align: "center" });
  }
  const eTop = y + chH + 0.12, eH = Math.min(1.7, h * 0.38), pad = 0.3, Y = (f) => eTop + pad + (eH - 2 * pad) * (2 - f) / 4;
  if (lw) T(s, "Emosi", { x, y: eTop, w: lw - 0.1, h: eH, fontSize: 10, bold: true });
  hline(s, gx, Y(0), w - lw, { dash: "dash" });
  for (let i = 1; i < n; i++) line2(s, gx + (i - 0.5) * cw, Y(stages[i - 1].feel), gx + (i + 0.5) * cw, Y(stages[i].feel), { color: P.main, w: 2 });
  const face3d = (f) => (f >= 1 ? "happy-face" : f <= -2 ? "angry-face" : f <= -1 ? "sad-face" : "neutral-face");
  const has3d = (n) => fs.existsSync(require("path").join(A3D, "128", n + ".png"));
  const mood = (f) => (has3d(face3d(f)) ? "3d:" + face3d(f) : f >= 1 ? "TbMoodHappy" : f <= -1 ? "TbMoodSad" : "TbMoodEmpty");
  for (let i = 0; i < n; i++) {
    const d = 0.46, cx = gx + (i + 0.5) * cw - d / 2, cy = Y(stages[i].feel) - d / 2, f = stages[i].feel;
    const I = stages[i].iconOnLine ? stages[i].icon : mood(f);
    if (!is3d(I)) s.addShape(pres.shapes.OVAL, { x: cx, y: cy, w: d, h: d, fill: { color: f <= -1 ? P.main : WHITE }, line: { color: P.main, width: 1 } });
    if (is3d(I)) await icon(s, I, cx - 0.04, cy - 0.04, d + 0.08); else await icon(s, I, cx + 0.07, cy + 0.07, d - 0.14, f <= -1 ? WHITE : INK);
  }
  const rTop = eTop + eH + 0.14, nr = rowLabels.length || (stages[0].rows || []).length;
  if (!nr) return;
  const rh = (y + h - rTop - 0.06 * (nr - 1)) / nr;
  for (let r = 0; r < nr; r++) {
    const ry = rTop + r * (rh + 0.06);
    if (lw) { box(s, x, ry, lw - 0.08, rh, { fill: r === nr - 1 ? P.main : INK, noLine: true }); T(s, rowLabels[r], { x: x + 0.06, y: ry, w: lw - 0.2, h: rh, fontSize: 10, bold: true, color: WHITE }); }
    for (let i = 0; i < n; i++) {
      const cx = gx + i * cw + 0.04;
      box(s, cx, ry, cw - 0.08, rh, r === nr - 1 ? { fill: P.tint, noLine: true } : { line: RULE, lw: 0.75 });
      const si = r === 0 && stages[i].icon && !(is3d(stages[i].icon) && stages[i].iconOnLine) ? stages[i].icon : null, sk = si ? Math.min(0.5, rh * 0.55) : 0;
      if (si) await icon(s, si, cx + 0.08, ry + (rh - sk) / 2, sk, P.main);
      T(s, (stages[i].rows || [])[r] || "", { x: cx + 0.08 + (sk ? sk + 0.08 : 0), y: ry, w: cw - 0.24 - (sk ? sk + 0.08 : 0), h: rh, fontSize: 9.5 });
    }
  }
}

// Letter framework: each letter of a coined name in a solid square, its pillar title and line beside it.
// letters: [{letter, title, text, icon}]; dir: "rows" (stacked) | "cols" (side by side, letter on top).
async function acronym(s, { x, y, w, h }, { letters, dir = "rows", hi = -1 }) {
  const n = letters.length, g = 0.1;
  for (let i = 0; i < n; i++) {
    const L0 = letters[i];
    if (dir === "rows") {
      const rh = (h - g * (n - 1)) / n, ry = y + i * (rh + g), d = Math.min(rh, 0.8);
      if (i === hi) await grad(s, x, ry, d, rh); else box(s, x, ry, d, rh, { fill: P.main, noLine: true });
      T(s, L0.letter, { x, y: ry, w: d, h: rh, fontSize: 26, bold: true, color: WHITE, align: "center" });
      box(s, x + d + 0.08, ry, w - d - 0.08, rh, i === hi ? { lw: 1.25 } : { fill: P.tint, noLine: true });
      const k = Math.min(0.42, rh * 0.55);
      await icon(s, L0.icon, x + d + 0.22, ry + (rh - k) / 2, k, P.main);
      T(s, twoLine(L0.title, L0.text || "", { a: 11.5, b: 9.5 }), { x: x + d + 0.36 + k, y: ry + 0.03, w: w - d - k - 0.5, h: rh - 0.06, align: "left" });
    } else {
      const cw = (w - g * (n - 1)) / n, cx = x + i * (cw + g), lh = Math.min(0.9, h * 0.24);
      if (i === hi) await grad(s, cx, y, cw, lh); else box(s, cx, y, cw, lh, { fill: P.main, noLine: true });
      T(s, L0.letter, { x: cx, y, w: cw, h: lh, fontSize: 30, bold: true, color: WHITE, align: "center" });
      box(s, cx, y + lh + 0.06, cw, h - lh - 0.06, i === hi ? { lw: 1.25 } : { fill: P.tint, noLine: true });
      await vstack(s, { x: cx + 0.1, y: y + lh + 0.1, w: cw - 0.2, h: h - lh - 0.14 }, [{ icon: L0.icon, k: 0.42, color: P.main }, { text: L0.title, pt: 11, bold: true }, { text: L0.text, pt: 9.5 }]);
    }
  }
}

// Market sizing: nested circles (total -> serviceable -> obtainable), innermost in the accent, explanations to the right with leader lines.
// levels outer to inner: [{label, value, text}]
async function marketSize(s, { x, y, w, h }, { levels }) {
  const n = levels.length, D = Math.min(h, w * 0.48), cx = x + D / 2, by = y + h - (h - D) / 2;
  for (let i = 0; i < n; i++) {
    const d = D * (1 - i * 0.27), oy = by - d, last = i === n - 1;
    s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: oy, w: d, h: d, fill: { color: last ? P.main : i === 0 ? P.tint : mix(P.main, 0.55) }, line: { color: WHITE, width: 1.5 } });
    const bandH = i < n - 1 ? D * 0.27 : d;
    T(s, [{ text: levels[i].value, options: { bold: true, fontSize: last ? 16 : 14, breakLine: true } }, { text: levels[i].label, options: { fontSize: 9.5, bold: true } }],
      { x: cx - d / 2 + 0.1, y: oy + (last ? 0 : 0.05), w: d - 0.2, h: last ? d : Math.min(0.62, bandH), color: last ? WHITE : INK, align: "center" });
  }
  const tx = x + D + 0.45, tw = x + w - tx, rh = h / n;
  for (let i = 0; i < n; i++) {
    const ry = y + i * rh, d = D * (1 - i * 0.27), r0 = d / 2, ccy = by - r0, my = by - d + (i < n - 1 ? D * 0.135 : r0);
    const ex = cx + Math.sqrt(Math.max(0, r0 * r0 - (my - ccy) ** 2));
    line2(s, ex, my, tx - 0.05, ry + rh / 2, { color: INK });
    box(s, tx, ry + 0.05, tw, rh - 0.1, i === n - 1 ? { lw: 1.25 } : { fill: P.tint, noLine: true });
    const mk = levels[i].icon ? Math.min(0.6, rh * 0.6) : 0;
    if (mk) await icon(s, levels[i].icon, tx + 0.12, ry + (rh - mk) / 2, mk, P.main);
    T(s, twoLine(levels[i].label + "  " + levels[i].value, levels[i].text || "", { a: 11, b: 9.5 }), { x: tx + 0.15 + (mk ? mk + 0.1 : 0), y: ry + 0.05, w: tw - 0.3 - (mk ? mk + 0.1 : 0), h: rh - 0.1, align: "left" });
  }
}

// Formula card: what is measured, the formula, the numbers put in, and the result in the accent.
// title; formula: "Cacat per sejuta peluang = cacat / (unit x peluang) x 1.000.000"; steps: ["81 / (179 x 3) x 1.000.000"]; result: "150.838"; label: "Tingkat sigma 2,5"
async function formulaCard(s, { x, y, w, h }, { title, icon: I = "TbMathFunction", formula, steps = [], result, label }) {
  const hh = 0.36; await header(s, { x, y, w, h: hh }, title);
  const top = y + hh + 0.1, resH = Math.min(1.0, h * 0.32), bodyH = y + h - top - resH - 0.1;
  box(s, x, top, w, bodyH, { line: RULE, lw: 0.75 });
  const k = 0.42; await icon(s, I, x + 0.15, top + 0.12, k, P.main);
  T(s, formula, { x: x + 0.15 + k + 0.12, y: top + 0.06, w: w - k - 0.42, h: 0.54, fontSize: 11, bold: true });
  const sh = Math.min(0.42, (bodyH - 0.7) / Math.max(1, steps.length)), sy = top + 0.62 + Math.max(0, (bodyH - 0.62 - sh * steps.length) / 2);
  steps.forEach((st, i) => { arrowMark(s, x + 0.15, sy + i * sh, sh); T(s, st, { x: x + 0.5, y: sy + i * sh, w: w - 0.65, h: sh, fontSize: 10.5 }); });
  await grad(s, x, y + h - resH, w, resH);
  T(s, [{ text: result, options: { bold: true, fontSize: 22, breakLine: !!label } }].concat(label ? [{ text: label, options: { fontSize: 10, bold: true } }] : []),
    { x: x + 0.1, y: y + h - resH, w: w - 0.2, h: resH, color: WHITE, align: "center" });
}

// Current versus future flow: today's steps (many, outlined) on one row, the redesigned steps (fewer, tinted) under them,
// a verdict at the end of each row ("Tinggi", "Rendah"). current/future: {label, steps: ["..."], verdict}
async function currentFuture(s, { x, y, w, h }, { current, future, verdictTitle }) {
  const lw = 1.35, vw = 1.5, gx = x + lw, gw = w - lw - vw - 0.15, rh = Math.min(1.4, (h - 0.2) / 2);
  const row = async (r, ry, fut) => {
    if (r.icon) { const k = Math.min(0.6, rh * 0.5); await icon(s, r.icon, x + (lw - 0.1 - k) / 2, ry + 0.06, k, P.main);
      T(s, r.label, { x, y: ry + k + 0.1, w: lw - 0.1, h: rh - k - 0.16, fontSize: 11, bold: true, align: "center", valign: "top" }); }
    else T(s, r.label, { x, y: ry, w: lw - 0.1, h: rh, fontSize: 11, bold: true });
    const n = r.steps.length, ar = 0.26, bw = (gw - ar * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const bx = gx + i * (bw + ar);
      if (fut && i === n - 1) await grad(s, bx, ry, bw, rh); else box(s, bx, ry, bw, rh, fut ? { fill: P.tint, noLine: true } : { line: INK, lw: 0.75 });
      const st = typeof r.steps[i] === "string" ? { text: r.steps[i] } : r.steps[i], last = fut && i === n - 1;
      if (st.icon) await vstack(s, { x: bx + 0.06, y: ry + 0.04, w: bw - 0.12, h: rh - 0.08 }, [{ icon: st.icon, k: Math.min(0.55, rh * 0.45), color: last ? WHITE : P.main }, { text: st.text, pt: 9.5, bold: fut, color: last ? WHITE : INK }]);
      else T(s, st.text, { x: bx + 0.06, y: ry, w: bw - 0.12, h: rh, fontSize: 9.5, bold: fut, color: last ? WHITE : INK, align: "center" });
      if (i < n - 1) arrowMark(s, bx + bw - 0.02, ry, rh, { w: ar + 0.04 });
    }
    s.addShape(pres.shapes.RIGHT_ARROW, { x: gx + gw + 0.02, y: ry + rh * 0.3, w: 0.13, h: rh * 0.4, fill: { color: fut ? P.main : INK }, line: { type: "none" } });
    T(s, r.verdict || "", { x: x + w - vw, y: ry, w: vw, h: rh, fontSize: 15, bold: true, color: fut ? P.main : INK, align: "center" });
  };
  const y0 = y + (h - 2 * rh - 0.2) / 2;
  if (verdictTitle) T(s, verdictTitle, { x: x + w - vw, y: y0 - 0.3, w: vw, h: 0.26, fontSize: 9, bold: true, align: "center" });
  await row(current, y0, false);
  hline(s, x, y0 + rh + 0.1, w, { dash: "dash" });
  await row(future, y0 + rh + 0.2, true);
}

// Image cards: a large 3D asset, isometric scene or photo on top, a title band and a line under it; optional value tag.
// The service / feature / pillar row that case decks illustrate with big pictures. items: [{image, title, text, value}]; hi: index in the accent.
async function imageCards(s, { x, y, w, h }, { items, hi = -1, band = "tint" }) {
  const n = items.length, g = 0.15, cw = (w - g * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const it = items[i], cx = x + i * (cw + g), on = i === hi, tH = 0.4, txtH = Math.min(0.95, h * 0.28), imgH = h - tH - txtH - 0.1;
    box(s, cx, y, cw, h, on ? { lw: 1.5 } : { line: RULE, lw: 0.75 });
    if (it.image) await picture(s, { x: cx + 0.12, y: y + 0.1, w: cw - 0.24, h: imgH - 0.05 }, await tight(res3d(it.image, imgH)), { alt: it.title });
    const by = y + imgH + 0.05;
    if (on || band === "grad") await grad(s, cx, by, cw, tH); else box(s, cx, by, cw, tH, { fill: P.tint, noLine: true });
    T(s, it.title, { x: cx + 0.08, y: by, w: cw - 0.16, h: tH, fontSize: 11, bold: true, color: on || band === "grad" ? WHITE : INK, align: "center" });
    const rest = it.value ? [{ text: it.value, options: { bold: true, fontSize: 14, color: P.main, breakLine: true } }] : [];
    T(s, rest.concat([{ text: it.text || "", options: { fontSize: 9.5 } }]), { x: cx + 0.1, y: by + tH + 0.03, w: cw - 0.2, h: y + h - by - tH - 0.06, align: "center" });
  }
}

Object.assign(module.exports, { asset3d, imageCards, takeaway, scqa, persona, checkMatrix, fishbone, pareto, controlChart, riskMatrix, journey, acronym, marketSize, formulaCard, currentFuture });

// ================================================================ V8: FINANCIAL ENGINE, PROCESS MATHS AND DENSE PANELS
// Every number on a financial or quality slide is COMPUTED here from stated assumptions, never typed by hand,
// so totals, margins, cash flows, net present value, internal rate of return, payback and scenarios agree with each other.
// The blocks print the formula and the numbers put into it, like a case-competition financial engine.

const FL = {
  id: { revenue: "Pendapatan", cogs: "(-) Harga pokok penjualan", gross: "Laba kotor", grossPct: "Margin kotor %", opex: "(-) Biaya operasional",
    ebitda: "EBITDA", ebitdaPct: "Margin EBITDA %", da: "(-) Penyusutan", ebit: "EBIT", tax: "(-) Pajak", nopat: "Laba operasi setelah pajak",
    capex: "(-) Belanja modal", dwc: "(-) Modal kerja", fcf: "Arus kas bebas", cum: "Arus kas kumulatif", dcf: "Arus kas terdiskonto", cumD: "Kumulatif terdiskonto",
    item: "Pos", cumCol: "Kumulatif", pctCol: "% pendapatan", year: "tahun", years: "tahun", months: "bulan", invest: "Investasi" },
  en: { revenue: "Revenue", cogs: "(-) Cost of goods sold", gross: "Gross profit", grossPct: "Gross margin %", opex: "(-) Operating expenses",
    ebitda: "EBITDA", ebitdaPct: "EBITDA margin %", da: "(-) Depreciation", ebit: "EBIT", tax: "(-) Tax", nopat: "Operating profit after tax",
    capex: "(-) Capital expenditure", dwc: "(-) Working capital", fcf: "Free cash flow", cum: "Cumulative cash flow", dcf: "Discounted cash flow", cumD: "Cumulative discounted",
    item: "Line item", cumCol: "Cumulative", pctCol: "% of revenue", year: "year", years: "years", months: "months", invest: "Investment" },
};
const at = (v, i) => (Array.isArray(v) ? v[i] : v);
const sum = (a) => a.reduce((p, q) => p + q, 0);

// Number format for money tables: thousands separator by language, negatives in brackets (consulting style).
function fmtN(v, { lang = "id", dec = 0, paren = true, pct = false, prefix = "", suffix = "" } = {}) {
  if (v == null || Number.isNaN(v)) return "-";
  if (pct) return numFmt(v * 100, { lang, decimals: dec === 0 ? 1 : dec }) + "%";
  const t = prefix + numFmt(Math.abs(v), { lang, decimals: dec }) + suffix;
  return v < 0 ? (paren ? `(${t})` : "-" + t) : t;
}

// finModel(a) - a simple, auditable project model.
// a = { years: ["2026", ...] (operating years), y0: "2025" (investment year label),
//       revenue: [..] | volume: [..] + price: n | [..],  cogsPct: 0.45 | [..],  opex: [..] | opexPct: 0.2 | [..],
//       capex0: 120 (investment in year 0), capex: [..] (later capital spending, optional), life: 5 (straight-line depreciation),
//       taxRate: 0.22, wacc: 0.12, wc: 0 (working capital as a share of the revenue change), terminalGrowth: null | 0.03 }
// Returns arrays per operating year (revenue, cogs, gross, grossPct, opex, ebitda, ebitdaPct, da, ebit, tax, nopat, capex, dwc, fcf)
// and per year including year 0 (cf, df, dcf, cum, cumD), plus npv, irr, payback, dPayback, roi, pi and the break-even labels.
// Tax is charged only on a positive operating profit (no loss carry-forward): say so in the assumptions panel.
function finModel(a) {
  const n = a.years.length, life = a.life || 5, tr = a.taxRate ?? 0.22, r = a.wacc ?? 0.12;
  const revenue = a.revenue ? a.revenue.slice() : a.years.map((_, i) => at(a.volume, i) * at(a.price, i));
  const cogs = revenue.map((v, i) => v * at(a.cogsPct ?? 0, i));
  const gross = revenue.map((v, i) => v - cogs[i]);
  const opex = a.opex ? a.opex.slice() : revenue.map((v, i) => v * at(a.opexPct ?? 0, i));
  const ebitda = gross.map((v, i) => v - opex[i]);
  const capex = a.years.map((_, i) => (a.capex ? a.capex[i] || 0 : 0)), c0 = a.capex0 || 0;
  const da = a.years.map((_, i) => (i < life ? c0 / life : 0) + capex.reduce((p, c, j) => p + (j <= i && i < j + life ? c / life : 0), 0));
  const ebit = ebitda.map((v, i) => v - da[i]);
  const tax = ebit.map((v) => Math.max(0, v * tr));
  const nopat = ebit.map((v, i) => v - tax[i]);
  const dwc = revenue.map((v, i) => (a.wc || 0) * (v - (i ? revenue[i - 1] : 0)));
  const fcf = nopat.map((v, i) => v + da[i] - capex[i] - dwc[i]);
  const cf = [-c0, ...fcf], df = cf.map((_, t) => 1 / (1 + r) ** t), dcf = cf.map((v, t) => v * df[t]);
  const cumOf = (x) => x.reduce((acc, v) => (acc.push((acc.length ? acc[acc.length - 1] : 0) + v), acc), []);
  const cum = cumOf(cf), cumD = cumOf(dcf);
  let tv = 0;
  if (a.terminalGrowth != null) tv = (fcf[n - 1] * (1 + a.terminalGrowth) / (r - a.terminalGrowth)) * df[n];
  const npv = sum(dcf) + tv;
  const npvAt = (k) => cf.reduce((p, v, t) => p + v / (1 + k) ** t, 0);
  let irr = null, lo = -0.99, hi = 10;
  if (npvAt(lo) * npvAt(hi) < 0) { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (npvAt(lo) * npvAt(m) <= 0) hi = m; else lo = m; } irr = (lo + hi) / 2; }
  const pb = (c, flows) => { const t = c.findIndex((v) => v >= 0); if (t < 0) return null; if (t === 0) return { years: 0, t: 0, before: 0, next: 0 }; return { years: t - 1 + -c[t - 1] / flows[t], t, before: c[t - 1], next: flows[t] }; };
  const payback = pb(cum, cf), dPayback = pb(cumD, dcf);
  const capTotal = c0 + sum(capex);
  const roi = capTotal ? (sum(fcf) + sum(capex) - capTotal) / capTotal : null;
  const pi = c0 ? (npv + c0) / c0 : null;
  const labels = [a.y0 || "Y0", ...a.years];
  return { a, n, years: a.years, labels, wacc: r, taxRate: tr, capex0: c0, revenue, cogs, gross, grossPct: gross.map((v, i) => (revenue[i] ? v / revenue[i] : 0)),
    opex, ebitda, ebitdaPct: ebitda.map((v, i) => (revenue[i] ? v / revenue[i] : 0)), da, ebit, tax, nopat, capex, dwc, fcf, cf, df, dcf, cum, cumD, tv, npv, irr,
    payback, dPayback, roi, pi, bep: payback ? labels[payback.t] : null, bepD: dPayback ? labels[dPayback.t] : null };
}

// Flex a model's assumptions: change = { revenue: -0.2, cogsPct: 0.1, opex: 0.15, capex0: 0.2, wacc: 0.3, price: .., volume: .. }
// Each value multiplies that assumption by (1 + value). "revenue" flexes revenue, or volume when the model is built from volume x price;
// "opex" flexes opex or opexPct, whichever the model uses.
function flex(a, change = {}) {
  const b = JSON.parse(JSON.stringify(a)), mul = (v, f) => (Array.isArray(v) ? v.map((x) => x * f) : v * f);
  for (const [k, d] of Object.entries(change)) {
    let key = k;
    if (k === "revenue" && b.revenue == null) key = "volume";
    if (k === "opex" && b.opex == null) key = "opexPct";
    if (b[key] == null) { if (key === "wacc") b.wacc = 0.12 * (1 + d); else if (key === "taxRate") b.taxRate = 0.22 * (1 + d); continue; }
    b[key] = mul(b[key], 1 + d);
  }
  return finModel(b);
}

// Six Sigma maths: defects per million opportunities, process yield and sigma level (with the usual 1.5 shift).
// Acklam's rational approximation of the inverse normal distribution.
const normInv = (p) => {
  const A = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], B = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857],
    C = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], D = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  const q0 = Math.min(Math.max(p, 1e-12), 1 - 1e-12);
  if (q0 < 0.02425) { const q = Math.sqrt(-2 * Math.log(q0)); return (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1); }
  if (q0 > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - q0)); return -(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1); }
  const q = q0 - 0.5, rr = q * q; return (((((A[0] * rr + A[1]) * rr + A[2]) * rr + A[3]) * rr + A[4]) * rr + A[5]) * q / (((((B[0] * rr + B[1]) * rr + B[2]) * rr + B[3]) * rr + B[4]) * rr + 1);
};
// sixSigma({units, opps, defects, lang}) -> { dpmo, yieldPct, sigma, card } ; card goes straight into formulaCard().
function sixSigma({ units, opps, defects, lang = "id" }) {
  const dpmo = defects / (units * opps) * 1e6, y = 1 - dpmo / 1e6, sigma = normInv(y) + 1.5, f = (v, d = 0) => numFmt(v, { lang, decimals: d }), id = lang === "id";
  return { dpmo, yieldPct: y, sigma, card: {
    title: id ? "Tingkat cacat dan sigma" : "Defect rate and sigma level",
    formula: id ? "DPMO = cacat ÷ (unit x peluang per unit) x 1.000.000" : "DPMO = defects ÷ (units x opportunities per unit) x 1,000,000",
    steps: [`${f(defects)} ÷ (${f(units)} x ${f(opps)}) x ${f(1e6)} = ${f(dpmo)}`,
      `${id ? "Hasil proses" : "Yield"} = 1 - ${f(dpmo)} ÷ ${f(1e6)} = ${f(y * 100, 2)}%`,
      `Sigma = ${id ? "invers normal" : "inverse normal"}(${f(y, 4)}) + ${f(1.5, 1)} = ${f(sigma, 2)}`],
    result: `${f(sigma, 2)} sigma`, label: `DPMO ${f(dpmo)}` } };
}
// capability({usl, lsl, mean, sd, lang}) -> { cp, cpk, card } (process capability indices)
function capability({ usl, lsl, mean, sd, lang = "id" }) {
  const f = (v, d = 2) => numFmt(v, { lang, decimals: d }), cp = (usl - lsl) / (6 * sd), cu = (usl - mean) / (3 * sd), cl = (mean - lsl) / (3 * sd), cpk = Math.min(cu, cl), id = lang === "id";
  return { cp, cpk, card: { title: id ? "Kapabilitas proses" : "Process capability",
    formula: id ? "Cp = (atas - bawah) ÷ 6σ\nCpk = min(atas - μ ; μ - bawah) ÷ 3σ" : "Cp = (upper - lower) ÷ 6σ\nCpk = min(upper - μ ; μ - lower) ÷ 3σ",
    steps: [`Cp = (${f(usl)} - ${f(lsl)}) ÷ (6 x ${f(sd)}) = ${f(cp)}`, `Cpk = min(${f(cu)} ; ${f(cl)}) = ${f(cpk)}`],
    result: `Cpk ${f(cpk)}`, label: cpk >= 1.33 ? (id ? "Proses mampu (≥ 1,33)" : "Capable (≥ 1.33)") : (id ? "Belum mampu (< 1,33)" : "Not capable (< 1.33)") } };
}

// Headed panel: the building unit of a dense slide. Draws the head and a frame, and returns the body rect inside the frame.
// Every piece of text on a slide sits inside a panel, a box or a table: never loose on the slide.
// style: "bar" (gradient bar, default) | "tint" (tint bar) | "num" (tint bar with an accent number circle and a bold lead sentence:
// the "1 ... 2 ...which results in ..." chain of case decks). The frame is always drawn unless frame: false (only when the
// block inside draws its own frame).
async function panel(s, { x, y, w, h }, { title, style = "bar", n, frame = true, headH } = {}) {
  if (style === "num") {
    const hh = headH || 0.46, d = Math.min(0.34, hh - 0.08);
    box(s, x, y, w, hh, { fill: P.tint, noLine: true });
    s.addShape(pres.shapes.OVAL, { x: x + 0.08, y: y + (hh - d) / 2, w: d, h: d, fill: { color: P.main }, line: { type: "none" } });
    T(s, String(n ?? ""), { x: x + 0.08, y: y + (hh - d) / 2, w: d, h: d, fontSize: 12, bold: true, color: WHITE, align: "center" });
    T(s, title, { x: x + d + 0.2, y, w: w - d - 0.3, h: hh, fontSize: 10.5, bold: true });
    if (frame) box(s, x, y + hh, w, h - hh, { line: RULE, lw: 0.75 });
    const p = frame ? 0.1 : 0;
    return { x: x + p, y: y + hh + 0.06, w: w - 2 * p, h: h - hh - 0.06 - p };
  }
  const hh = headH || 0.34;
  if (style === "tint") { box(s, x, y, w, hh, { fill: P.tint, noLine: true }); T(s, title, { x: x + 0.12, y, w: w - 0.24, h: hh, fontSize: 11, bold: true, align: "center" }); }
  else await header(s, { x, y, w, h: hh }, title, { align: "center", fontSize: 11 });
  if (frame) box(s, x, y + hh, w, h - hh, { line: RULE, lw: 0.75 });
  const p = frame ? 0.1 : 0;
  return { x: x + p, y: y + hh + 0.06, w: w - 2 * p, h: h - hh - 0.06 - p };
}

// Profit and loss table from finModel: line items down, years across, a cumulative column and a share-of-revenue column.
// lines: keys of the model (default the full ladder); unit: "Rp miliar"; hi: key of the row to stress (e.g. "ebitda").
async function plTable(s, { x, y, w, h }, { model: m, lines, unit = "", lang = "id", hi = "ebitda", cumCol = true, pctCol = true, dec = 0 }) {
  const L0 = FL[lang] || FL.id, keys = lines || ["revenue", "cogs", "gross", "grossPct", "opex", "ebitda", "ebitdaPct", "da", "ebit", "tax", "nopat"];
  const SUB = ["gross", "ebitda", "ebit", "nopat", "fcf"], NEG = ["cogs", "opex", "da", "tax", "capex", "dwc"], PCT = ["grossPct", "ebitdaPct"];
  const nc = m.n + (cumCol ? 1 : 0) + (pctCol ? 1 : 0), lw = Math.min(2.6, w * 0.27), cw = (w - lw) / nc, hh = 0.34, rh = (h - hh) / keys.length;
  await grad(s, x, y, w, hh);
  const heads = [L0.item + (unit ? ` (${unit})` : ""), ...m.years, ...(cumCol ? [L0.cumCol] : []), ...(pctCol ? [L0.pctCol] : [])];
  heads.forEach((t, j) => T(s, t, { x: j ? x + lw + (j - 1) * cw : x + 0.1, y, w: j ? cw : lw - 0.1, h: hh, fontSize: 9.5, bold: true, color: WHITE, align: j ? "center" : "left" }));
  const rev = sum(m.revenue);
  keys.forEach((k, i) => {
    const ry = y + hh + i * rh, sub = SUB.includes(k), isHi = k === hi, pct = PCT.includes(k), vals = m[k];
    if (isHi) box(s, x, ry, w, rh, { fill: P.tint, line: P.main, lw: 1 }); else if (sub) box(s, x, ry, w, rh, { fill: "F3F3F3", noLine: true });
    if (i && !isHi) hline(s, x, ry, w, { color: RULE });
    T(s, L0[k] || k, { x: x + 0.1, y: ry, w: lw - 0.1, h: rh, fontSize: 9.5, bold: sub || isHi, italic: pct });
    const sign = NEG.includes(k) ? -1 : 1, col = (v) => (!pct && v < 0 ? P.main : INK);
    vals.forEach((v, j) => T(s, pct ? fmtN(v, { lang, pct: true }) : fmtN(sign * v, { lang, dec }), { x: x + lw + j * cw, y: ry, w: cw, h: rh, fontSize: 9.5, bold: sub || isHi, italic: pct, color: col(sign * v), align: "center" }));
    let c = m.n;
    if (cumCol) {
      const tot = pct ? (k === "grossPct" ? sum(m.gross) / rev : sum(m.ebitda) / rev) : sign * sum(vals);
      T(s, pct ? fmtN(tot, { lang, pct: true }) : fmtN(tot, { lang, dec }), { x: x + lw + c * cw, y: ry, w: cw, h: rh, fontSize: 9.5, bold: true, italic: pct, color: col(tot), align: "center" }); c++;
    }
    if (pctCol) T(s, pct ? "" : k === "revenue" ? "100%" : fmtN(sum(vals) / rev, { lang, pct: true }), { x: x + lw + c * cw, y: ry, w: cw, h: rh, fontSize: 9.5, italic: true, align: "center" });
  });
  if (cumCol) vline(s, x + lw + m.n * cw, y + hh, h - hh, { dash: "dash", color: MUTED });
}

// Cash flow columns around a zero line: series "cumD" (cumulative discounted, default), "cum", "fcf" (yearly incl. year 0) or "dcf".
// Marks the break-even year with a dashed accent box and a label. unit: small note top-left ("Rp miliar").
async function cashflowChart(s, { x, y, w, h }, { model: m, series = "cumD", unit = "", lang = "id", note, dec = 0 }) {
  const v = m[series === "fcf" ? "cf" : series], labs = m.labels, n = v.length, id = lang === "id";
  const mx = Math.max(0, ...v), mn = Math.min(0, ...v), span = mx - mn || 1, cumS = series.startsWith("cum");
  const top = y + (cumS ? 0.9 : 0.55), lab = y + h - 0.28 - (note ? 0.3 : 0), bot = lab - (mn < 0 ? 0.28 : 0.04), zy = top + (bot - top) * mx / span;
  if (unit) T(s, unit, { x, y, w: w * 0.5, h: 0.24, fontSize: 9, italic: true, color: MUTED, align: "left" });
  const cw = w / n, bw = Math.min(0.7, cw * 0.56);
  const bepT = series.startsWith("cum") ? v.findIndex((q, t) => t > 0 && q >= 0) : -1;
  for (let t = 0; t < n; t++) {
    const bh = Math.max(0.02, (bot - top) * Math.abs(v[t]) / span), bx = x + t * cw + (cw - bw) / 2, by = v[t] >= 0 ? zy - bh : zy;
    if (v[t] >= 0) await grad(s, bx, by, bw, bh); else box(s, bx, by, bw, bh, { fill: P.tint, line: P.main, lw: 0.75 });
    T(s, fmtN(v[t], { lang, dec }), { x: x + t * cw, y: v[t] >= 0 ? by - 0.24 : by + bh + 0.01, w: cw, h: 0.23, fontSize: 9, bold: true, color: v[t] < 0 ? P.main : INK, align: "center" });
    T(s, labs[t], { x: x + t * cw, y: lab, w: cw, h: 0.24, fontSize: 9, bold: t === bepT, align: "center" });
    if (t === bepT) {
      const fy = Math.min(by, zy) - 0.3;
      s.addShape(pres.shapes.RECTANGLE, { x: bx - 0.08, y: fy, w: bw + 0.16, h: Math.abs(zy - by) + bh * 0 + 0.36, fill: { type: "none" }, line: { color: P.main, width: 1.25, dashType: "dash" } });
      const pbk = series === "cumD" ? m.dPayback : m.payback, bl = (id ? "Balik modal " : "Break-even ") + (pbk ? numFmt(pbk.years, { lang, decimals: 1 }) + " " + FL[lang].years : labs[t]);
      const lx = Math.min(x + w - 2.0, Math.max(x, bx + bw / 2 - 1.0));
      T(s, bl, { x: lx, y: Math.max(y + 0.26, fy - 0.28), w: 2.0, h: 0.26, fontSize: 9.5, bold: true, color: P.main, align: "center" });
    }
  }
  hline(s, x, zy, w, { color: INK, w: 1 });
  if (note) T(s, note, { x, y: y + h - 0.3, w, h: 0.3, fontSize: 9, italic: true });
}

// Formula text with real subscripts and superscripts: "CF_t", "(1 + r)^t", "PV_{n+1}" -> runs for T().
function mathRuns(str, base = {}) {
  const out = [], re = /([_^])(\{[^}]*\}|[A-Za-z0-9]+)/g; let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push({ text: str.slice(last, m.index), options: { ...base } });
    out.push({ text: m[2].replace(/^\{|\}$/g, ""), options: { ...base, [m[1] === "_" ? "subscript" : "superscript"]: true } });
    last = re.lastIndex;
  }
  if (last < str.length) out.push({ text: str.slice(last), options: { ...base } });
  return out;
}

// Feasibility tiles: each metric with its value, formula, the numbers put in and a pass/fail verdict.
// items: any of "npv", "irr", "payback", "dpayback", "roi", "pi"; prefix/unit for money ("Rp ", " M").
async function feasibility(s, { x, y, w, h }, { model: m, items = ["npv", "irr", "dpayback", "pi"], lang = "id", prefix = "", unit = "", cols: nc, dec = 0 }) {
  const id = lang === "id", f = (v, d = dec) => fmtN(v, { lang, dec: d, prefix, suffix: unit, paren: false }), p = (v) => fmtN(v, { lang, pct: true }), yr = (v) => numFmt(v, { lang, decimals: 1 }) + " " + FL[lang].years;
  const wc = p(m.wacc), c0 = f(m.capex0), pvIn = m.npv + m.capex0, capT = m.capex0 + sum(m.capex);
  const D = {
    npv: { head: id ? "Nilai sekarang bersih (NPV)" : "Net present value (NPV)", icon: "TbCoins", value: f(m.npv), ok: m.npv > 0,
      formula: "NPV = Σ CF_t ÷ (1 + r)^t - I_0", put: `r = WACC ${wc}; I_0 = ${c0}; ${m.n} ${FL[lang].years}${m.tv ? (id ? " + nilai akhir" : " + terminal value") : ""}`,
      verdict: m.npv > 0 ? (id ? "Positif: proyek menambah nilai" : "Positive: the project adds value") : (id ? "Negatif: proyek menggerus nilai" : "Negative: the project destroys value") },
    irr: { head: id ? "Pengembalian internal (IRR)" : "Internal rate of return (IRR)", icon: "TbPercentage", value: m.irr == null ? "-" : p(m.irr), ok: m.irr != null && m.irr > m.wacc,
      formula: "Σ CF_t ÷ (1 + IRR)^t - I_0 = 0", put: `IRR ${m.irr == null ? "-" : p(m.irr)} vs WACC ${wc}`,
      verdict: m.irr != null && m.irr > m.wacc ? (id ? "Layak: di atas biaya modal" : "Feasible: above cost of capital") : (id ? "Tidak layak: di bawah biaya modal" : "Not feasible: below cost of capital") },
    payback: { head: id ? "Periode balik modal" : "Payback period", icon: "TbClockDollar", value: m.payback ? yr(m.payback.years) : "-", ok: !!m.payback,
      formula: "PB = n + |Kum_n| ÷ CF_{n+1}",
      put: m.payback ? `${m.payback.t - 1} + ${fmtN(-m.payback.before, { lang, dec: 1 })} ÷ ${fmtN(m.payback.next, { lang, dec: 1 })} = ${numFmt(m.payback.years, { lang, decimals: 1 })}` : "-",
      verdict: m.payback ? (id ? `Modal kembali pada ${m.bep}` : `Capital back in ${m.bep}`) : (id ? "Modal belum kembali" : "Not paid back") },
    dpayback: { head: id ? "Balik modal terdiskonto" : "Discounted payback", icon: "TbClockDollar", value: m.dPayback ? yr(m.dPayback.years) : "-", ok: !!m.dPayback,
      formula: "DPB = n + |KumPV_n| ÷ PV_{n+1}",
      put: m.dPayback ? `${m.dPayback.t - 1} + ${fmtN(-m.dPayback.before, { lang, dec: 1 })} ÷ ${fmtN(m.dPayback.next, { lang, dec: 1 })} = ${numFmt(m.dPayback.years, { lang, decimals: 1 })}` : "-",
      verdict: m.dPayback ? (id ? `Modal kembali pada ${m.bepD}` : `Capital back in ${m.bepD}`) : (id ? "Belum kembali dalam periode proyeksi" : "Not paid back in the horizon") },
    roi: { head: id ? "Imbal hasil investasi (ROI)" : "Return on investment (ROI)", icon: "TbChartArrowsVertical", value: m.roi == null ? "-" : p(m.roi), ok: (m.roi || 0) > 0,
      formula: "ROI = (Σ CF_op - I) ÷ I", put: `(${f(sum(m.fcf) + sum(m.capex))} - ${f(capT)}) ÷ ${f(capT)}`,
      verdict: id ? `Tiap Rp1 kembali Rp${numFmt(1 + (m.roi || 0), { lang, decimals: 2 })} (tanpa diskonto)` : `Each 1 returns ${numFmt(1 + (m.roi || 0), { lang, decimals: 2 })} (undiscounted)` },
    pi: { head: id ? "Indeks profitabilitas" : "Profitability index", icon: "TbScale", value: m.pi == null ? "-" : numFmt(m.pi, { lang, decimals: 2 }) + "x", ok: (m.pi || 0) > 1,
      formula: "PI = PV arus masuk ÷ I_0", put: `${f(pvIn)} ÷ ${c0}`,
      verdict: (m.pi || 0) > 1 ? (id ? "Di atas 1: layak" : "Above 1: feasible") : (id ? "Di bawah 1: tidak layak" : "Below 1: not feasible") },
  };
  const k = items.length, cN = nc || (k <= 3 ? k : Math.ceil(k / 2)), rN = Math.ceil(k / cN), g = 0.12, tw = (w - g * (cN - 1)) / cN, th = (h - g * (rN - 1)) / rN;
  for (let i = 0; i < k; i++) {
    const d = D[items[i]], tx = x + (i % cN) * (tw + g), ty = y + Math.floor(i / cN) * (th + g), hh = 0.3;
    box(s, tx, ty, tw, th, { line: RULE, lw: 0.75 });
    box(s, tx, ty, tw, hh, { fill: P.tint, noLine: true });
    T(s, d.head, { x: tx + 0.08, y: ty, w: tw - 0.16, h: hh, fontSize: 9.5, bold: true, align: "center" });
    const vh = Math.min(0.5, th * 0.22), ik = Math.min(0.36, vh);
    await icon(s, d.icon, tx + 0.12, ty + hh + 0.05 + (vh - ik) / 2, ik, P.main);
    T(s, d.value, { x: tx + 0.18 + ik, y: ty + hh + 0.05, w: tw - ik - 0.26, h: vh, fontSize: 18, bold: true, color: P.main, align: "left" });
    // formula in its own tint box, real sub- and superscripts, large enough to read; the numbers put in sit under it
    const vb = Math.min(0.32, th * 0.2), fy = ty + hh + vh + 0.1, rest = ty + th - vb - fy - 0.06, fbh = Math.min(0.46, Math.max(0.34, rest * 0.55));
    box(s, tx + 0.1, fy, tw - 0.2, fbh, { fill: P.tint, noLine: true });
    T(s, mathRuns(d.formula, { fontSize: 11, bold: true, color: INK }), { x: tx + 0.12, y: fy, w: tw - 0.24, h: fbh, align: "center" });
    T(s, mathRuns(d.put, { fontSize: 9 }), { x: tx + 0.1, y: fy + fbh + 0.02, w: tw - 0.2, h: rest - fbh - 0.02, fontSize: 9, align: "center" });
    if (d.ok) await grad(s, tx, ty + th - vb, tw, vb); else box(s, tx, ty + th - vb, tw, vb, { fill: WHITE, line: INK, lw: 0.75 });
    T(s, d.verdict, { x: tx + 0.06, y: ty + th - vb, w: tw - 0.12, h: vb, fontSize: 9, bold: true, color: d.ok ? WHITE : INK, align: "center" });
  }
}

// Scenario comparison: runs the model per case, a bar for each case's net present value with its rate of return and payback,
// then the probability-weighted expected value as a formula strip. cases: [{name, prob, change: {revenue: -0.2, ...}, note}]
async function scenarios(s, { x, y, w, h }, { base, cases, lang = "id", prefix = "", unit = "", hi = 0, dec = 0 }) {
  const id = lang === "id", ms = cases.map((c) => flex(base, c.change || {})), f = (v) => fmtN(v, { lang, dec, prefix, suffix: unit, paren: false });
  const n = cases.length, g = 0.14, stripH = 0.42, cw = (w - g * (n - 1)) / n, ch = h - stripH - 0.1, mx = Math.max(...ms.map((m) => Math.abs(m.npv))) || 1;
  for (let i = 0; i < n; i++) {
    const c = cases[i], m = ms[i], cx = x + i * (cw + g), hh = 0.48, noteH = Math.min(0.75, ch * 0.3);
    box(s, cx, y, cw, ch, i === hi ? { line: P.main, lw: 1.25 } : { line: RULE, lw: 0.75 });
    if (i === hi) await grad(s, cx, y, cw, hh); else box(s, cx, y, cw, hh, { fill: P.tint, noLine: true });
    T(s, [{ text: c.name, options: { bold: true, fontSize: 10.5, breakLine: true } }, { text: (id ? "Peluang " : "Probability ") + fmtN(c.prob, { lang, pct: true }), options: { fontSize: 9 } }], { x: cx + 0.1, y, w: cw - 0.2, h: hh, color: i === hi ? WHITE : INK, align: "center" });
    const by = y + hh + 0.32, bh = ch - hh - 0.32 - noteH - 0.08, bw = Math.min(0.9, cw * 0.34), bx = cx + 0.2, zh = bh * Math.abs(m.npv) / mx;
    hline(s, bx - 0.05, by + bh, bw + 0.1, { color: INK, w: 1 });
    if (m.npv >= 0) await grad(s, bx, by + bh - zh, bw, Math.max(0.02, zh)); else box(s, bx, by + bh - zh, bw, Math.max(0.02, zh), { fill: P.tint, line: P.main, lw: 0.75 });
    T(s, fmtN(m.npv, { lang, dec, paren: false }), { x: bx - 0.3, y: by + bh - zh - 0.26, w: bw + 0.6, h: 0.24, fontSize: 10, bold: true, color: P.main, align: "center" });
    const sx = bx + bw + 0.2, sw = cx + cw - sx - 0.1, row = (t, v, j) => T(s, [{ text: t, options: { fontSize: 9, breakLine: true } }, { text: v, options: { fontSize: 12, bold: true, color: P.main } }], { x: sx, y: by + j * (bh / 3), w: sw, h: bh / 3, align: "left" });
    row("NPV", f(m.npv), 0); row("IRR", m.irr == null ? "-" : fmtN(m.irr, { lang, pct: true }), 1); row(id ? "Balik modal" : "Payback", m.payback ? numFmt(m.payback.years, { lang, decimals: 1 }) + " " + FL[lang].years : "-", 2);
    box(s, cx + 0.08, y + ch - noteH - 0.08, cw - 0.16, noteH, { fill: i === hi ? P.tint : "F3F3F3", noLine: true });
    T(s, c.note || "", { x: cx + 0.16, y: y + ch - noteH - 0.08, w: cw - 0.32, h: noteH, fontSize: 9, align: "left" });
  }
  const ev = sum(ms.map((m, i) => m.npv * cases[i].prob));
  await grad(s, x, y + h - stripH, w, stripH);
  const expr = cases.map((c, i) => `${Math.round(c.prob * 100)}% x ${fmtN(ms[i].npv, { lang, dec })}`).join(" + ");
  T(s, `${id ? "NPV harapan" : "Expected NPV"} = ${expr} = ${f(ev)}`, { x: x + 0.15, y: y + h - stripH, w: w - 0.3, h: stripH, fontSize: 11.5, bold: true, color: WHITE, align: "center" });
  return { models: ms, expected: ev };
}

// Sensitivity tornado: flexes each driver by -pct and +pct, sorts by swing in net present value, base value as the centre line.
// drivers: [{label, key}] with key one of revenue, price, volume, cogsPct, opex, capex0, wacc, taxRate.
async function tornado(s, { x, y, w, h }, { base, drivers, pct = 0.2, lang = "id", prefix = "", unit = "", dec = 0, note }) {
  const id = lang === "id", b = finModel(base).npv, f = (v) => fmtN(v, { lang, dec, prefix, suffix: unit, paren: false });
  const rs = drivers.map((d) => ({ ...d, lo: flex(base, { [d.key]: -pct }).npv, hi: flex(base, { [d.key]: pct }).npv })).sort((p, q) => Math.abs(q.hi - q.lo) - Math.abs(p.hi - p.lo));
  const lw = Math.min(2.2, w * 0.3), gx = x + lw, gw = w - lw - 0.05, legH = 0.34, noteH = note ? 0.3 : 0, rh = (h - legH - noteH) / rs.length;
  const mn = Math.min(b, ...rs.map((r) => Math.min(r.lo, r.hi))), mx = Math.max(b, ...rs.map((r) => Math.max(r.lo, r.hi))), pad = (mx - mn) * 0.22 || 1;
  const X = (v) => gx + gw * (v - (mn - pad)) / (mx - mn + 2 * pad);
  box(s, x, y + 0.06, 0.22, 0.16, { fill: P.tint, line: P.main, lw: 0.75 }); T(s, `-${Math.round(pct * 100)}%`, { x: x + 0.27, y: y + 0.02, w: 0.5, h: 0.24, fontSize: 9 });
  await grad(s, x + 0.8, y + 0.06, 0.22, 0.16); T(s, `+${Math.round(pct * 100)}%`, { x: x + 1.07, y: y + 0.02, w: 0.5, h: 0.24, fontSize: 9 });
  T(s, (id ? "Basis NPV " : "Base NPV ") + f(b), { x: X(b) - 1.1, y: y + 0.02, w: 2.2, h: 0.24, fontSize: 9, bold: true, align: "center" });
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = y + legH + i * rh, bh = Math.min(0.32, rh * 0.62), by = ry + (rh - bh) / 2;
    T(s, r.label, { x, y: ry, w: lw - 0.1, h: rh, fontSize: 9.5, bold: i === 0 });
    for (const [v, up] of [[r.lo, false], [r.hi, true]]) {
      const a1 = Math.min(X(v), X(b)), a2 = Math.max(X(v), X(b));
      if (up) await grad(s, a1, by, Math.max(0.02, a2 - a1), bh); else box(s, a1, by, Math.max(0.02, a2 - a1), bh, { fill: P.tint, line: P.main, lw: 0.75 });
      const left = v < b; T(s, fmtN(v, { lang, dec, paren: false }), { x: left ? a1 - 0.75 : a2 + 0.04, y: by, w: 0.7, h: bh, fontSize: 9, align: left ? "right" : "left" });
    }
  }
  vline(s, X(b), y + legH - 0.04, rs.length * rh + 0.04, { color: INK, w: 1 });
  if (note) T(s, note, { x, y: y + h - noteH, w, h: noteH, fontSize: 9, italic: true });
  return rs;
}

// Unit economics: per segment, contribution per customer per year, lifetime value, acquisition cost, their ratio and months to earn it back.
// segments: [{name, aov (order value), freq (orders per year), margin (0-1), life (years), cac}] ; formulas printed in their own column.
async function unitEconomics(s, { x, y, w, h }, { segments, lang = "id", prefix = "", hi = -1, bench = 3, dec = 0 }) {
  const id = lang === "id", f = (v) => fmtN(v, { lang, dec, prefix, paren: false });
  const segs = segments.map((g) => { const contrib = g.aov * g.freq * g.margin, ltv = contrib * g.life; return { ...g, contrib, ltv, ratio: ltv / g.cac, pb: g.cac / (contrib / 12) }; });
  const R = [
    [id ? "Nilai pesanan rata-rata" : "Average order value", "A", (g) => f(g.aov)],
    [id ? "Pembelian per tahun" : "Orders per year", "B", (g) => numFmt(g.freq, { lang, decimals: 1 }) + "x"],
    [id ? "Margin kontribusi" : "Contribution margin", "C", (g) => fmtN(g.margin, { lang, pct: true })],
    [id ? "Kontribusi per tahun" : "Contribution per year", "D = A x B x C", (g) => f(g.contrib)],
    [id ? "Umur pelanggan (tahun)" : "Customer life (years)", "E", (g) => numFmt(g.life, { lang, decimals: 1 })],
    [id ? "Nilai seumur hidup (LTV)" : "Lifetime value (LTV)", "F = D x E", (g) => f(g.ltv), true],
    [id ? "Biaya akuisisi (CAC)" : "Acquisition cost (CAC)", "G", (g) => f(g.cac)],
    ["LTV ÷ CAC", "H = F ÷ G", (g) => numFmt(g.ratio, { lang, decimals: 1 }) + "x", true],
    [id ? "Balik biaya akuisisi" : "CAC payback", "I = G ÷ (D ÷ 12)", (g) => numFmt(g.pb, { lang, decimals: 1 }) + " " + FL[lang].months],
  ];
  const lw = Math.min(2.3, w * 0.3), fw = Math.min(1.45, w * 0.18), cw = (w - lw - fw) / segs.length, hh = 0.34, rh = (h - hh - 0.32) / R.length;
  await grad(s, x, y, w, hh);
  T(s, id ? "Metrik" : "Metric", { x: x + 0.1, y, w: lw, h: hh, fontSize: 9.5, bold: true, color: WHITE });
  T(s, id ? "Rumus" : "Formula", { x: x + lw, y, w: fw, h: hh, fontSize: 9.5, bold: true, color: WHITE, align: "center" });
  segs.forEach((g, j) => T(s, g.name, { x: x + lw + fw + j * cw, y, w: cw, h: hh, fontSize: 9.5, bold: true, color: WHITE, align: "center" }));
  if (hi >= 0) box(s, x + lw + fw + hi * cw, y + hh, cw, rh * R.length, { fill: P.tint, noLine: true });
  R.forEach(([lab, fx, fn, strong], i) => {
    const ry = y + hh + i * rh; if (i) hline(s, x, ry, w, { color: RULE });
    T(s, lab, { x: x + 0.1, y: ry, w: lw - 0.1, h: rh, fontSize: 9.5, bold: !!strong });
    T(s, fx, { x: x + lw, y: ry, w: fw, h: rh, fontSize: 9, italic: true, color: MUTED, align: "center" });
    segs.forEach((g, j) => T(s, fn(g), { x: x + lw + fw + j * cw, y: ry, w: cw, h: rh, fontSize: 9.5, bold: !!strong, color: strong ? P.main : INK, align: "center" }));
  });
  const ok = segs.filter((g) => g.ratio >= bench).length;
  T(s, id ? `Patokan sehat: LTV ÷ CAC ≥ ${bench}x. ${ok} dari ${segs.length} segmen lolos.` : `Healthy benchmark: LTV ÷ CAC ≥ ${bench}x. ${ok} of ${segs.length} segments pass.`, { x, y: y + h - 0.3, w, h: 0.3, fontSize: 9.5, bold: true, italic: true });
  return segs;
}

// Break-even chart: revenue line against total cost (fixed + variable), the crossing marked, the formula with its numbers under it.
// { fixed, price, varCost, maxUnits, unitName: "porsi", prefix: "Rp " }
async function breakEven(s, { x, y, w, h }, { fixed, price, varCost, maxUnits, unitName = "unit", lang = "id", prefix = "" }) {
  const id = lang === "id", bep = fixed / (price - varCost), M = maxUnits || Math.ceil(bep * 2), f = (v, d = 0) => numFmt(v, { lang, decimals: d });
  const fh = 0.46, top = y + 0.1, bot = y + h - fh - 0.42, gx = x + 0.15, gw = w - 1.25, ymax = Math.max(price * M, fixed + varCost * M) * 1.05;
  const X = (u) => gx + gw * u / M, Y = (v) => bot - (bot - top) * v / ymax;
  hline(s, gx, bot, gw, { color: INK, w: 1 }); vline(s, gx, top, bot - top, { color: INK, w: 1 });
  line2(s, X(0), Y(fixed), X(M), Y(fixed), { color: MUTED, w: 1, dash: "dash" });
  line2(s, X(0), Y(fixed), X(M), Y(fixed + varCost * M), { color: INK, w: 1.75 });
  line2(s, X(0), Y(0), X(M), Y(price * M), { color: P.main, w: 2.25 });
  const bx = X(bep), byy = Y(price * bep), d = 0.16;
  vline(s, bx, byy, bot - byy, { color: P.main, dash: "dash" });
  s.addShape(pres.shapes.OVAL, { x: bx - d / 2, y: byy - d / 2, w: d, h: d, fill: { color: P.main }, line: { color: WHITE, width: 1 } });
  T(s, `${id ? "Titik impas" : "Break-even"} ${f(Math.ceil(bep))} ${unitName}`, { x: bx + 0.14, y: byy + 0.1, w: 2.2, h: 0.28, fontSize: 9.5, bold: true, color: P.main, align: "left" });
  const side = (t, v, o) => T(s, t, Object.assign({ x: X(M) + 0.06, y: v - 0.12, w: 1.0, h: 0.24, fontSize: 9, bold: true, align: "left" }, o));
  side(id ? "Pendapatan" : "Revenue", Y(price * M), { color: P.main });
  side(id ? "Total biaya" : "Total cost", Y(fixed + varCost * M), {});
  side(id ? "Biaya tetap" : "Fixed cost", Y(fixed), { color: MUTED, bold: false });
  [0, 0.5].forEach((q) => T(s, f(M * q), { x: X(M * q) - 0.5, y: bot + 0.03, w: 1.0, h: 0.22, fontSize: 9, align: "center" }));
  T(s, `${f(M)} ${unitName}`, { x: X(M) - 0.6, y: bot + 0.03, w: 1.6, h: 0.22, fontSize: 9, align: "left" });
  T(s, f(Math.ceil(bep)), { x: bx - 0.5, y: bot + 0.2, w: 1.0, h: 0.22, fontSize: 9, bold: true, color: P.main, align: "center" });
  box(s, x, y + h - fh, w, fh, { fill: P.tint, noLine: true });
  T(s, `${id ? "Titik impas" : "Break-even"} = ${id ? "biaya tetap ÷ (harga - biaya variabel)" : "fixed cost ÷ (price - variable cost)"} = ${prefix}${f(fixed)} ÷ (${prefix}${f(price)} - ${prefix}${f(varCost)}) = ${f(bep, 1)} ≈ ${f(Math.ceil(bep))} ${unitName}`,
    { x: x + 0.12, y: y + h - fh, w: w - 0.24, h: fh, fontSize: 9.5, bold: true, align: "center" });
  return { bep };
}

// Assumption list: icon, driver, value, and where the number comes from (source or basis). Put it beside every projection.
// rows: [{icon, label, value, basis}]
async function assumptions(s, { x, y, w, h }, { rows: rs, valueW = 1.1 }) {
  const rh = h / rs.length;
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i], ry = y + i * rh, k = Math.min(0.32, rh * 0.6);
    if (i) hline(s, x, ry, w, { color: RULE });
    if (r.icon) await icon(s, r.icon, x + 0.04, ry + (rh - k) / 2, k, P.main);
    const tx = x + (r.icon ? k + 0.14 : 0.04);
    T(s, [{ text: r.label, options: { bold: true, fontSize: 9.5, breakLine: !!r.basis } }].concat(r.basis ? [{ text: r.basis, options: { fontSize: 9, italic: true, color: MUTED } }] : []), { x: tx, y: ry, w: x + w - valueW - tx - 0.05, h: rh, align: "left" });
    T(s, r.value, { x: x + w - valueW, y: ry, w: valueW, h: rh, fontSize: 11, bold: true, color: P.main, align: "right" });
  }
}

// Bullet body for a panel: bold lead + text per bullet. marker: "dot" (round, default) | "chevron" (">" in the accent).
// Never square bullets. items: [{lead, text}] or strings. Put it inside a panel or box, never loose on the slide.
function bullets(s, { x, y, w, h, valign: rv }, items, { pt = 9.5, valign = rv || "middle", marker = "dot" } = {}) {
  const runs = [];
  items.forEach((it, i) => {
    const o = typeof it === "string" ? { text: it } : it, last = i === items.length - 1;
    runs.push(marker === "chevron" ? { text: ">  ", options: { color: P.main, bold: true, fontSize: pt } } : { text: "●  ", options: { color: P.main, fontSize: pt - 2.5 } });
    if (o.lead) runs.push({ text: o.lead + (o.text ? ": " : ""), options: { bold: true, fontSize: pt } });
    runs.push({ text: o.text || "", options: { fontSize: pt, breakLine: !last } });
  });
  T(s, runs, { x, y, w, h, align: "left", valign, paraSpaceAfter: 4 });
}

Object.assign(module.exports, { finModel, flex, fmtN, sixSigma, capability, normInv, mathRuns, panel, plTable, cashflowChart, feasibility, scenarios, tornado, unitEconomics, breakEven, assumptions, bullets });
