// v8-spec.js - test deck for the v8 financial engine and dense panels, built as dense as a case-competition deck.
// One fictional case from start to end (a frozen-food central kitchen), so every number on every slide comes from
// the same model: cd.finModel computes the profit and loss, cash flow, net present value, rate of return, payback,
// scenarios and sensitivity; cd.sixSigma and cd.capability compute the quality numbers. Nothing financial is typed by hand.
// CASEDECK=<skill> NODE_PATH=<deps> node tests/v8-spec.js out.pptx
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const { CONTENT: C, cols, rows } = cd;
const OUT = process.argv.slice(2).find((a) => a.endsWith(".pptx")) || "v8.pptx";
const SRC = "Sumber: kasus fiktif untuk uji blok casedeck; seluruh angka keuangan dihitung dari asumsi di slide.";
const L = "id", f0 = (v, d = 0) => cd.numFmt(v, { lang: L, decimals: d }), pc = (v) => cd.fmtN(v, { lang: L, pct: true });
const foot = (r, h = 0.62) => ({ x: r.x, y: r.y + r.h - h, w: r.w, h });
const above = (r, h = 0.62, g = 0.14) => ({ x: r.x, y: r.y, w: r.w, h: r.h - h - g });

// ---------------------------------------------------------------- the case: assumptions (Rp juta unless stated)
const PRICE = 35, VOL = [48, 84, 120, 150, 172]; // price Rp ribu per pack; volume ribu pack per year -> revenue in Rp juta
const BASE = { years: ["2026", "2027", "2028", "2029", "2030"], y0: "2025", volume: VOL, price: PRICE, cogsPct: 0.48,
  opexPct: [0.40, 0.30, 0.25, 0.23, 0.22], capex0: 1800, life: 5, taxRate: 0.22, wacc: 0.14, wc: 0.08 };
const M = cd.finModel(BASE);
const CASES = [
  { name: "Dasar", prob: 0.6, change: {}, note: "Volume sesuai rencana: 172 ribu pack pada 2030, harga Rp35 ribu tetap." },
  { name: "Turun", prob: 0.3, change: { revenue: -0.2, opex: 0.1 }, note: "Volume -20% karena reseller lambat bertambah; biaya operasional +10%." },
  { name: "Buruk", prob: 0.1, change: { revenue: -0.35, cogsPct: 0.08, wacc: 0.25 }, note: "Volume -35%, bahan baku +8%, biaya modal naik ke 17,5%." },
];
const EV = CASES.reduce((p, c) => p + c.prob * cd.flex(BASE, c.change).npv, 0);
const mkt = { hh: 1.6e6, buyPct: 0.3, packs: 24, price: 35000, reach: 0.25, share: 0.06 };
const TAM = mkt.hh * mkt.buyPct * mkt.packs * mkt.price / 1e9, SAM = TAM * mkt.reach, SOM = SAM * mkt.share; // Rp miliar

