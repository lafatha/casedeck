// Snapshot deck for every v3-v6 block, the style DNA switches, tracker, notes and footnotes.
// Fictional content and synthetic images (no network). The 20-slide templates/gallery-spec.js covers the v1-v2 blocks.
// Usage: CASEDECK=<skill> NODE_PATH=<deps> node tests/blocks-spec.js <out_dir>   -> writes blocks.pptx and styles.pptx
const path = require("path"), fs = require("fs");
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const sharp = require("sharp");
const { CONTENT: C, cols, rows, rowsFixed } = cd;
const OUT = process.argv[2] || "/tmp/casedeck-tests";
const SRC = "Source: casedeck snapshot test, fictional content and synthetic images.";

async function synth() {
  const A = path.join(OUT, "assets"); fs.mkdirSync(A, { recursive: true });
  const tile = (bg, fg, t, w = 600, h = 600) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#${bg}"/><text x="50%" y="56%" font-family="Arial" font-size="${h / 4}" font-weight="bold" fill="#${fg}" text-anchor="middle">${t}</text></svg>`)).png();
  await tile("1E3A8A", "FFFFFF", "Aa").toFile(path.join(A, "mark-a.png"));
  await tile("FFFFFF", "1F7A4D", "Beta", 900, 300).toFile(path.join(A, "logo-b.png"));
  await tile("FFFFFF", "D9480F", "Gamma", 900, 300).toFile(path.join(A, "logo-c.png"));
  let grid = ""; for (let i = 0; i < 12; i++) grid += `<line x1="0" y1="${80 + i * 40}" x2="1200" y2="${80 + i * 40}" stroke="#CCCCCC"/>`;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700"><rect width="100%" height="100%" fill="#F4F4F4"/><rect width="1200" height="60" fill="#3B5BDB"/>${grid}<rect x="820" y="120" width="320" height="260" fill="#E8EDFB" stroke="#3B5BDB"/></svg>`)).png().toFile(path.join(A, "screen.png"));
  return { mark: path.join(A, "mark-a.png"), b: path.join(A, "logo-b.png"), c: path.join(A, "logo-c.png"), screen: path.join(A, "screen.png") };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const I = await synth();
  // ---------------------------------------------------------------- blocks.pptx
  {
    const deck = cd.createDeck({ title: "Blocks", total: 12, palette: "navy" });
    const sl = (t, u) => deck.slide({ title: t, subtitle: u, source: SRC });
    { const s = sl("Argument list and house", "Executive summary rows, and a strategy framework"); const [l, r] = cols(C, [1, 1.15]);
      await cd.argumentList(s, l, { title: "Executive summary", emphasis: 0, rows: [{ icon: "TbTarget", lead: "Savings leak after signing", text: "Off-contract buying", tag: "Problem" }, { icon: "TbRoute", lead: "One buying route fixes it", text: "Guided buying", tag: "Answer" }, { icon: "TbCalendar", lead: "Four phases with gates", text: "Value before scale", tag: "Plan" }] });
      await cd.house(s, r, { roof: { title: "Procurement as value partner", text: "one route" }, pillars: [{ icon: "TbCoin", title: "Commercial", bullets: ["Sourcing events", "Consolidation"] }, { icon: "TbShieldCheck", title: "Compliance", bullets: ["Guided buying", "Contract checks"] }, { icon: "TbBolt", title: "Efficiency", bullets: ["Touchless invoices"] }], base: [{ icon: "TbDatabase", text: "Clean data" }, { icon: "TbUsers", text: "Change" }] }); }
    { const s = sl("Heatmap and stacked bars", "Readiness grid and mix columns"); const [l, r] = cols(C, [1.3, 1]);
      await cd.heatmap(s, l, { title: "Readiness", head: "line", cols: ["Data", "Process", "People", "Systems"], legend: ["None", "Early", "Partial", "Ready"], rows: [{ icon: "TbBuilding", label: "Head office", cells: [3, 2, 2, 3] }, { icon: "TbBuildingFactory2", label: "Plants", cells: [1, 1, 0, 2] }, { icon: "TbWorld", label: "Regions", cells: [0, 1, 1, 0] }] });
      await cd.stackedBars(s, r, { title: "Mix", head: "tint", series: ["On contract", "Catalogue", "Off-contract"], items: [{ label: "Today", values: [40, 15, 45] }, { label: "Target", values: [55, 38, 7] }] }); }
    { const s = sl("Bubble and slope charts", "Two axes with size, and change between two points"); const [l, r] = cols(C, [1.1, 1]);
      await cd.bubbleChart(s, l, { xAxis: "Ease", yAxis: "Value", zones: ["Big bets", "Start here", "Later", "Quick wins"], items: [{ label: "Option A", x: 0.8, y: 0.8, size: 9, highlight: true }, { label: "Option B", x: 0.2, y: 0.7, size: 6 }, { label: "Option C", x: 0.6, y: 0.25, size: 3 }] });
      await cd.slope(s, r, { title: "Compliance", head: "line", left: "Today", right: "Target", items: [{ label: "Unit A", a: 60, b: 90, aText: "60%", bText: "90%", highlight: true }, { label: "Unit B", a: 30, b: 70, aText: "30%", bText: "70%" }] }); }
    { const s = sl("Stairs and icon grid", "Maturity steps and capability tiles"); const [t, b] = rows(C, [1.25, 1]);
      await cd.stairs(s, t, { steps: [{ icon: "TbFiles", title: "Paper", text: "Email" }, { icon: "TbDeviceDesktop", title: "Digital", text: "One platform" }, { icon: "TbRobot", title: "Automated", text: "Touchless" }] });
      await cd.iconGrid(s, b, { head: "none", cols: 4, style: "plain", items: [{ icon: "TbGavel", title: "Sourcing", text: "Events" }, { icon: "TbFileText", title: "Contracts", text: "Renewals" }, { icon: "TbShoppingCart", title: "Buying", text: "Catalogues", highlight: true }, { icon: "TbFileInvoice", title: "Invoices", text: "Matching" }] }); }
    { const s = sl("Photo panel and logo wall", "Real assets: picture with caption and logo tiles"); const [l, r] = cols(C, [1, 1.2]);
      await cd.photoPanel(s, l, { file: I.screen, title: "Product view", caption: "Image: synthetic", points: [{ icon: "TbEye", title: "One screen", text: "Request to payment" }] });
      await cd.logoWall(s, r, { title: "Ecosystem", cols: 3, items: [{ file: I.mark, label: "Alpha", text: "Core", highlight: true }, { file: I.b, label: "Beta", text: "Finance" }, { file: I.c, label: "Gamma", text: "Travel" }] }); }
    { const s = sl("Venn and cycle", "Overlap of three ideas, and a repeating loop"); const [l, r] = cols(C, [1, 1.2]);
      await cd.venn(s, l, { sets: [{ icon: "TbCoin", title: "Cost", text: "Lower price" }, { icon: "TbShieldCheck", title: "Control", text: "Policy" }, { icon: "TbBolt", title: "Speed", text: "Fewer steps" }], overlap: { title: "Target" } });
      await cd.cycle(s, r, { center: { title: "Value loop", text: "monthly" }, steps: [{ icon: "TbChartPie", title: "Measure", text: "Spend" }, { icon: "TbBulb", title: "Find", text: "Leaks" }, { icon: "TbTool", title: "Fix", text: "Rules" }, { icon: "TbReportMoney", title: "Bank", text: "Savings" }] }); }
    { const s = sl("Milestones and statement", "Dated points, and one claim with proofs"); const [t, b] = rows(C, [1.2, 1]);
      await cd.milestones(s, t, { items: [{ date: "Month 1", icon: "TbFlag", title: "Kick-off", text: "Scope" }, { date: "Month 3", icon: "TbFileCheck", title: "Value case", text: "Signed" }, { date: "Month 5", icon: "TbFlask", title: "Pilot", text: "One unit", highlight: true }, { date: "Month 8", icon: "TbWorld", title: "Wave 1", text: "All regions" }] });
      await cd.statement(s, b, { text: "Value is won at the request", style: "tint", layout: "left", points: [{ icon: "TbShoppingCart", title: "Guided buying", text: "One front door" }, { icon: "TbFileCertificate", title: "Contract checks", text: "Price enforced" }] }); }
    { const s = sl("Org tree and driver tree", "Governance bodies, and value built from drivers"); const [l, r] = cols(C, [1, 1.2]);
      await cd.orgTree(s, l, { root: { icon: "TbCrown", title: "Steering committee", text: "Monthly" }, children: [{ icon: "TbUsers", title: "Programme office", items: ["Plan", "Value"] }, { icon: "TbTool", title: "Platform", items: ["Setup", "Releases"], highlight: true }] });
      await cd.driverTree(s, r, { root: { label: "Savings", value: "40" }, children: [{ label: "Spend in scope", value: "800", highlight: true, children: [{ label: "Total spend", value: "1,200" }, { label: "Share", value: "67%", op: "×" }] }, { label: "Rate", value: "5%", op: "×", children: [{ label: "Negotiated", value: "8%" }, { label: "Leakage", value: "-3%", op: "+" }] }] }); }
    { const s = sl("Marimekko and dumbbell", "Size and mix, and gaps per row"); const [l, r] = cols(C, [1.2, 1]);
      await cd.marimekko(s, l, { series: ["On contract", "Off-contract"], items: [{ label: "Indirect", values: [40, 60] }, { label: "Direct", values: [140, 60] }, { label: "Services", values: [30, 50] }] });
      await cd.dumbbell(s, r, { legend: ["Today", "Target"], max: 100, rows: [{ icon: "TbBuilding", label: "Head office", a: 60, b: 90, aText: "60%", bText: "90%", gap: "+30" }, { icon: "TbWorld", label: "Regions", a: 20, b: 70, aText: "20%", bText: "70%", gap: "+50" }] }); }
    { const s = sl("Annotated picture", "Numbered marks on a screenshot");
      await cd.annotatedPicture(s, C, { file: I.screen, caption: "Image: synthetic", marks: [{ x: 0.1, y: 0.05, title: "Header", text: "Navigation" }, { x: 0.5, y: 0.5, title: "Grid", text: "Data entry" }, { x: 0.82, y: 0.35, title: "Panel", text: "Summary" }] }); }
    { const s = sl("Pros and cons, four boxes", "Two lists, and four lenses"); const [l, r] = cols(C, [1, 1]);
      await cd.prosCons(s, l, { pros: { title: "For", items: ["One cut-over", "Faster savings"] }, cons: { title: "Against", items: ["Higher risk", "No pilot"] }, verdict: { lead: "Verdict:", text: "waves, pilot first." } });
      await cd.fourBox(s, r, { boxes: [{ icon: "TbBarbell", title: "Strengths", items: ["Owner", "Budget"] }, { icon: "TbAlertTriangle", title: "Weaknesses", items: ["Data"] }, { icon: "TbRocket", title: "Opportunities", items: ["Savings"], highlight: true }, { icon: "TbShieldX", title: "Threats", items: ["Fatigue"] }] }); }
    { const s = sl("Spectrum, questions, text columns, zigzag", "Four new structures"); const [t, b] = rows(C, [1, 1.1]); const [bl, br] = cols(b, [1.4, 1]); const [tl, tr] = cols(t, [1.5, 1]);
      await cd.spectrum(s, tl, { left: "Central", right: "Local", items: [{ label: "Strategy", v: 0.1 }, { label: "Sourcing", v: 0.4, highlight: true }, { label: "Buying", v: 0.8 }] });
      await cd.questionGrid(s, tr, { cols: 1, items: [{ icon: "TbClock", q: "How long?", a: "One quarter." }, { icon: "TbUsers", q: "Who changes?", a: "Requesters." }] });
      await cd.textColumns(s, bl, { numbered: true, cols: [{ kicker: "Why", lead: "Spend outgrew control", text: "New categories had no contracts." }, { kicker: "What", lead: "One route", text: "Guided buying first." }] });
      await cd.zigzag(s, br, { steps: [{ icon: "TbSearch", title: "Find", text: "Baseline" }, { icon: "TbRocket", title: "Pilot", text: "One unit", highlight: true }, { icon: "TbWorld", title: "Scale", text: "All" }] }); }
    await deck.save(path.join(OUT, "blocks.pptx"));
  }
  // ---------------------------------------------------------------- styles.pptx: style DNA, native charts, tracker, notes, footnotes
  {
    const deck = cd.createDeck({ title: "Styles", total: 2, palette: "green", style: { icons: "solid", fill: "flat" }, tracker: ["Context", "Diagnosis", "Plan"] });
    { const s = deck.slide({ title: "Native charts stay editable", subtitle: "Column with highlight, stacked mix and a line", source: SRC, chapter: "Diagnosis", notes: "Presenter: point at the highlighted bar first.", footnotes: ["Fictional numbers"] });
      const [a, b, c] = cols(C, [1, 1, 1]);
      await cd.nativeChart(s, a, { title: "Orders", head: "line", type: "col", categories: ["Q1", "Q2", "Q3", "Q4"].map((q, i) => `Quarter ${i + 1}`), series: [{ name: "Orders", values: [820, 1040, 1310, 1720] }], highlight: 3 });
      await cd.nativeChart(s, b, { title: "Mix", head: "tint", type: "stacked100", categories: ["Today", "Target"], series: [{ name: "On contract", values: [40, 55] }, { name: "Off-contract", values: [60, 45] }], valueFormat: "0" });
      await cd.nativeChart(s, c, { title: "Trend", head: "ink", type: "line", categories: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Compliance", values: [52, 58, 63, 71] }] }); }
    { const s = deck.slide({ title: "Solid icons and flat fills change the look", subtitle: "Same blocks, different style profile", source: SRC, chapter: "Plan" });
      const [l, r] = cols(C, [1, 1.2]);
      await cd.iconList(s, l, { title: "Style profile", head: "grad", rows: [{ icon: "TbCircleFilled", title: "Icons", text: "Solid circles", value: "solid" }, { icon: "TbSquareFilled", title: "Fill", text: "Flat accent", value: "flat" }] });
      await cd.kpiStrip(s, { x: r.x, y: r.y, w: r.w, h: 1.0 }, [{ icon: "TbClock", value: "Fast", label: "approvals" }, { icon: "TbEye", value: "Live", label: "view" }], { style: "grad" });
      await cd.processH(s, { x: r.x, y: r.y + 1.3, w: r.w, h: r.h - 1.3 }, { title: "Steps", head: "line", marker: "ring", steps: [{ icon: "TbSearch", title: "Find", text: "Baseline" }, { icon: "TbPencil", title: "Design", text: "Process" }, { icon: "TbRocket", title: "Run", text: "Pilot" }] }); }
    await deck.save(path.join(OUT, "styles.pptx"));
  }
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
