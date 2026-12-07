#!/usr/bin/env node
// plan_check.js - lint a casedeck plan BEFORE writing the spec: variety, rhythm, quotas, and order vs earlier decks.
// Usage: node plan_check.js /scratch/plan.json [--record] [--no-history]
//   --record      after a clean check, append this deck to the history (run it once the deck is built)
//   --no-history  skip the comparison with earlier decks
// History lives in ~/.cache/casedeck/history.json (outside the skill folder). Exit code 1 when any ERROR is found.
//
// plan.json:
// { "context": "consulting proposal for procurement transformation", "storyline": "SL01-B", "noImages": false,
//   "slides": [ { "role": "Cost of doing nothing", "recipe": "V109", "main": "bubbleChart", "support": ["stackPanel"],
//                 "grid": "cols", "heads": ["line"], "weight": "data", "direction": "radial", "emphasis": "right",
//                 "density": "medium", "assets": ["logo", "photo", "generated"],
//                 "titleForm": "tension", "pattern": "number-led", "items": 4, "length": "line" }, ... ] }
// grid: cols | rows | band | foot | thirds | quad | lshape | full ; weight: text | visual | data
// direction: horizontal | vertical | radial | grid ; emphasis: left | right | top | bottom | centre | none ; density: light | medium | dense
// titleForm, pattern, length: see references/content.md ; items: number of main items
const fs = require("fs"), path = require("path"), os = require("os");
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--"));
if (!file) { console.error("usage: node plan_check.js plan.json [--record] [--no-history]"); process.exit(2); }
const plan = JSON.parse(fs.readFileSync(file, "utf8")), S = plan.slides || [], n = S.length;
const errors = [], warns = [], E = (m) => errors.push(m), W = (m) => warns.push(m);

const CHART = ["columnChart", "barRank", "barCompare", "waterfall", "scoreGrid", "stackedBars", "bubbleChart", "slope", "heatmap", "stairs", "marimekko", "dumbbell", "driverTree"];
const TILE = ["iconGrid", "cardGrid", "logoWall", "fourBox", "questionGrid"];
const STAPLE = ["argumentList", "house", "heatmap", "stackedBars", "bubbleChart", "slope", "stairs", "venn", "milestones", "statement", "orgTree", "cycle",
  "driverTree", "marimekko", "dumbbell", "annotatedPicture", "prosCons", "fourBox", "spectrum", "textColumns", "questionGrid", "zigzag"];
const BREATH = ["statement", "heroStat", "venn", "photoPanel", "cycle", "textColumns", "annotatedPicture", "spectrum"];
const blocksOf = (s) => [s.main, ...(s.support || [])].filter(Boolean);
const has = (s, list) => blocksOf(s).some((b) => list.includes(b));
const lbl = (i) => `slide ${i + 1}`;

// ---- uniqueness
const seen = {};
S.forEach((s, i) => { if (!s.recipe) E(`${lbl(i)}: no recipe ID`); else if (seen[s.recipe] != null) E(`${lbl(i)}: recipe ${s.recipe} already used on ${lbl(seen[s.recipe])}`); else seen[s.recipe] = i; });
const mains = {};
S.forEach((s, i) => { if (mains[s.main] != null) E(`${lbl(i)}: main block ${s.main} already the main block of ${lbl(mains[s.main])}`); else mains[s.main] = i; });
const count = {};
S.forEach((s) => blocksOf(s).forEach((b) => (count[b] = (count[b] || 0) + 1)));
Object.entries(count).filter(([, c]) => c > 2).forEach(([b, c]) => E(`block ${b} used ${c} times (max 2, main or support)`));

// ---- neighbours
for (let i = 1; i < n; i++) {
  const a = S[i - 1], b = S[i];
  if (a.grid && a.grid === b.grid) E(`${lbl(i - 1)} and ${lbl(i)}: same grid family "${b.grid}" in a row`);
  if (a.direction && a.direction === b.direction) E(`${lbl(i - 1)} and ${lbl(i)}: same direction "${b.direction}" in a row (alternate horizontal, vertical, radial, grid)`);
  if (a.emphasis && a.emphasis !== "none" && a.emphasis === b.emphasis) E(`${lbl(i - 1)} and ${lbl(i)}: emphasis sits "${b.emphasis}" on both`);
  if (a.density === "dense" && b.density === "dense") E(`${lbl(i - 1)} and ${lbl(i)}: two dense slides in a row`);
  if ((a.heads || [])[0] && (a.heads || [])[0] === (b.heads || [])[0]) W(`${lbl(i - 1)} and ${lbl(i)}: same first heading style "${b.heads[0]}"`);
}
for (let i = 2; i < n; i++) if (S[i].weight && S[i].weight === S[i - 1].weight && S[i].weight === S[i - 2].weight) E(`${lbl(i - 2)}-${i + 1}: three "${S[i].weight}" slides in a row`);
if (n >= 4) for (let i = 0; i + 4 <= n; i++) if (!S.slice(i, i + 4).some((s) => has(s, BREATH))) { E(`slides ${i + 1}-${i + 4}: no breathing slide (${BREATH.join(", ")})`); break; }

