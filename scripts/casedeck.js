// casedeck.js - dense, square-cornered "consulting case" slide blocks on top of pptxgenjs.
// Usage (from a spec file kept OUTSIDE the skill folder):
//   const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
//   const deck = cd.createDeck({ title, total: 4 });
//   const s = deck.slide({ title, subtitle, source, section });
//   await cd.kpiStrip(s, { x, y, w, h }, [...]);
//   await deck.save("out.pptx");
// All coordinates are inches on a 13.333 x 7.5 canvas. Content area: x 0.55-12.78, y 1.58-6.55. Bottom-left (y 6.8) is reserved for the source line only.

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
let pres = null;
const L = { left: 0.55, right: 12.78, width: 12.23 };

// ---------------------------------------------------------------- assets
const cache = {};
const resolveIcon = (I) => (typeof I === "string" ? tb[I] || (() => { throw new Error("Unknown Tabler icon: " + I); })() : I);
const iconMarkup = (I, px, c) => renderToStaticMarkup(React.createElement(resolveIcon(I), { size: px, color: "#" + c })).replace(/currentColor/g, "#" + c);
const toData = async (svg) => "image/png;base64," + (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64");
async function iconPng(I, c = INK) {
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
const T = (s, text, o = {}) => s.addText(cleanRuns(text), Object.assign({ margin: 0, isTextBox: true, fontFace: "Arial", fontSize: 10, color: INK, valign: "middle" }, o,
  { fontSize: Math.max(MIN_PT, o.fontSize || 10) }));
// Small arrow marker: "->" where it reads well, "|>" (bold, accent) where "->" would look too small.
const arrowMark = (s, x, y, h, o = {}) => T(s, o.text || "|>", { x, y, w: o.w || 0.3, h, fontSize: o.fontSize || 11, bold: true, color: o.color || P.main, align: "center" });
const box = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || WHITE },
  line: o.noLine ? { type: "none" } : { color: o.line || P.main, width: o.lw || 1 }, objectName: o.name });
const hline = (s, x, y, w, o = {}) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: o.color || RULE, width: o.w || 0.75, dashType: o.dash } });
const vline = (s, x, y, h, o = {}) => s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: o.color || RULE, width: o.w || 0.75, dashType: o.dash } });
const icon = async (s, I, x, y, k = 0.2, c = INK) => s.addImage({ data: await iconPng(I, c), x, y, w: k, h: k });
async function grad(s, x, y, w, h) { s.addImage({ data: await gradPng(w, h), x, y, w, h }); }
async function header(s, { x, y, w, h = 0.32 }, label, o = {}) {
  await grad(s, x, y, w, h);
  if (label) T(s, label, { x: x + 0.15, y, w: w - 0.3, h, fontSize: o.fontSize || 12, bold: true, color: WHITE, align: o.align || "left" });
}
async function ring(s, I, x, y, d, o = {}) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: o.fill || WHITE }, line: { color: P.main, width: 1 } });
  const k = d * 0.55; await icon(s, I, x + (d - k) / 2, y + (d - k) / 2, k);
}
function numSquare(s, label, x, y, d) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: d, h: d, fill: { color: P.main }, line: { type: "none" } });
  T(s, label, { x, y, w: d, h: d, fontSize: d >= 0.5 ? 18 : 14, bold: true, color: WHITE, align: "center" });
}
const twoLine = (a, b, o = {}) => [{ text: a, options: { bold: true, fontSize: o.a || 11, breakLine: true } }, { text: b, options: { fontSize: o.b || 9, italic: !!o.italic } }];

// ---------------------------------------------------------------- deck
function createDeck({ title = "Deck", total = 4, palette = "red" } = {}) {
  P = typeof palette === "string" ? PALETTES[palette] : palette;
  pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
  pres.title = title;
  pres.defineSlideMaster({
    title: "CASE", background: { color: WHITE },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.55, y: 0.55, w: 12.23, h: 0.4, fontSize: 20, bold: true, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.55, y: 0.97, w: 12.23, h: 0.36, fontSize: 16, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { line: { x: 0.55, y: 1.4, w: 12.23, h: 0, line: { color: P.main, width: 1.5 } } },
    ],
  });
  let n = 0;
  return {
    pres,
    slide({ title: t, subtitle = "", source = "", section }) {
      n += 1;
      pres.addSection({ title: section || `Slide ${n}` });
      const s = pres.addSlide({ masterName: "CASE", sectionTitle: section || `Slide ${n}` });
      s.addText(t, { placeholder: "title" });
      if (subtitle) s.addText(subtitle, { placeholder: "body" });
      // bottom-left holds ONLY the source line; page number sits bottom-right
      if (source) T(s, source, { x: 0.55, y: 6.8, w: 11.0, h: 0.3, fontSize: 9.5, color: MUTED });
      T(s, `${n} / ${total}`, { x: 11.78, y: 6.8, w: 1.0, h: 0.3, fontSize: 10, bold: true, align: "right" });
      return s;
    },
    async save(file) {
      await pres.writeFile({ fileName: file });
      await applyThemeColors(file);
      return file;
    },
  };
}

