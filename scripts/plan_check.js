#!/usr/bin/env node
// plan_check.js - lint a casedeck plan BEFORE writing the spec: variety, rhythm, quotas, and order vs earlier decks.
// Usage: node plan_check.js /scratch/plan.json [--record] [--no-history] [--ghost]
//   --ghost       print the ghost deck (the titles in order, read as one argument) to show the user for approval
//   --record      after a clean check, append this deck to the history (run it once the deck is built)
//   --no-history  skip the comparison with earlier decks
// History lives in ~/.cache/casedeck/history.json (outside the skill folder). Exit code 1 when any ERROR is found.
//
// plan.json:
// { "context": "consulting proposal for procurement transformation", "storyline": "SL01-B", "noImages": false,
//   "mode": "standard",                       quick (3-5 slides) | standard (6-12) | full (13+, appendix allowed)
//   "question": "How does the client cut indirect spend leakage within a year?",   the governing question
//   "tree": ["Where value leaks", "How to capture it", "What it takes"],          issue or hypothesis tree branches
//   "slides": [ { "title": "Off-contract buying costs 4% of spend every year", "branch": "Where value leaks",
//                 "appendix": false, "role": "Cost of doing nothing", "recipe": "V109", "main": "bubbleChart", "support": ["stackPanel"],
//                 "grid": "cols", "heads": ["line"], "weight": "data", "direction": "radial", "emphasis": "right",
//                 "density": "medium", "assets": ["logo", "photo", "generated"],
//                 "titleForm": "tension", "pattern": "number-led", "items": 4, "length": "detail", "words": 160 }, ... ] }
// grid: cols | rows | band | foot | thirds | quad | lshape | full ; weight: text | visual | data
// direction: horizontal | vertical | radial | grid ; emphasis: left | right | top | bottom | centre | none ; density: light | medium | dense
// words: content words expected (title, subtitle, source not counted): 120+ (60+ on a light slide); dense is the default
// titleForm, pattern, length: see references/content.md ; items: number of main items
const fs = require("fs"), path = require("path"), os = require("os");
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--"));
if (!file) { console.error("usage: node plan_check.js plan.json [--record] [--no-history]"); process.exit(2); }
const plan = JSON.parse(fs.readFileSync(file, "utf8")), ALL = plan.slides || [];
const errors = [], warns = [], E = (m) => errors.push(m), W = (m) => warns.push(m);
// appendix slides sit after the core story and are left out of the rhythm and variety checks
const S = ALL.filter((s) => !s.appendix), APX = ALL.filter((s) => s.appendix), n = S.length;
const mode = plan.mode || (n <= 5 ? "quick" : n <= 12 ? "standard" : "full");
if (!["quick", "standard", "full"].includes(mode)) E(`mode "${mode}" unknown (quick, standard, full)`);
const RANGE = { quick: [3, 5], standard: [6, 12], full: [13, 60] }[mode] || [1, 99];
if (n < RANGE[0] || n > RANGE[1]) W(`${n} core slides for mode "${mode}" (expected ${RANGE[0]}-${RANGE[1]})`);
if (APX.length && mode !== "full" && !plan.appendixAsked) E(`${APX.length} appendix slide(s) in mode "${mode}": appendix only in full mode or when the user asked (set "appendixAsked": true)`);
const firstApx = ALL.findIndex((s) => s.appendix);
if (firstApx >= 0 && ALL.slice(firstApx).some((s) => !s.appendix)) E("appendix slides must come after every core slide");
const MAXUSE = mode === "full" ? 3 : 2;

const CHART = ["plTable", "cashflowChart", "scenarios", "tornado", "unitEconomics", "breakEven", "columnChart", "barRank", "barCompare", "waterfall", "scoreGrid", "stackedBars", "bubbleChart", "slope", "heatmap", "stairs", "marimekko", "dumbbell", "driverTree", "pareto", "controlChart", "riskMatrix"];
const TILE = ["iconGrid", "cardGrid", "logoWall", "fourBox", "questionGrid", "imageCards"];
const STAPLE = ["argumentList", "house", "heatmap", "stackedBars", "bubbleChart", "slope", "stairs", "venn", "milestones", "statement", "orgTree", "cycle",
  "driverTree", "marimekko", "dumbbell", "annotatedPicture", "prosCons", "fourBox", "spectrum", "textColumns", "questionGrid", "zigzag",
  "scqa", "persona", "checkMatrix", "fishbone", "pareto", "controlChart", "formulaCard", "journey", "riskMatrix", "marketSize", "acronym", "currentFuture",
  "plTable", "cashflowChart", "feasibility", "scenarios", "tornado", "unitEconomics", "breakEven", "assumptions"];
