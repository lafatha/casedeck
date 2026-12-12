// v7-spec.js - test deck for the v7 blocks and the 3D asset library, built image-first like a strong case deck.
// Fictional content. Header (title, subtitle, accent rule) is casedeck's own and unchanged.
// CASEDECK=<skill> NODE_PATH=<deps> node tests/v7-spec.js out.pptx
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const { CONTENT: C, cols, rows } = cd;
const OUT = process.argv.slice(2).find((a) => a.endsWith(".pptx")) || "v7.pptx";
const SRC = "Sumber: contoh fiktif untuk uji blok casedeck. Visual dibuat untuk deck ini.";
const foot = (r, h = 0.78) => ({ x: r.x, y: r.y + r.h - h, w: r.w, h });
const above = (r, h = 0.78, g = 0.15) => ({ x: r.x, y: r.y, w: r.w, h: r.h - h - g });

const SLIDES = [
  { head: { title: "Antrean jam makan siang menjadi akar keluhan utama warung", subtitle: "Ringkasan masalah, pertanyaan kunci, jawaban dan dampaknya dalam satu halaman" },
    build: async (s) => {
      await cd.scqa(s, C, { hi: 2, rows: [
        { label: "Situasi", icon: "3d:store", textIcon: "3d:iso-warung", text: "Warung melayani sekitar 180 pesanan per hari, separuhnya datang antara pukul 11.30 dan 13.30." },
        { label: "Komplikasi", icon: "3d:warning", items: [
          { icon: "3d:clock", title: "Waktu tunggu 25 menit", text: "Standar ideal di bawah 15 menit" },
          { icon: "3d:sad-face", title: "Ulasan turun", text: "17 dari 35 responden mengeluh lama" },
          { icon: "3d:hourglass", title: "Antrean memanjang", text: "Pesanan menumpuk di jam sibuk" } ] },
        { label: "Pertanyaan", icon: "3d:question", text: "Bagaimana memangkas waktu tunggu di jam sibuk tanpa menambah biaya tetap?" },
        { label: "Jawaban", icon: "3d:lightbulb", textIcon: "3d:chef-hat", text: "Persiapan bahan sebelum jam sibuk, tata letak dapur ulang, dan satu staf tambahan paruh waktu." },
        { label: "Dampak", icon: "3d:chart-up", kpis: [{ icon: "3d:stopwatch", value: "-40%", label: "waktu tunggu" }, { icon: "3d:food-bowl", value: "+18%", label: "pesanan terlayani" }, { icon: "3d:star", value: "4,6", label: "rating target" }] } ] });
    } },
  { head: { title: "Tiga layanan inti menutup seluruh rantai pengelolaan limbah", subtitle: "Dari penjemputan di lokasi pelanggan sampai pengolahan dan pelacakan digital" },
    build: async (s) => {
      const [a, b] = rows(C, [3.1, 1], 0.2);
      await cd.imageCards(s, a, { hi: 1, items: [
        { image: "3d:iso-delivery-route", title: "Penjemputan terjadwal", value: "55 truk", text: "Menjemput limbah di rumah sakit dan pabrik" },
        { image: "3d:iso-waste-facility", title: "Pemilahan dan pengolahan", value: "39 ton/hari", text: "Dua fasilitas pengolahan aktif" },
        { image: "3d:iso-phone-app", title: "Pelacakan digital", value: "15 provinsi", text: "Pelanggan memantau limbah lewat aplikasi" },
        { image: "3d:iso-logistics-hub", title: "Jaringan mitra", value: "6 sektor", text: "Terhubung dengan pengangkut dan pengolah lain" } ] });
      await cd.kpiStrip(s, b, [
        { icon: "3d:recycle", value: "33,7%", label: "limbah nasional belum terkelola" },
        { icon: "3d:factory", value: "2", label: "fasilitas pembakaran" },
        { icon: "3d:map-pin", value: "15", label: "provinsi terlayani" },
        { icon: "3d:truck", value: "55", label: "armada truk" } ], { style: "outline" });
    } },
  { head: { title: "Ibu rumah tangga memegang keuangan keluarga, anak ingin mandiri", subtitle: "Dua persona utama dengan kebutuhan yang saling melengkapi" },
    build: async (s) => {
      const [a, b] = cols(above(C), [1, 1], 0.4);
      const R = (be, p, t, n) => [
        { label: "Perilaku", icon: "3d:smartphone", text: be }, { label: "Masalah", icon: "3d:sad-face", text: p },
        { label: "Tujuan", icon: "3d:target", text: t }, { label: "Kebutuhan", icon: "3d:key", text: n } ];
      await cd.persona(s, a, { image: "3d:person-mother-hijab", name: "Ibu Sari (45)", tagline: "Bendahara keluarga yang ingin tenang",
        rows: R("Mengatur uang keluarga dan mengirim uang saku lewat transfer", "Tidak bisa melihat pengeluaran anak", "Satu tempat untuk memantau dan mulai berinvestasi", "Pantauan otomatis tanpa repot") });
      await cd.persona(s, b, { image: "3d:person-student-boy", name: "Raka (13)", tagline: "Anak digital yang ingin uang sendiri",
        rows: R("Menerima uang saku, jajan dan isi ulang gim", "Uang saku habis sebelum akhir pekan", "Punya rekening sendiri yang bisa ia atur", "Bebas, tapi orang tua tetap bisa mengecek") });
      await cd.takeaway(s, foot(C), { icon: "3d:lightbulb", label: "Kesimpulan", text: "Satu aplikasi keluarga yang menjawab kebutuhan orang tua dan anak sekaligus memperkuat loyalitas jangka panjang." });
    } },
  { head: { title: "Persaingan ketat, tetapi pendatang baru sulit masuk", subtitle: "Lima kekuatan yang membentuk pasar tabungan digital keluarga" },
    build: async (s) => {
      await cd.hubSpoke(s, above(C), { center: { icon: "3d:chess-knight", title: "Pasar tabungan keluarga" }, items: [
        { icon: "3d:team", title: "Daya tawar pembeli: tinggi", text: "Nasabah mudah pindah karena biaya pindah hampir nol" },
        { icon: "3d:handshake", title: "Daya tawar pemasok: rendah", text: "Mitra teknologi banyak dan mudah diganti" },
        { icon: "3d:rocket", title: "Pendatang baru: rendah", text: "Izin dan modal besar menjadi penghalang" },
        { icon: "3d:arrows-cycle", title: "Produk pengganti: sedang", text: "Dompet digital mulai menawarkan kantong tabungan" },
        { icon: "3d:fire", title: "Persaingan: tinggi", text: "Lima bank besar berebut nasabah muda" } ] });
      await cd.takeaway(s, foot(C), { icon: "3d:pushpin", label: "Implikasi", text: "Kunci menang bukan harga, tetapi ikatan keluarga yang membuat nasabah enggan pindah." });
    } },
  { head: { title: "Hanya jaringan cabang yang menjadi keunggulan bersaing berkelanjutan", subtitle: "Uji nilai, kelangkaan, sulit ditiru dan kesiapan organisasi untuk tiap sumber daya" },
    build: async (s) => {
      await cd.checkMatrix(s, above(C), { labelHead: "Sumber daya", cols: ["Bernilai", "Langka", "Sulit ditiru", "Organisasi siap"], resultHead: "Konsekuensi", rows: [
        { label: "Jaringan cabang nasional", icon: "3d:iso-bank-branch", cells: [true, true, true, true], result: "Keunggulan berkelanjutan" },
        { label: "Basis nasabah besar", icon: "3d:team", cells: [true, true, true, false], result: "Keunggulan belum terpakai" },
        { label: "Aplikasi seluler", icon: "3d:smartphone", cells: [true, false, false, true], result: "Setara pesaing" },
        { label: "Program loyalitas", icon: "3d:gift", cells: [true, false, false, false], result: "Setara pesaing" } ] });
      await cd.takeaway(s, foot(C), { icon: "3d:trophy", label: "Kesimpulan", text: "Jaringan cabang dan basis nasabah adalah modal yang tidak bisa disalin pesaing digital." });
    } },
  { head: { title: "Kekuatan jaringan bertemu peluang pasar keluarga yang belum digarap", subtitle: "Kekuatan, kelemahan, peluang dan ancaman dari sisi bank" },
    build: async (s) => {
      await cd.fourBox(s, above(C), { boxes: [
        { icon: "3d:medal", title: "Kekuatan", items: ["Jaringan cabang di seluruh provinsi", "Kepercayaan nasabah lintas generasi"] },
        { icon: "3d:warning", title: "Kelemahan", items: ["Aplikasi belum punya fitur keluarga", "Promosi kalah ramai dari pesaing digital"] },
        { icon: "3d:seed-plant", title: "Peluang", items: ["Pasar keluarga belum digarap siapa pun", "Generasi muda mulai menabung lebih awal"], highlight: true },
        { icon: "3d:bomb", title: "Ancaman", items: ["Dompet digital meluncurkan kantong tabungan", "Bunga tinggi dari bank digital"] } ] });
      await cd.takeaway(s, foot(C), { icon: "3d:compass", label: "Arah", text: "Gunakan kepercayaan dan jaringan untuk merebut pasar keluarga sebelum pesaing digital masuk." });
    } },
  { head: { title: "Empat kelompok penyebab bertemu pada lamanya penyajian", subtitle: "Diagram sebab akibat dari wawancara pemilik, staf dan pengamatan dapur" },
    build: async (s) => {
      const [l, r] = cols(C, [1.75, 1], 0.35);
      await cd.fishbone(s, l, { effect: "Waktu penyajian lama", bones: [
        { label: "Orang", icon: "3d:team", causes: ["Staf kurang di jam sibuk", "Belum ada pembagian tugas"] },
        { label: "Mesin", icon: "3d:gear", causes: ["Satu kompor utama", "Penggorengan kecil"] },
        { label: "Metode", icon: "3d:clipboard-check", causes: ["Bahan disiapkan saat dipesan", "Tidak ada prosedur baku"] },
        { label: "Bahan", icon: "3d:boxes", causes: ["Stok sering habis", "Pemasok datang terlambat"] } ] });
      await cd.pareto(s, r, { title: "Sumber keterlambatan", items: [
        { label: "Goreng ayam", value: 41, icon: "3d:fire" }, { label: "Ikan bakar", value: 25, icon: "3d:food-bowl" }, { label: "Sayur", value: 12, icon: "3d:leaf" },
        { label: "Minuman", value: 6, icon: "3d:coffee" }, { label: "Lainnya", value: 4, icon: "3d:box" } ] });
    } },
  { head: { title: "Tiga hari pengamatan menunjukkan proses belum terkendali", subtitle: "Waktu tunggu per sampel terhadap batas kendali, dan tingkat cacat yang dihasilkan" },
    build: async (s) => {
      const [l, r] = cols(C, [2, 1], 0.35);
      await cd.controlChart(s, l, { title: "Waktu tunggu per pesanan (menit)", points: [14, 18, 22, 16, 27, 31, 19, 24, 15, 29, 21, 17, 26, 34, 20, 18], cl: 21.5, ucl: 30, lcl: 13 });
      await cd.formulaCard(s, r, { title: "Cacat per sejuta peluang", icon: "3d:calculator", formula: "Cacat / (unit x peluang) x 1.000.000", steps: ["17 / (35 x 1) x 1.000.000", "Setara tingkat sigma 1,6", "Target: di bawah 66.807"], result: "485.714", label: "jauh dari target" });
    } },
  { head: { title: "Perjalanan pelanggan jatuh di tahap memilih voucher", subtitle: "Emosi dan titik masalah pembeli sering di lima tahap belanja" },
    build: async (s) => {
      await cd.journey(s, C, { rowLabels: ["Aktivitas", "Titik masalah"], stages: [
        { label: "Menjelajah", icon: "3d:magnifier", feel: 1, rows: ["Mencari produk di kategori diskon", "-"] },
        { label: "Keranjang", icon: "3d:shopping-cart", feel: 2, rows: ["Menambah barang ke keranjang", "-"] },
        { label: "Bayar", icon: "3d:credit-card", feel: 0, rows: ["Masuk halaman pembayaran", "Langkah terlalu banyak"] },
        { label: "Pilih voucher", icon: "3d:voucher", feel: -2, rows: ["Membandingkan voucher satu per satu", "Syarat rumit, voucher tidak berlaku"] },
        { label: "Selesai", icon: "3d:box", feel: -1, rows: ["Membayar tanpa potongan terbaik", "Merasa rugi dan ragu kembali"] } ] });
    } },
  { head: { title: "Tiga dari lima risiko berada di zona tinggi dan butuh mitigasi awal", subtitle: "Peta kemungkinan dan dampak, dengan langkah pengurangan risiko" },
    build: async (s) => {
      await cd.riskMatrix(s, C, { risks: [
        { icon: "3d:chart-down", label: "Adopsi pengguna lambat", mitigation: "Uji coba di dua kota sebelum peluncuran nasional", likelihood: 3, impact: 3 },
        { icon: "3d:money-bag", label: "Biaya akuisisi naik", mitigation: "Program rujukan berbasis komunitas", likelihood: 2, impact: 3 },
        { icon: "3d:server", label: "Gangguan sistem", mitigation: "Cadangan server dan uji beban bulanan", likelihood: 2, impact: 2 },
        { icon: "3d:gavel", label: "Regulasi baru", mitigation: "Tim kepatuhan memantau setiap kuartal", likelihood: 1, impact: 3 },
        { icon: "3d:handshake", label: "Mitra mundur", mitigation: "Kontrak minimal dua tahun", likelihood: 3, impact: 1 } ] });
    } },
  { head: { title: "Pasar yang realistis digarap bernilai Rp15 triliun", subtitle: "Dari total pasar ke pasar yang bisa dilayani dan diraih, serta empat pilar untuk meraihnya" },
    build: async (s) => {
      const [l, r] = cols(C, [1.35, 1], 0.4);
      await cd.marketSize(s, l, { levels: [
        { icon: "3d:globe", label: "Total pasar", value: "Rp699 T", text: "Seluruh timbulan limbah yang bisa dikelola" },
        { icon: "3d:iso-hospital", label: "Bisa dilayani", value: "Rp107 T", text: "Limbah medis dan industri di wilayah operasi" },
        { icon: "3d:target", label: "Bisa diraih", value: "Rp15 T", text: "Kapasitas pengolahan tiga tahun ke depan" } ] });
      await cd.acronym(s, r, { hi: 1, letters: [
        { letter: "F", title: "Familiar", text: "Tampilan seperti media sosial", icon: "3d:smartphone" },
        { letter: "L", title: "Loyal", text: "Hadiah harian dan tantangan", icon: "3d:trophy" },
        { letter: "O", title: "Otomatis", text: "Tabungan berjalan sendiri", icon: "3d:robot" },
        { letter: "W", title: "Wawasan", text: "Saran keuangan pribadi", icon: "3d:brain" } ] });
    } },
  { head: { title: "Alur baru memangkas lima langkah menjadi tiga", subtitle: "Langkah membuka kantong tabungan hari ini dibanding rancangan baru" },
    build: async (s) => {
      await cd.currentFuture(s, above(C, 0.85, 0.2), { verdictTitle: "Hambatan",
        current: { label: "Saat ini", icon: "3d:hourglass", verdict: "Tinggi", steps: [
          { text: "Buka aplikasi", icon: "3d:smartphone" }, { text: "Halaman utama penuh", icon: "3d:app-window" }, { text: "Cari menu kantong", icon: "3d:magnifier" },
          { text: "Gulir semua kantong", icon: "3d:layers" }, { text: "Pilih kantong", icon: "3d:piggy-bank" } ] },
        future: { label: "Rancangan", icon: "3d:rocket", verdict: "Rendah", steps: [
          { text: "Buka aplikasi", icon: "3d:smartphone" }, { text: "Ketuk dua kali profil", icon: "3d:user-profile" }, { text: "Pilih kantong", icon: "3d:piggy-bank" } ] } });
      await cd.takeaway(s, foot(C, 0.85), { icon: "3d:chart-up", label: "Dampak", text: "Hambatan turun, pengguna membuka kantong lebih sering dan saldo tabungan ikut naik." });
    } },
  { head: { title: "Enam fitur menjadikan aplikasi pusat keuangan keluarga", subtitle: "Fitur utama dan manfaatnya bagi orang tua dan anak" },
    build: async (s) => {
      const [l, r] = cols(C, [1, 1.7], 0.35);
      await cd.picture(s, l, cd.asset3d("iso-phone-app", 512), { alt: "ilustrasi aplikasi" });
      await cd.iconGrid(s, r, { title: "Fitur utama", cols: 3, style: "tint", items: [
        { icon: "3d:family", title: "Dasbor keluarga", text: "Saldo semua anggota dalam satu layar" },
        { icon: "3d:wallet", title: "Uang saku otomatis", text: "Transfer terjadwal tiap pekan" },
        { icon: "3d:shield-check", title: "Kontrol orang tua", text: "Batas belanja per kategori", highlight: true },
        { icon: "3d:piggy-bank", title: "Kantong tujuan", text: "Tabungan untuk sekolah dan liburan" },
        { icon: "3d:graduation-cap", title: "Literasi keuangan", text: "Tantangan belajar untuk anak" },
        { icon: "3d:line-chart", title: "Investasi pertama", text: "Reksa dana mulai Rp10 ribu" } ] });
    } },
];

(async () => {
  const deck = cd.createDeck({ title: "v7 blocks", total: SLIDES.length, palette: "orange" });
  for (const sl of SLIDES) { const s = deck.slide({ source: SRC, ...sl.head }); await sl.build(s); }
  await deck.save(OUT);
  console.log("wrote " + OUT);
})().catch((e) => { console.error(e); process.exit(1); });