async function applyThemeColors(file) {
  const fs = require("fs");
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const scheme = `<a:clrScheme name="Casedeck"><a:dk1><a:srgbClr val="${INK}"/></a:dk1><a:lt1><a:srgbClr val="${WHITE}"/></a:lt1><a:dk2><a:srgbClr val="${P.deep}"/></a:dk2><a:lt2><a:srgbClr val="${P.tint}"/></a:lt2><a:accent1><a:srgbClr val="${P.main}"/></a:accent1><a:accent2><a:srgbClr val="${P.light}"/></a:accent2><a:accent3><a:srgbClr val="${P.deep}"/></a:accent3><a:accent4><a:srgbClr val="${MUTED}"/></a:accent4><a:accent5><a:srgbClr val="8C8C8C"/></a:accent5><a:accent6><a:srgbClr val="${RULE}"/></a:accent6><a:hlink><a:srgbClr val="${P.main}"/></a:hlink><a:folHlink><a:srgbClr val="${P.deep}"/></a:folHlink></a:clrScheme>`;
  for (const name of Object.keys(zip.files).filter((f) => /^ppt\/theme\/theme\d+\.xml$/.test(f))) {
    const xml = await zip.file(name).async("string");
    zip.file(name, xml.replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme));
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

// ================================================================ BLOCKS
// Every block takes (slide, rect {x,y,w,h}, data). Keep text short: blocks do not auto-shrink.

// KPI strip: tinted band, 3-5 big numbers with icon rings and vertical separators.
async function kpiStrip(s, { x, y, w, h = 0.92 }, items) {
  box(s, x, y, w, h, { fill: P.tint, noLine: true });
  const cw = w / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], cx = x + i * cw;
    if (i) vline(s, cx, y + 0.14, h - 0.28);
    await ring(s, it.icon, cx + 0.2, y + (h - 0.5) / 2, 0.5);
    T(s, twoLine(it.value, it.label, { a: 18 }), { x: cx + 0.82, y: y + 0.04, w: cw - 0.9, h: h - 0.08 });
  }
}

// Status table: icon + item + filled/outlined status chip. items: [{icon, text, ok}]
async function statusTable(s, { x, y, w, h }, { title, colItem = "Item", colStatus = "Status", yes = "Sudah", no = "Belum", items }) {
  await header(s, { x, y, w }, title);
  T(s, colItem, { x, y: y + 0.38, w: w - 1.2, h: 0.24, bold: true });
  T(s, colStatus, { x: x + w - 1.05, y: y + 0.38, w: 1.0, h: 0.24, bold: true, align: "center" });
  hline(s, x, y + 0.63, w, { color: INK, w: 1 });
  const rh = Math.min(0.36, (h - 0.67) / items.length);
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
async function timeline(s, { x, y, w, h }, { title, steps, note }) {
  await header(s, { x, y, w }, title);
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
async function chain(s, { x, y, w, h }, { title, steps, result, note }) {
  await header(s, { x, y, w }, title);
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
      else if (b.type === "pills") cell.forEach((p, k) => { const py = cy + 0.06 + k * 0.29; box(s, cx + 0.08, py, cw - 0.16, 0.25, { fill: c.highlight ? WHITE : P.tint, noLine: true }); T(s, p, { x: cx + 0.15, y: py, w: cw - 0.3, h: 0.25, fontSize: 9 }); });
      else if (b.type === "arrow") { arrowMark(s, cx + 0.04, cy, b.h); T(s, cell, { x: cx + 0.38, y: cy, w: cw - 0.45, h: b.h, fontSize: 9.5, bold: true }); }
      else T(s, cell, { x: cx + 0.08, y: cy, w: cw - 0.16, h: b.h, fontSize: 9.5, valign: "top" });
    }
  }
}