const SLIDES = [
  // 1. executive summary: numbered panels + KPI strip + takeaway
  { head: { title: `Dapur pusat Rp1,8 miliar balik modal dalam ${f0(M.payback.years, 1)} tahun dengan NPV Rp${f0(M.npv)} juta`, subtitle: "Ringkasan masalah, usulan dan kelayakan finansial ekspansi Dapur Lestari 2026-2030" },
    build: async (s) => {
      const [l, r] = cols(above(C), [1, 1.05], 0.3);
      const [l1, l2] = rows(l, [1, 1], 0.16);
      let b = await cd.panel(s, l1, { style: "num", n: 1, title: "Masalah: dapur rumahan sudah penuh di 4.000 pack per bulan" });
      cd.bullets(s, b, [
        { lead: "Kapasitas mentok", text: "dua kompor rumahan dan satu freezer 600 liter membatasi produksi di 4.000 pack per bulan." },
        { lead: "Permintaan tertolak", text: "31 reseller mengantre; rata-rata 1.100 pack per bulan tidak terpenuhi." },
        { lead: "Mutu tidak stabil", text: "kemasan bocor dan berat tidak seragam: 2,85 sigma, di bawah standar ritel modern." } ]);
      b = await cd.panel(s, l2, { style: "num", n: 2, title: "Usulan: dapur pusat dengan pembeku cepat di Depok" });
      cd.bullets(s, b, [
        { lead: "Investasi Rp1.800 juta", text: "bangunan sewa 5 tahun, pembeku cepat, mesin vakum dan timbangan otomatis." },
        { lead: "Kapasitas 15.000 pack per bulan", text: "cukup untuk volume 2030 sebesar 172 ribu pack per tahun." },
        { lead: "Kanal tiga lapis", text: "reseller warung, rumah tangga lewat aplikasi, dan katering kantor." } ]);
      const [r1, r2] = rows(r, [0.62, 1], 0.16);
      await cd.kpiStrip(s, r1, [
        { icon: "TbCoins", value: `${f0(M.npv)} jt`, label: "NPV" },
        { icon: "TbPercentage", value: pc(M.irr), label: `IRR (modal ${pc(M.wacc)})` },
        { icon: "TbClockDollar", value: `${f0(M.payback.years, 1)} th`, label: "balik modal" },
      ], { style: "outline" });
      b = await cd.panel(s, r2, { style: "num", n: 3, title: "Mengapa layak sekarang" });
      cd.bullets(s, b, [
        { lead: "Pasar cukup besar", text: `pasar terlayani Rp${f0(SAM, 1)} miliar; target 2030 hanya ${pc(M.revenue[4] / 1000 / SAM)} darinya.` },
        { lead: "Unit ekonomi sehat", text: "nilai seumur hidup reseller 5,0 kali biaya akuisisinya." },
        { lead: EV > 0 ? "Tahan guncangan" : "Rawan guncangan", text: `NPV harapan Rp${f0(EV)} juta setelah skenario turun dan buruk ditimbang peluangnya.` },
        { lead: "Mutu naik", text: "timbangan otomatis dan vakum menekan cacat dari 88 ribu ke di bawah 6.210 per sejuta peluang." } ]);
      await cd.takeaway(s, foot(C), { icon: "TbBulb", label: "Rekomendasi", text: "Setujui investasi dapur pusat Rp1,8 miliar pada kuartal pertama 2026, dengan reseller sebagai kanal utama." });
    } },
  // 2. market sizing + assumptions
  { head: { title: `Pasar terlayani Rp${f0(SAM, 1)} miliar, cukup untuk target Rp${f0(M.revenue[4] / 1000, 1)} miliar pada 2030`, subtitle: "Ukuran pasar makanan beku rumahan di Depok dan Bogor, dihitung dari bawah ke atas" },
    build: async (s) => {
      const [l, r] = cols(above(C), [1.35, 1], 0.3);
      let b = await cd.panel(s, l, { title: "Ukuran pasar: total, terlayani, dapat diraih" });
      await cd.marketSize(s, b, { levels: [
        { label: "Total", value: `Rp${f0(TAM, 0)} M`, text: `${f0(mkt.hh / 1e6, 1)} juta rumah tangga x ${pc(mkt.buyPct)} pembeli x ${mkt.packs} pack x Rp35 ribu` },
        { label: "Terlayani", value: `Rp${f0(SAM, 1)} M`, text: `${pc(mkt.reach)} rumah tangga dalam radius antar 15 km dari dapur pusat` },
        { label: "Dapat diraih", value: `Rp${f0(SOM, 1)} M`, text: `pangsa ${pc(mkt.share)} pada 2030, setara 172 ribu pack per tahun` } ] });
      b = await cd.panel(s, r, { title: "Asumsi dan dasarnya" });
      await cd.assumptions(s, b, { rows: [
        { icon: "TbHome", label: "Rumah tangga Depok dan Bogor", value: "1,6 juta", basis: "Asumsi kasus; ganti dengan data statistik daerah" },
        { icon: "TbShoppingCart", label: "Membeli makanan beku", value: pc(mkt.buyPct), basis: "Survei 120 pelanggan reseller (fiktif)" },
        { icon: "TbPackage", label: "Pack per rumah tangga per tahun", value: "24", basis: "Dua pack per bulan, pola belanja mingguan" },
        { icon: "TbTag", label: "Harga rata-rata per pack", value: "Rp35 rb", basis: "Harga jual reseller saat ini" },
        { icon: "TbMapPin", label: "Jangkauan antar", value: pc(mkt.reach), basis: "Radius 15 km, ongkos kirim di bawah Rp8 ribu" },
        { icon: "TbTarget", label: "Pangsa 2030", value: pc(mkt.share), basis: "Setara 31 reseller aktif bertambah ke 140" } ] });
      await cd.takeaway(s, foot(C), { icon: "TbTarget", label: "Implikasi", text: `Target 2030 hanya butuh ${pc(mkt.share)} pasar terlayani: pertumbuhan dibatasi kapasitas, bukan permintaan.` });
    } },
  // 3. unit economics
  { head: { title: "Reseller warung memberi nilai seumur hidup 5 kali biaya akuisisinya", subtitle: "Unit ekonomi per segmen pelanggan, nilai dalam ribu rupiah per pelanggan" },
    build: async (s) => {
      const [l, r] = cols(above(C), [1.75, 1], 0.3);
      let b = await cd.panel(s, l, { title: "Unit ekonomi per segmen (Rp ribu)" });
      const segs = await cd.unitEconomics(s, b, { lang: L, hi: 0, segments: [
        { name: "Reseller warung", aov: 350, freq: 24, margin: 0.3, life: 3, cac: 1500 },
        { name: "Rumah tangga", aov: 120, freq: 10, margin: 0.38, life: 1.5, cac: 260 },
        { name: "Katering kantor", aov: 2500, freq: 12, margin: 0.25, life: 4, cac: 6000 } ] });
      const [r1, r2] = rows(r, [1.3, 1], 0.16);
      b = await cd.panel(s, r1, { title: "Bacaan per segmen" });
      cd.bullets(s, b, [
        { lead: "Reseller", text: `${f0(segs[0].ratio, 1)}x dan biaya akuisisi kembali dalam ${f0(segs[0].pb, 1)} bulan: kanal utama.` },
        { lead: "Rumah tangga", text: `${f0(segs[1].ratio, 1)}x, di bawah patokan 3x: promosi aplikasi terlalu mahal untuk pesanan kecil.` },
        { lead: "Katering kantor", text: `${f0(segs[2].ratio, 1)}x, tetapi satu kontrak butuh ${f0(segs[2].pb, 1)} bulan untuk menutup biaya penjualannya.` } ]);
      b = await cd.panel(s, r2, { title: "Langkah", style: "tint" });
      cd.bullets(s, b, [
        { lead: "Dorong reseller", text: "komisi bertingkat mulai 50 pack per bulan." },
        { lead: "Rumah tangga", text: "pindahkan ke titik ambil di warung reseller, potong ongkos akuisisi." } ]);
      await cd.takeaway(s, foot(C), { icon: "TbBuildingStore", label: "Kesimpulan", text: "Setiap Rp1 untuk merekrut reseller kembali Rp5 dalam tiga tahun: prioritaskan anggaran pemasaran ke reseller." });
    } },
  // 4. profit and loss
  { head: { title: `Margin EBITDA naik dari ${pc(M.ebitdaPct[0])} ke ${pc(M.ebitdaPct[4])} karena biaya tetap tersebar ke volume`, subtitle: "Proyeksi laba rugi 2026-2030, Rp juta" },
    build: async (s) => {
      const [t, btm] = rows(C, [1.9, 1], 0.16);
      await cd.plTable(s, await cd.panel(s, t, { title: "Laba rugi 2026-2030 (Rp juta)" }), { model: M, unit: "Rp juta", lang: L, hi: "ebitda" });
      const [a, b2, c3] = cols(btm, [1, 1, 1.1], 0.2);
      let b = await cd.panel(s, a, { title: "Penggerak margin kotor", style: "tint" });
      cd.bullets(s, b, [
        { lead: "Bahan baku 48%", text: "ayam, sayur dan kemasan dibeli kontrak tiga bulanan." },
        { lead: "Harga tetap Rp35 ribu", text: "kenaikan harga belum dimasukkan: sisi atas model." } ], { pt: 9 });
      b = await cd.panel(s, b2, { title: "Biaya operasional turun", style: "tint" });
      cd.bullets(s, b, [
        { lead: `${pc(BASE.opexPct[0])} ke ${pc(BASE.opexPct[4])}`, text: "dari pendapatan; sewa dan gaji inti tetap saat volume naik 3,6 kali." },
        { lead: "Pajak 22%", text: "hanya pada laba operasi positif, tanpa kompensasi rugi." } ], { pt: 9 });
      b = await cd.panel(s, c3, { title: "Asumsi model", style: "tint" });
      await cd.assumptions(s, b, { valueW: 1.0, rows: [
        { label: "Volume 2026 ke 2030", value: "48-172 rb" }, { label: "Penyusutan garis lurus", value: "5 tahun" }, { label: "Modal kerja dari kenaikan pendapatan", value: "8%" } ] });
    } },
  // 5. feasibility: cash flow + metric tiles with formulas
  { head: { title: `NPV Rp${f0(M.npv, 0)} juta dan IRR ${pc(M.irr)} jauh di atas biaya modal ${pc(M.wacc)}`, subtitle: "Arus kas terdiskonto kumulatif dan empat ukuran kelayakan, Rp juta" },
    build: async (s) => {
      const [t, btm] = rows(C, [1.05, 1], 0.18);
      const [a, b2] = cols(t, [1.55, 1], 0.3);
      let b = await cd.panel(s, a, { style: "num", n: 1, title: `Arus kas terdiskonto kumulatif berbalik positif pada ${M.bepD}` });
      await cd.cashflowChart(s, b, { model: M, series: "cumD", unit: "Rp juta, diskonto 14% per tahun", lang: L });
      b = await cd.panel(s, b2, { style: "num", n: 2, title: "Membaca angkanya" });
      cd.bullets(s, b, [
        { lead: "Tahun berat", text: `2026 hanya menghasilkan arus kas Rp${f0(M.fcf[0])} juta karena volume baru ${VOL[0]} ribu pack.` },
        { lead: "Titik balik", text: `kumulatif tanpa diskonto positif pada ${M.bep}, terdiskonto pada ${M.bepD}.` },
        { lead: "Bantalan", text: `NPV tetap positif selama biaya modal di bawah IRR ${pc(M.irr)}.` } ]);
      b = await cd.panel(s, btm, { style: "num", n: 3, title: "Empat ukuran kelayakan dan rumusnya" });
      await cd.feasibility(s, b, { model: M, items: ["npv", "irr", "dpayback", "pi"], lang: L, prefix: "Rp", unit: " jt", cols: 4 });
    } },
  // 6. scenarios + tornado
  { head: { title: `NPV harapan Rp${f0(EV)} juta: tetap ${EV > 0 ? "positif" : "negatif"} setelah skenario volume -20% dan -35% ditimbang`, subtitle: "Uji tiga skenario berbobot peluang dan sensitivitas tiap penggerak ±20%, Rp juta" },
    build: async (s) => {
      const [l, r] = cols(above(C), [1.45, 1], 0.3);
      let b = await cd.panel(s, l, { title: "Uji skenario" });
      const sc = await cd.scenarios(s, b, { base: BASE, cases: CASES, lang: L, prefix: "Rp", unit: " jt" });
      b = await cd.panel(s, r, { title: "Sensitivitas NPV ±20%" });
      const tor = await cd.tornado(s, b, { base: BASE, lang: L, drivers: [
        { label: "Volume penjualan", key: "volume" }, { label: "Harga per pack", key: "price" }, { label: "Biaya bahan baku", key: "cogsPct" },
        { label: "Biaya operasional", key: "opexPct" }, { label: "Investasi awal", key: "capex0" }, { label: "Biaya modal", key: "wacc" } ],
        note: "Garis tengah: NPV dasar. Batang: NPV saat penggerak diubah." });
      const top = tor[0], lo = Math.min(top.lo, top.hi), hi = Math.max(top.lo, top.hi);
      await cd.takeaway(s, foot(C), { icon: "TbShieldCheck", label: "Implikasi", text: `${top.label} menggerakkan NPV paling besar (${cd.fmtN(lo, { lang: L, prefix: "Rp", paren: false })} sampai ${cd.fmtN(hi, { lang: L, prefix: "Rp", paren: false })} juta): kunci harga ayam dan kemasan lewat kontrak enam bulanan.` });
    } },
  // 7. operations: break-even + sigma + capability (process improvement style)
  { head: { title: "Dapur pusat impas di 6.334 pack per bulan, mutu harus naik dari 2,85 sigma", subtitle: "Titik impas bulanan, tingkat cacat kemasan dan kapabilitas berat per pack" },
    build: async (s) => {
      const [a, b2, c3] = cols(above(C), [1.35, 1, 1], 0.22);
      let b = await cd.panel(s, a, { title: "Titik impas per bulan (Rp ribu)" });
      await cd.breakEven(s, b, { fixed: 95000, price: 35, varCost: 20, maxUnits: 14000, unitName: "pack", lang: L, prefix: "Rp" });
      const sg = cd.sixSigma({ units: 528, opps: 4, defects: 187, lang: L });
      await cd.formulaCard(s, b2, sg.card);
      const cp = cd.capability({ usl: 260, lsl: 240, mean: 252.4, sd: 3.9, lang: L });
      await cd.formulaCard(s, c3, Object.assign(cp.card, { title: "Kapabilitas berat 250 ± 10 g" }));
      await cd.takeaway(s, foot(C), { icon: "TbScale", label: "Kesimpulan", text: `Cpk ${f0(cp.cpk, 2)} dan ${f0(sg.sigma, 2)} sigma: timbangan otomatis dan vakum wajib ada sebelum masuk ritel modern.` });
    } },
];

(async () => {
  const deck = cd.createDeck({ title: "casedeck v8 test", total: SLIDES.length, palette: "red" });
  for (const sl of SLIDES) { const s = deck.slide({ ...sl.head, source: SRC }); await sl.build(s); }
  await deck.save(OUT);
  console.log(OUT, "NPV", M.npv.toFixed(1), "IRR", M.irr.toFixed(4), "PB", M.payback.years.toFixed(2), "DPB", M.dPayback.years.toFixed(2));
})().catch((e) => { console.error(e); process.exit(1); });
