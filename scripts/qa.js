#!/usr/bin/env node
// qa.js - automatic checks on a built deck, so quality does not depend on eyeballing renders alone.
// Usage: NODE_PATH=<deps> node qa.js deck.pptx [--brands "Coupa,SAP"] [--allow "SAP,IBM"] [--light 4] [--strict]
//   --no-density  skip the word and panel counts (block galleries and snapshot tests only)
//   --benchmark  allow short comparison tables; reject footer sources
//   --references  comma-separated APA reference slide numbers (no density, logo or panel requirement)
//   --light   slide numbers planned as light (60+ content words allowed instead of 90+)
//   --brands  brand names that must have a picture (logo) on every slide that names them
//   --allow   all-caps words that are allowed (official brand names); everything else in caps counts as an acronym
//   --strict  warnings also fail the run
// Checks: text under 9 pt, em/en dashes and unicode arrows, acronyms, banned shapes (rounded rectangles, shadows),
// shapes off the slide, anything extra bottom-left, likely text overflow, text boxes overlapping each other,
// content stuck to the top of its box, empty horizontal bands in the content area, brands named without a logo,
// thin slides (content words under 90 = error, under 120 = warning; title, subtitle and source line not counted),
// loose text that no panel, box, table or picture holds.
// Exit code 1 on any ERROR (or any WARN with --strict). Render and look at the slides as well: this catches most, not all.
const fs = require("fs"), JSZip = require("jszip");
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--"));
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : ""; };
if (!file) { console.error("usage: node qa.js deck.pptx [--brands A,B] [--allow SAP,IBM] [--strict]"); process.exit(2); }
const brands = opt("--brands").split(",").map((b) => b.trim()).filter(Boolean);
const benchmark = args.includes("--benchmark");
const references = new Set(opt("--references").split(",").map(Number).filter(Boolean));
const lightSet = new Set(opt("--light").split(",").map((x) => +x).filter(Boolean));
// standard finance and quality metric names that case decks print as-is (always spelled out once in the formula or head)
const METRICS = ["PV","PB","DPB","NPV", "IRR", "WACC", "EBITDA", "EBIT", "ROI", "PI", "LTV", "CAC", "DPMO", "CF"];
const allow = new Set(opt("--allow").split(",").map((b) => b.trim()).filter(Boolean).concat(METRICS));
const EMU = 914400, SW = 13.333, SH = 7.5, CT = 1.58, CB = 6.5;
const out = [], E = (n, m) => out.push(["ERROR", n, m]), W = (n, m) => out.push(["warn ", n, m]);

const num = (s, re) => { const m = s.match(re); return m ? +m[1] : null; };
// A shape that can hold text: a picture (gradient bars are pictures), a table or chart, or a filled or outlined shape.
function framedOf(kind, body) {
  if (kind === "pic" || kind === "graphicFrame") return true;
  if (kind !== "sp") return false;
  const spPr = (body.match(/<p:spPr>([\s\S]*?)<\/p:spPr>/) || [, ""])[1], ln = (spPr.match(/<a:ln[^>]*>([\s\S]*?)<\/a:ln>/) || [, null])[1];
  const fill = /<a:solidFill>|<a:gradFill>/.test(spPr.replace(/<a:ln[\s\S]*?<\/a:ln>/, ""));
  return fill || (ln != null && !/<a:noFill/.test(ln));
}
function parseShapes(xml) {
  const shapes = [];
  const re = /<p:(sp|pic|graphicFrame|cxnSp)>([\s\S]*?)<\/p:\1>/g; let m;
  while ((m = re.exec(xml))) {
    const kind = m[1], body = m[2];
    const x = num(body, /<a:off x="(-?\d+)"/), y = num(body, /<a:off x="-?\d+" y="(-?\d+)"/);
    const cx = num(body, /<a:ext cx="(\d+)"/), cy = num(body, /<a:ext cx="\d+" cy="(\d+)"/);
    const isPh = /<p:ph\s/.test(body);
    if (x == null && !isPh) continue;
    const runs = [...body.matchAll(/<a:r>([\s\S]*?)<\/a:r>/g)].map((r) => ({ sz: num(r[1], /sz="(\d+)"/), t: (r[1].match(/<a:t>([\s\S]*?)<\/a:t>/) || [, ""])[1] }));
    const paras = [...body.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)].map((p) => [...p[1].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((t) => t[1]).join(""));
    shapes.push({ kind, isPh, bodyPlaceholder: /<p:ph[^>]*type="body"/.test(body), x: x / EMU, y: y / EMU, w: cx / EMU, h: cy / EMU, runs, paras, text: runs.map((r) => r.t).join(" ").trim(),
      geom: (body.match(/prstGeom prst="(\w+)"/) || [, ""])[1], shadow: /outerShdw|innerShdw/.test(body), anchor: (body.match(/anchor="(\w+)"/) || [, "ctr"])[1],
      rot: /<a:xfrm[^>]*rot="/.test(body), framed: framedOf(kind, body),
      line: kind === "cxnSp" || (body.match(/prstGeom prst="(\w+)"/) || [, ""])[1] === "line" });
  }
  return shapes;
}
const estH = (s) => s.paras.reduce((a, p, i) => { const sz = (s.runs.find((r) => r.sz) || {}).sz / 100 || 10; return a + Math.max(1, Math.ceil((p.length * sz * 0.48) / 72 / Math.max(0.3, s.w))) * sz * 1.22 / 72; }, 0);
const inside = (a, b, pad = 0.02) => a.x >= b.x - pad && a.y >= b.y - pad && a.x + a.w <= b.x + b.w + pad && a.y + a.h <= b.y + b.h + pad;
const overlapArea = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