// Stack panel: header + stacked rows (icon ring, bold title, text, italic note). Optional tinted footnote.
async function stackPanel(s, { x, y, w, h }, { title, rows, footnote }) {
  await header(s, { x, y, w, h: 0.42 }, title);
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
async function cardGrid(s, { x, y, w, h }, { cols = 2, cards }) {
  const g = 0.1, rows = Math.ceil(cards.length / cols), cw = (w - g * (cols - 1)) / cols, ch = (h - g * (rows - 1)) / rows;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i], cx = x + (i % cols) * (cw + g), cy = y + Math.floor(i / cols) * (ch + g);
    box(s, cx, cy, cw, ch);
    numSquare(s, c.num, cx, cy, 0.42);
    T(s, c.title, { x: cx + 0.55, y: cy, w: cw - 0.65, h: 0.42, fontSize: 11.5, bold: true });
    hline(s, cx + 0.12, cy + 0.5, cw - 0.24, { color: P.main, dash: "dash", w: 1 });
    const bh = Math.min(0.32, (ch - 0.9) / c.bullets.length);
    for (let j = 0; j < c.bullets.length; j++) {
      const b = c.bullets[j], by = cy + 0.58 + j * bh;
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
    await icon(s, items[i].icon, cx + 0.12, y + 0.2, 0.3, P.main);
    T(s, twoLine(items[i].value, items[i].label, { a: 12 }), { x: cx + 0.12, y: y + 0.52, w: cw - 0.2, h: h - 0.55, valign: "top" });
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
    await icon(s, t.icon, tx + 0.1, y + 0.1, 0.24, P.main);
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
async function flowRows(s, { x, y, w, h }, { title, rows }) {
  await header(s, { x, y, w, h: 0.34 }, title);
  const g = 0.15, rh = (h - 0.48 - g * (rows.length - 1)) / rows.length;
  const lw = w * 0.215, cw = w * 0.225, ow = w * 0.19;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], ry = y + 0.48 + i * (rh + g);
    box(s, x, ry, lw, rh);
    await icon(s, r.icon, x + lw / 2 - 0.25, ry + 0.12, 0.5);
    T(s, r.label, { x: x + 0.05, y: ry + 0.66, w: lw - 0.1, h: rh - 0.7, fontSize: 11, bold: true, align: "center" });
    vline(s, x + lw + 0.12, ry, rh, { color: INK, w: 1, dash: "dash" });
    for (let j = 0; j < 2; j++) {
      const c = r.causes[j], cx = x + lw + 0.25 + j * (cw + 0.3);
      box(s, cx, ry, cw, rh);
      await icon(s, c.icon, cx + cw / 2 - 0.13, ry + 0.1, 0.26);
      T(s, c.title, { x: cx + 0.06, y: ry + 0.38, w: cw - 0.12, h: 0.26, fontSize: 11, bold: true, align: "center" });
      T(s, c.text, { x: cx + 0.06, y: ry + 0.64, w: cw - 0.12, h: rh - 0.68, fontSize: 9, align: "center", valign: "top" });
    }
    T(s, "+", { x: x + lw + 0.25 + cw, y: ry, w: 0.3, h: rh, fontSize: 20, bold: true, align: "center" });
    const ax = x + lw + 0.25 + 2 * cw + 0.38;
    s.addShape(pres.shapes.RIGHT_ARROW, { x: ax, y: ry + rh / 2 - 0.19, w: 0.34, h: 0.38, fill: { color: INK }, line: { type: "none" } });
    const ox = x + w - ow;
    box(s, ox, ry + 0.06, ow, rh - 0.12, { fill: P.tint, noLine: true });
    await icon(s, r.outcome.icon, ox + ow / 2 - 0.12, ry + 0.14, 0.24);
    T(s, r.outcome.title, { x: ox + 0.04, y: ry + 0.4, w: ow - 0.08, h: 0.3, fontSize: 9.5, bold: true, align: "center" });
    T(s, r.outcome.text, { x: ox + 0.06, y: ry + 0.7, w: ow - 0.12, h: rh - 0.8, fontSize: 9, align: "center", valign: "top" });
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

module.exports = {
  PALETTES, INK, WHITE, RULE, MUTED, L, tb,
  createDeck, palette: () => P,
  // primitives
  T, box, hline, vline, icon, grad, header, ring, numSquare, twoLine, arrowMark, clean,
  // blocks
  kpiStrip, statusTable, timeline, chain, matrix, stackPanel, cardGrid, numberStrip, verdictStrip, butterfly, noteTiles, callout, flowRows,
  picture, assetStrip,
};