const BREATH = ["statement", "heroStat", "venn", "photoPanel", "cycle", "textColumns", "annotatedPicture", "spectrum", "imageCards", "marketSize"];
const blocksOf = (s) => [s.main, ...(s.support || [])].filter(Boolean);
const has = (s, list) => blocksOf(s).some((b) => list.includes(b));
const lbl = (i) => `slide ${i + 1}`;

// ---- uniqueness
const seen = {};
S.forEach((s, i) => { if (!s.recipe) E(`${lbl(i)}: no recipe ID`); else if (seen[s.recipe] != null) E(`${lbl(i)}: recipe ${s.recipe} already used on ${lbl(seen[s.recipe])}`); else seen[s.recipe] = i; });
const mains = {};
// full decks may reuse a main block once, never on neighbouring slides; quick and standard decks never
S.forEach((s, i) => {
  if (mains[s.main] == null) { mains[s.main] = [i]; return; }
  const prev = mains[s.main];
  if (mode !== "full" || prev.length >= 2) E(`${lbl(i)}: main block ${s.main} already the main block of ${prev.map(lbl).join(", ")}`);
  else if (i - prev[prev.length - 1] < 4) E(`${lbl(i)}: main block ${s.main} reused within 4 slides of ${lbl(prev[prev.length - 1])}`);
  prev.push(i);
});
const count = {};
S.forEach((s) => blocksOf(s).forEach((b) => (count[b] = (count[b] || 0) + 1)));
const HELPERS = ["panel", "bullets"]; // panel heads and bullet bodies are the building unit of dense slides, not blocks
Object.entries(count).filter(([b, c]) => c > MAXUSE && !HELPERS.includes(b)).forEach(([b, c]) => E(`block ${b} used ${c} times (max ${MAXUSE}, main or support)`));

// ---- neighbours
for (let i = 1; i < n; i++) {
  const a = S[i - 1], b = S[i];
  if (a.grid && a.grid === b.grid) E(`${lbl(i - 1)} and ${lbl(i)}: same grid family "${b.grid}" in a row`);
  if (a.direction && a.direction === b.direction) E(`${lbl(i - 1)} and ${lbl(i)}: same direction "${b.direction}" in a row (alternate horizontal, vertical, radial, grid)`);
  if (a.emphasis && a.emphasis !== "none" && a.emphasis === b.emphasis) E(`${lbl(i - 1)} and ${lbl(i)}: emphasis sits "${b.emphasis}" on both`);
  if (a.density === "light" && b.density === "light") E(`${lbl(i - 1)} and ${lbl(i)}: two light slides in a row (dense is the default)`);
  if ((a.heads || [])[0] && (a.heads || [])[0] === (b.heads || [])[0]) W(`${lbl(i - 1)} and ${lbl(i)}: same first heading style "${b.heads[0]}"`);
}
for (let i = 2; i < n; i++) if (S[i].weight && S[i].weight === S[i - 1].weight && S[i].weight === S[i - 2].weight) E(`${lbl(i - 2)}-${i + 1}: three "${S[i].weight}" slides in a row`);
// ---- financial chapter: a case that asks for money needs the engine (variants.md group X)
const FIN = ["plTable", "cashflowChart", "feasibility", "scenarios", "tornado", "unitEconomics", "breakEven"];
const asksMoney = /business case|investas|investment|kelayakan|feasib|ekspansi|expansion|launch|peluncuran|bisnis baru|new business|competition|lomba|proposal|capex|modal/i.test([plan.context, plan.question, plan.storyline].join(" "));
const finUsed = S.filter((s) => has(s, FIN)).length;
const finMin = n >= 10 ? 2 : 1, finMax = Math.max(1, Math.round(n * 0.3));
if (asksMoney && n >= 6 && finUsed < finMin) E(`the deck argues an investment or a business case but has ${finUsed} financial-engine slide(s): add ${finMin} (${FIN.join(", ")}), computed with cd.finModel`);
if (finUsed > finMax) E(`${finUsed} financial-engine slides out of ${n}: ideas first, numbers last (max ${finMax}; SKILL.md rule 11)`);
const firstFin = S.findIndex((s) => has(s, FIN));
if (firstFin >= 0 && n >= 5 && firstFin < Math.floor(n * 0.5)) E(`${lbl(firstFin)} is a financial-engine slide in the first half: put the ideas (problem, analysis, strategy, initiatives) before the numbers`);
else if (asksMoney && finUsed < 1) W("the deck argues an investment: consider a feasibility or unit-economics slide (variants.md group X)");

