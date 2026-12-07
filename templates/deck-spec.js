// deck-spec.js - starting point for a new deck spec. COPY it to the scratchpad; never edit it here.
// One function per slide in SLIDES, so a single slide can be changed and rebuilt without touching the rest.
// Build all:      CASEDECK=<skill> NODE_PATH=<deps> node spec.js out.pptx
// Preview some:   CASEDECK=<skill> NODE_PATH=<deps> node spec.js preview.pptx --only 3,5
//                 (page numbers still read "3 / N" and "5 / N", so the preview matches the final deck)
// Optional:       --profile <name>   load a saved style profile (only when the user asked for one)
//                 --brand <brand.json>  colours, font and logo from scripts/template_extract.py
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const { CONTENT: C, cols, rows, rowsFixed } = cd;
const fs = require("fs");
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const OUT = argv.find((a) => a.endsWith(".pptx")) || "deck.pptx";
const ONLY = (opt("--only") || "").split(",").map(Number).filter(Boolean);

// ---------------------------------------------------------------- deck settings
const A = "/path/to/scratch/assets/";                         // downloaded logos and photos
const SRC = "Source: <document title>, <chapter / section>."; // cite the document itself (rule 13)
const LOOK = Object.assign(
  { palette: "red" },                                          // default look; change only when the user asks
  opt("--profile") ? cd.loadProfile(opt("--profile")) : {},
  opt("--brand") ? { brand: JSON.parse(fs.readFileSync(opt("--brand"), "utf8")) } : {},
);
const TRACKER = null;                                          // e.g. ["Context", "Diagnosis", "Plan"] for long decks, if wanted

// ---------------------------------------------------------------- slides: one entry each, in story order
// head: what deck.slide() receives (title, subtitle, source, notes, footnotes, chapter, appendix)
// build: async (s) => { ...blocks... }
const SLIDES = [
  {
    head: { title: "Conclusion one, stated as a full claim", subtitle: "The message in one sentence", source: SRC, notes: "What to say on this slide." },
    build: async (s) => {
      const [l, r] = cols(C, [1, 1.2]);
      await cd.argumentList(s, l, { title: "Summary", rows: [{ icon: "TbTarget", lead: "Point one", text: "Why it matters", tag: "Problem" }] });
      await cd.nativeChart(s, r, { title: "Numbers from the source", head: "line", type: "col", categories: ["A", "B", "C"], series: [{ name: "Value", values: [1, 2, 3] }], highlight: 2 });
    },
  },
  // { head: {...}, build: async (s) => {...} },
];

// ---------------------------------------------------------------- build (no need to edit below)
(async () => {
  const deck = cd.createDeck({ title: "Deck", total: SLIDES.length, tracker: TRACKER || undefined, ...LOOK });
  for (let i = 0; i < SLIDES.length; i++) {
    if (ONLY.length && !ONLY.includes(i + 1)) { deck.skip(); continue; }
    const s = deck.slide(SLIDES[i].head);
    await SLIDES[i].build(s);
  }
  await deck.save(OUT);
  console.log(`wrote ${OUT}${ONLY.length ? ` (slides ${ONLY.join(", ")} only)` : ""}`);
})().catch((e) => { console.error(e); process.exit(1); });
