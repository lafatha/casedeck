// Example spec using EVERY casedeck block once, with fictional placeholder content.
// Copy this file to your working/scratch folder (never edit it inside the skill), then:
//   CASEDECK=<skill dir> NODE_PATH=<deps>/node_modules node example-spec.js /abs/out.pptx
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const OUT = process.argv[2] || "example.pptx";

(async () => {
  const deck = cd.createDeck({ title: "Contoh Casedeck", total: 4, palette: "red" });

  // ---- Slide 1: kpiStrip + statusTable + timeline + chain
  {
    const s = deck.slide({ section: "Profil", title: "Profil Usaha & Diagnosis Masalah",
      subtitle: "Usaha contoh sudah berjalan lama, tetapi belum punya perlindungan untuk pemiliknya", source: "Sumber: data fiktif untuk contoh tata letak." });
    await cd.kpiStrip(s, { x: 0.55, y: 1.58, w: 12.23, h: 0.92 }, [
      { icon: "TbUser", value: "40 tahun", label: "Usia pemilik" }, { icon: "TbBuildingStore", value: "6 tahun", label: "Lama usaha berjalan" },
      { icon: "TbCash", value: "Rp5 juta", label: "Omzet per bulan" }, { icon: "TbUsers", value: "3 orang", label: "Anggota keluarga membantu" }]);
    await cd.statusTable(s, { x: 0.55, y: 2.68, w: 4.0, h: 3.7 }, { title: "Yang sudah dan belum dimiliki", items: [
      { icon: "TbId", text: "Kartu identitas", ok: 1 }, { icon: "TbBuildingBank", text: "Rekening bank", ok: 1 }, { icon: "TbDeviceMobile", text: "Telepon pintar", ok: 1 },
      { icon: "TbLicense", text: "Izin usaha", ok: 0 }, { icon: "TbWallet", text: "Dompet digital", ok: 0 }, { icon: "TbShieldOff", text: "Asuransi usaha", ok: 0 }] });
    await cd.timeline(s, { x: 4.8, y: 2.68, w: 3.75, h: 3.7 }, { title: "Ritme kerja harian", note: "Catatan singkat tentang ritme kerja", steps: [
      { icon: "TbMoon", title: "Malam", text: "Persiapan bahan" }, { icon: "TbSun", title: "Pagi", text: "Produksi" }, { icon: "TbTruckDelivery", title: "Siang", text: "Pengiriman" }] });
    await cd.chain(s, { x: 8.8, y: 2.68, w: 3.98, h: 3.7 }, { title: "Rantai masalah", note: "Catatan: kalimat penutup singkat.",
      steps: [{ title: "Penyebab pertama", text: "Penjelasan singkat penyebab" }, { title: "Penyebab kedua", text: "Penjelasan singkat penyebab" }],
      result: { title: "Dampak akhir", text: "Penjelasan singkat dampak" } });
  }

  // ---- Slide 2: matrix + callout
  {
    const s = deck.slide({ section: "Hambatan", title: "Hambatan: Judul Berisi Kesimpulan",
      subtitle: "Subjudul menjelaskan pesan utama slide dalam satu kalimat", source: "Sumber: data fiktif." });
    const col = (n, t, hi) => ({ num: n, title: t, sub: "Subbagian " + n, highlight: hi,
      cells: [{ icon: "TbAlertTriangle", text: "Hambatan inti " + n }, "Bukti singkat dari sumber, dua sampai tiga baris agar tetap padat dan terbaca.", ["Sinyal satu", "Sinyal dua"], "Penangkal " + n] });
    await cd.matrix(s, { x: 0.55, y: 1.58, w: 12.23, h: 4.2 }, {
      bands: [{ label: "Hambatan inti", h: 0.78, type: "icontext" }, { label: "Bukti", h: 1.12, type: "text" }, { label: "Sinyal kunci", h: 0.62, type: "pills" }, { label: "Penangkal", h: 0.55, type: "arrow" }],
      cols: [col("01", "Aspek satu"), col("02", "Aspek dua", true), col("03", "Aspek tiga"), col("04", "Aspek empat")] });
    await cd.callout(s, { x: 0.55, y: 5.9, w: 12.23, h: 0.5 }, { icon: "TbKey", lead: "Kunci:", text: "satu kalimat implikasi utama dari matriks di atas." });
  }

  // ---- Slide 3: stackPanel + cardGrid + numberStrip
  {
    const s = deck.slide({ section: "Peluang", title: "Peluang: Judul Berisi Kesimpulan",
      subtitle: "Subjudul menjelaskan pesan utama slide dalam satu kalimat", source: "Sumber: data fiktif." });
    await cd.stackPanel(s, { x: 0.55, y: 1.58, w: 4.6, h: 4.9 }, { title: "Rancangan program", footnote: "Catatan penutup singkat", rows: [
      { icon: "TbPigMoney", title: "Bentuk", text: "Deskripsi singkat", note: "Syarat: catatan" }, { icon: "TbCalendarRepeat", title: "Iuran", text: "Deskripsi singkat", note: "Syarat: catatan" },
      { icon: "TbCash", title: "Saluran", text: "Deskripsi singkat", note: "Syarat: catatan" }, { icon: "TbMessages", title: "Informasi", text: "Deskripsi singkat", note: "Syarat: catatan" }] });
    const card = (n, t) => ({ num: n, title: t, footer: [{ text: "Subbagian " + n + "   " , bold: true }, { text: "Menjawab: " }, { text: "Aspek", bold: true }],
      bullets: [{ icon: "TbCheck", text: "Poin pertama yang singkat" }, { icon: "TbCheck", text: "Poin kedua yang singkat" }, { icon: "TbBulb", text: "Catatan atau dugaan", italic: true }] });
    await cd.cardGrid(s, { x: 5.35, y: 1.58, w: 7.43, h: 3.55 }, { cols: 2, cards: [card("01", "Peluang satu"), card("02", "Peluang dua"), card("03", "Peluang tiga"), card("04", "Peluang empat")] });
    await cd.numberStrip(s, { x: 5.35, y: 5.28, w: 7.43, h: 1.15 }, [
      { icon: "TbCoins", value: "Rp50 ribu", label: "label singkat" }, { icon: "TbUsersGroup", value: "4 kelompok", label: "label singkat" },
      { icon: "TbUserCheck", value: "Ketua", label: "label singkat" }, { icon: "TbCalendarTime", value: "Bulanan", label: "label singkat" }]);
  }

  // ---- Slide 4: verdictStrip + butterfly + noteTiles
  {
    const s = deck.slide({ section: "Ringkasan", title: "Ringkasan: Judul Berisi Kesimpulan",
      subtitle: "Subjudul menjelaskan pesan utama slide dalam satu kalimat", source: "Sumber: data fiktif." });
    await cd.verdictStrip(s, { x: 0.55, y: 1.58, w: 12.23, h: 0.72 }, [
      { icon: "TbShieldX", title: "Hambatan terkuat", text: "Satu frasa singkat" }, { icon: "TbUsersGroup", title: "Pengungkit", text: "Satu frasa singkat" },
      { icon: "TbReportAnalytics", title: "Syarat", text: "Satu frasa singkat" }, { icon: "TbDeviceMobileHeart", title: "Jembatan", text: "Satu frasa singkat" }]);
    const row = (i, m) => ({ icon: i, mid: m, left: "Hambatan untuk aspek ini dalam satu kalimat ringkas", right: "Peluang yang menjawab hambatan di sebelah kiri" });
    await cd.butterfly(s, { x: 0.55, y: 2.5, w: 12.23, h: 3.05 }, { left: "Hambatan", mid: "Aspek", right: "Peluang",
      rows: [row("TbCash", "Ekonomi"), row("TbShieldCheck", "Kepercayaan"), row("TbId", "Akses"), row("TbUsersGroup", "Sosial"), row("TbDeviceMobile", "Digital")] });
    await cd.noteTiles(s, { x: 0.55, y: 5.72, w: 12.23, h: 0.72 }, { title: "Catatan atas data", tiles: [
      { icon: "TbUser", title: "Ukuran sampel", text: "keterbatasan data" }, { icon: "TbHelpCircle", title: "Perlu konfirmasi", text: "hal yang belum pasti", outline: true },
      { icon: "TbHelpCircle", title: "Perlu konfirmasi", text: "hal yang belum pasti", outline: true }, { icon: "TbMoodSmile", title: "Suasana", text: "konteks pengumpulan data" }] });
  }

  await deck.save(OUT);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