// ---- density: the bar is a case-competition deck (120-250 content words, 3-5 panels per slide)
const light = S.filter((s) => s.density === "light" || BREATH.includes(s.main)).length;
if (light > Math.max(1, Math.floor(n / 5))) E(`${light} light slides (max ${Math.max(1, Math.floor(n / 5))}: one in every five, dense is the default)`);
if (n >= 3 && S.filter((s) => s.density === "dense").length < Math.ceil(n / 3)) E(`only ${S.filter((s) => s.density === "dense").length} dense slides (need ${Math.ceil(n / 3)}+: a third of the deck or more)`);
S.forEach((s, i) => {
  const min = s.density === "light" ? 60 : 120;
  if (s.words == null) E(`${lbl(i)}: add "words" (expected content words, ${min}+)`);
  else if (s.words < min) E(`${lbl(i)}: ${s.words} words planned, need ${min}+ (pull more facts from the source or merge with a neighbour)`);
  else if (s.words > 280) W(`${lbl(i)}: ${s.words} words planned; over 280 rarely fits at 9 pt`);
  const need = s.density === "dense" ? 3 : 2;
  if (blocksOf(s).length < need) E(`${lbl(i)}: ${blocksOf(s).length} block(s); a ${s.density || "medium"} slide needs ${need}+ (main + support panels: 3-5 headed panels on screen)`);
});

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
if (n >= 6 && !lens.has("paragraph")) E("deck needs at least one paragraph slide");
const rich = S.filter((s) => s.length === "detail" || s.length === "paragraph").length;
if (n >= 2 && rich < Math.ceil(n / 2)) E(`only ${rich} slides with detail or paragraph text (need ${Math.ceil(n / 2)}+: micro and line text are labels inside panels)`);
S.forEach((s, i) => { if (s.length && !["micro", "line", "detail", "paragraph"].includes(s.length)) E(`${lbl(i)}: length "${s.length}" unknown (micro, line, detail, paragraph)`); });
if (n >= 5 && counts.size < 3) E(`only ${counts.size} different item counts (need 3+)`);

// ---- story logic: titles are conclusions, together they answer the governing question
const TOPIC = /^(overview|background|introduction|agenda|summary|context|analysis|results|findings|next steps|recommendations?|approach|methodology|timeline|team|appendix|latar belakang|ringkasan|pendahuluan|analisis|hasil|temuan|rekomendasi|langkah selanjutnya|pendekatan|metodologi|jadwal|tim)\b/i;
if (mode !== "quick" && !plan.question) E("no governing question (\"question\"): the deck must answer one question");
if (mode !== "quick" && !(plan.tree || []).length) E("no issue tree (\"tree\": the 2-4 branches that split the question, references/storylines.md section 0)");
const titles = S.map((s) => String(s.title || "").trim());
S.forEach((s, i) => {
  const t = titles[i], words = t.split(/\s+/).filter(Boolean).length;
  if (!t) { E(`${lbl(i)}: no title (write the conclusion, not the topic)`); return; }
  if (TOPIC.test(t) && words <= 4) E(`${lbl(i)}: "${t}" is a topic label, not a conclusion`);
  else if (words < 5 && !/\d/.test(t)) E(`${lbl(i)}: "${t}" is too short to be a conclusion (5+ words, or a number)`);
  if (words > 16) W(`${lbl(i)}: title has ${words} words; it must fit one line (cut to 16 or fewer)`);
  if (/\?$/.test(t) && s.titleForm !== "tension") W(`${lbl(i)}: a question as title only works as titleForm "tension"`);
  if ((plan.tree || []).length && s.branch && !plan.tree.includes(s.branch)) E(`${lbl(i)}: branch "${s.branch}" is not in the tree`);
});
if ((plan.tree || []).length && mode !== "quick") {
  const hit = new Set(S.map((s) => s.branch).filter(Boolean));
  plan.tree.filter((b) => !hit.has(b)).forEach((b) => E(`tree branch "${b}" has no slide`));
  if (S.some((s) => !s.branch)) E(`${S.map((s, i) => (s.branch ? null : lbl(i))).filter(Boolean).join(", ")}: no tree branch`);
}
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
  const a = new Set(norm0(titles[i])), b = norm0(titles[j]), common = b.filter((w) => a.has(w)).length;
  if (b.length && common / Math.max(a.size, b.length) > 0.7) E(`${lbl(i)} and ${lbl(j)}: titles say nearly the same thing`);
}
function norm0(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3); }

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
if (args.includes("--ghost")) {
  console.log(`\nGHOST DECK (${mode}, ${n} core slides${APX.length ? ` + ${APX.length} appendix` : ""})`);
  if (plan.question) console.log(`Question: ${plan.question}`);
  let br = null;
  ALL.forEach((s, i) => {
    if (s.branch && s.branch !== br && !s.appendix) { br = s.branch; console.log(`  [${br}]`); }
    console.log(`  ${String(i + 1).padStart(2)}. ${s.appendix ? "(appendix) " : ""}${s.title || "(no title)"}`);
  });
  console.log("");
}
console.log(`plan_check: ${mode} mode, ${n} slides, storyline ${plan.storyline || "-"}, ${grids.size} grid families, ${heads.size} heading styles, ${staples} staples`);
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