// ---- deck-level variety and quotas
const heads = new Set(S.flatMap((s) => s.heads || []));
if (n >= 3 && heads.size < 3) E(`only ${heads.size} heading styles (need 3+)`);
const grids = new Set(S.map((s) => s.grid).filter(Boolean));
if (n >= 6 && grids.size < 4) E(`only ${grids.size} grid families (need 4+ for 6+ slides)`);
const weights = new Set(S.map((s) => s.weight)), dirs = new Set(S.map((s) => s.direction));
if (n >= 5 && weights.size < 3) E("deck uses fewer than 3 weights (text, visual, data)");
if (n >= 5 && dirs.size < 3) E("deck uses fewer than 3 directions");
if (n >= 5) {
  if (!S.some((s) => has(s, CHART))) E(`no data chart (${CHART.join(", ")})`);
  if (!S.some((s) => has(s, TILE))) E(`no tile grid (${TILE.join(", ")})`);
  if (!S.some((s) => (s.assets || []).includes("generated") || blocksOf(s).includes("svgAsset"))) E("no generated visual (svgAsset or a custom native-shape diagram, mark assets: [\"generated\"])");
}
if (!plan.noImages && n >= 4) {
  const photos = S.filter((s) => (s.assets || []).includes("photo")).length, need = Math.floor(n / 4);
  if (photos < need) E(`only ${photos} slide(s) with a real photo or screenshot (need ${need}: one per 4 slides)`);
}
const staples = S.filter((s) => has(s, STAPLE)).length;
if (n >= 6 && staples < 2) E(`only ${staples} consulting staple slide(s) (need 2+: ${STAPLE.join(", ")})`);
if (!plan.storyline) E("no storyline ID (SL01-SL14 plus variant, see references/storylines.md)");
if (!S.every((s) => s.role)) E("every slide needs a role from its storyline");

// ---- content variety (references/content.md): title forms, item patterns, item counts, text length
const missing = S.map((s, i) => (s.titleForm && s.pattern && s.items && s.length ? null : lbl(i))).filter(Boolean);
if (missing.length) E(`${missing.join(", ")}: add titleForm, pattern, items and length (references/content.md section 5)`);
for (let i = 1; i < n; i++) {
  const a = S[i - 1], b = S[i];
  if (a.titleForm && a.titleForm === b.titleForm) E(`${lbl(i - 1)} and ${lbl(i)}: same title form "${b.titleForm}" in a row`);
  if (a.pattern && a.pattern === b.pattern && a.items === b.items) E(`${lbl(i - 1)} and ${lbl(i)}: same item pattern "${b.pattern}" with the same count (${b.items}) in a row`);
}
for (let i = 2; i < n; i++) if (S[i].items && S[i].items === S[i - 1].items && S[i].items === S[i - 2].items) E(`${lbl(i - 2)}-${i + 1}: three slides in a row with ${S[i].items} items`);
const forms = new Set(S.map((s) => s.titleForm).filter(Boolean)), pats = new Set(S.map((s) => s.pattern).filter(Boolean));
const lens = new Set(S.map((s) => s.length).filter(Boolean)), counts = new Set(S.map((s) => s.items).filter(Boolean));
if (n >= 5 && forms.size < (n >= 8 ? 4 : 3)) E(`only ${forms.size} title forms (need ${n >= 8 ? 4 : 3}+)`);
if (n >= 6 && pats.size < 4) E(`only ${pats.size} item patterns (need 4+)`);
if (n >= 6 && !(lens.has("micro") && lens.has("paragraph"))) E("deck needs at least one micro slide and one paragraph slide");
if (n >= 5 && counts.size < 3) E(`only ${counts.size} different item counts (need 3+)`);

// ---- order versus earlier decks
const HIST = path.join(process.env.CASEDECK_DEPS || path.join(os.homedir(), ".cache", "casedeck"), "history.json");
const hist = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST, "utf8")) : [];
const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const sim = (a, b) => { const m = Math.max(a.length, b.length) || 1; let k = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) k++; return k / m; };
const myMains = S.map((s) => s.main), myRoles = S.map((s) => norm(s.role));
if (!args.includes("--no-history")) {
  hist.slice(-20).forEach((h, j) => {
    const sm = sim(myMains, h.mains || []), sr = sim(myRoles, (h.roles || []).map(norm));
    const tag = `earlier deck "${h.context || "?"}" (${h.date || "?"})`;
    if (sm >= 0.4) E(`main-block order is ${Math.round(sm * 100)}% the same as ${tag}: reorder or swap blocks`);
    if (sr >= 0.5) E(`slide-role order is ${Math.round(sr * 100)}% the same as ${tag}: pick another storyline variant or move roles`);
    if (myMains[0] && myMains[0] === (h.mains || [])[0] && j >= hist.slice(-20).length - 3) W(`opens with the same block (${myMains[0]}) as a recent deck`);
  });
  const last = hist[hist.length - 1];
  if (last && last.storyline && last.storyline === plan.storyline) W(`same storyline variant ${plan.storyline} as the last deck`);
}

// ---- report
console.log(`plan_check: ${n} slides, storyline ${plan.storyline || "-"}, ${grids.size} grid families, ${heads.size} heading styles, ${staples} staples`);
warns.forEach((m) => console.log("  warn  " + m));
errors.forEach((m) => console.log("  ERROR " + m));
if (errors.length) { console.log(`${errors.length} error(s): fix the plan, then run again.`); process.exit(1); }
console.log("plan ok");
if (args.includes("--record")) {
  fs.mkdirSync(path.dirname(HIST), { recursive: true });
  hist.push({ date: new Date().toISOString().slice(0, 10), context: plan.context || "", storyline: plan.storyline || "", roles: myRoles, mains: myMains });
  fs.writeFileSync(HIST, JSON.stringify(hist.slice(-50), null, 1));
  console.log("recorded in " + HIST);
}