(async () => {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
  let picsSlides = 0;
  for (const f of slides) {
    const n = +f.match(/slide(\d+)/)[1], xml = await zip.file(f).async("string"), S = parseShapes(xml);
    const reference = references.has(n);
    const txt = S.filter((s) => s.text), all = S.filter((s) => !s.isPh);
    const slideText = S.map((s) => s.text).join(" ");
    if (S.some((s) => s.kind === "pic")) picsSlides++;
    // A tall evidence row can extend below the usual content area.
    const footer = (s) => s.y >= 6.6 && !(benchmark && !reference && all.some((b) =>
      b.framed && !b.text && b.y < CB && b.h >= 0.6 && inside(s, b)));
    if (benchmark || reference) {
      if (txt.some((s) => /\|/.test(s.text.replace(/https?:\/\/\S+/g, "")) || /^pillar\s+\d+\b/i.test(s.text))) E(n, "use topic titles and commas, not numbered pillars or pipes");
      if (txt.some((s) => /not publicly disclosed/i.test(s.text))) E(n, "use - for missing fields");
      if (txt.some((s) => footer(s) && s.x < SW / 2)) E(n, "move source citations under each logo");
      if (reference && txt.some((s) => s.bodyPlaceholder || (s.y > 0.9 && s.y < 1.36))) E(n, "omit the reference subtitle");
    }
    // text rules
    for (const s of txt) {
      for (const r of s.runs) if (r.sz && r.sz < 900 && r.t.trim()) E(n, `text under 9 pt (${r.sz / 100} pt): "${r.t.slice(0, 40)}"`);
      if (/[\u2013\u2014]/.test(s.text)) E(n, `em/en dash in "${s.text.slice(0, 50)}"`);
      if (/[\u2190-\u21FF\u27F6\u279C\u2794]/.test(s.text)) E(n, `unicode arrow in "${s.text.slice(0, 50)}"`);
      for (const a of (reference ? s.text.replace(/https?:\/\/\S+/g, "") : s.text).match(/\b[A-Z]{2,}\b/g) || []) if (!allow.has(a)) E(n, `acronym "${a}" (spell it out, or pass --allow for a brand name)`);
    }
    // shapes
    for (const s of all) {
      if (/^round|snip|flowChartTerminator/.test(s.geom)) E(n, `banned shape "${s.geom}" (square corners only)`);
      if (s.shadow) E(n, "shadow or glow on a shape");
      if (!s.rot && (s.x < -0.01 || s.y < -0.01 || s.x + s.w > SW + 0.01 || s.y + s.h > SH + 0.01)) E(n, `shape off the slide at (${s.x.toFixed(2)}, ${s.y.toFixed(2)})`);
      if (s.text && footer(s) && !(Math.abs(s.x - 0.55) < 0.05 || Math.abs(s.x - 11.78) < 0.05)) E(n, `extra text at the bottom: "${s.text.slice(0, 40)}" (bottom-left holds only the source line)`);
    }
    // overflow
    for (const s of txt) if (s.h > 0) {
      const e = estH(s);
      if (s.isPh && e > s.h * 1.35) W(n, `title or subtitle likely wraps to two lines (rule 8: one line each): "${s.text.slice(0, 50)}"`);
      else if (!s.isPh && e > s.h * 1.35 + 0.06) W(n, `text may overflow its box (${e.toFixed(2)} in needed, ${s.h.toFixed(2)} in given): "${s.text.slice(0, 45)}"`);
    }
    // text over text
    const tb = txt.filter((s) => !s.isPh && s.y < 6.6);
    for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) {
      const a = tb[i], b = tb[j], o = overlapArea(a, b), sm = Math.min(a.w * a.h, b.w * b.h);
      if (sm > 0 && o / sm > 0.35) W(n, `text boxes overlap: "${a.text.slice(0, 25)}" / "${b.text.slice(0, 25)}"`);
    }
    // content stuck to the top of a box
    const boxes = all.filter((s) => s.kind === "sp" && s.geom === "rect" && !s.text && s.h >= 0.9 && s.w >= 0.9 && s.y >= CT - 0.05);
    for (const b of boxes) {
      // content flush with the box top (a head band, a corner number, a quote mark) is a header, not the body
      const kids = all.filter((s) => s !== b && !s.line && inside(s, b) && (s.text || s.kind === "pic") && s.w < b.w * 0.98 && s.y - b.y > 0.1 && !(s.kind === "pic" && s.w < 0.45 && s.h < 0.45 && !s.text));
      // (small corner icons are decoration, not the body)
      if (kids.length < 2) continue;
      const tops = kids.map((s) => (s.text && s.anchor === "ctr" ? s.y + Math.max(0, (s.h - estH(s)) / 2) : s.y));
      const bots = kids.map((s, i) => (s.text ? (s.anchor === "ctr" ? tops[i] + Math.min(s.h, estH(s)) : s.y + Math.min(s.h, estH(s))) : s.y + s.h));
      const gTop = Math.min(...tops) - b.y, gBot = b.y + b.h - Math.max(...bots);
      if (gBot - gTop > Math.max(0.55, b.h * 0.3)) W(n, `content sits high in a ${b.w.toFixed(1)}x${b.h.toFixed(1)} in box (top gap ${gTop.toFixed(2)}, bottom gap ${gBot.toFixed(2)})`);
    }
    // empty bands in the content area
    const cover = all.filter((s) => s.y + s.h > CT && s.y < CB).map((s) => [Math.max(CT, s.y), Math.min(CB, s.y + Math.max(s.h, 0.02))]).sort((a, b) => a[0] - b[0]);
    let cur = CT, gap = 0;
    for (const [a, b] of cover) { if (a > cur) gap = Math.max(gap, a - cur); cur = Math.max(cur, b); }
    gap = Math.max(gap, CB - cur);
    if (gap > 0.6) W(n, `empty band of ${gap.toFixed(2)} in across the content area`);
    // density: count content words (not the title or subtitle placeholders, not the source line or page number)
    const body = S.filter((s) => s.text && !s.isPh && s.y < 6.6 && s.y + s.h > CT - 0.05);
    const words = body.reduce((a, s) => a + s.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length, 0);
    const isLight = lightSet.has(n), floor = isLight ? 60 : 90, dens = !reference && !args.includes("--no-density");
    if (!dens || benchmark) {}
    else if (words < floor) E(n, `thin slide: ${words} content words (need 120-250${isLight ? "; 60+ on a light slide" : "; pass --light " + n + " if it is the planned light slide"})`);
    else if (!isLight && words < 120) W(n, `${words} content words; aim for 120-250 with 3-5 headed panels`);
    if (dens && !benchmark && !isLight && body.length < 8) W(n, `only ${body.length} text boxes in the content area; dense slides have 3-5 panels with heads, evidence and a so-what`);
    // loose text: every text in the content area sits inside a panel, box, table, picture or tile (no floating text)
    if (dens) {
      const holders = S.filter((s) => s.framed && !s.line && !s.text && s.w > 0.25 && s.h > 0.2);
      for (const t of body) {
        const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
        if (!holders.some((c) => cx >= c.x - 0.03 && cx <= c.x + c.w + 0.03 && cy >= c.y - 0.03 && cy <= c.y + c.h + 0.03))
          E(n, `loose text outside any panel, box or grid: "${t.text.slice(0, 45)}" (wrap it in cd.panel or a box)`);
      }
    }
    // brands
    for (const br of reference ? [] : brands) if (new RegExp(`\\b${br.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(slideText) && !S.some((s) => s.kind === "pic")) E(n, `"${br}" is named but the slide has no logo picture`);
  }
  const errs = out.filter((o) => o[0] === "ERROR").length, warns = out.length - errs;
  for (const [k, n, m] of out.sort((a, b) => a[1] - b[1])) console.log(`  ${k} slide ${n}: ${m}`);
  console.log(`qa: ${slides.length} slides, ${picsSlides} with pictures, ${errs} error(s), ${warns} warning(s)`);
  process.exit(errs || (args.includes("--strict") && warns) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
