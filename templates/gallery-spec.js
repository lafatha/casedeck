// casedeck GALLERY: 20 slides, 20 different layouts, fictional placeholder content (no real data, no real organisations).
// It is a parts bin, not a template. Take a block from one slide, a grid from another, a heading style from a third.
// Never rebuild a gallery slide as-is for a real deck. See references/layouts.md for the index and the remix rules.
// Copy this file OUT of the skill folder before running:
//   CASEDECK=<skill dir> NODE_PATH=<deps>/node_modules node gallery-spec.js /abs/out.pptx
const cd = require(process.env.CASEDECK + "/scripts/casedeck.js");
const { CONTENT: C, cols, rows, rowsFixed } = cd;
const OUT = process.argv[2] || "gallery.pptx";
const SRC = "Sumber: data fiktif untuk galeri tata letak casedeck.";

(async () => {
  const deck = cd.createDeck({ title: "Galeri Casedeck", total: 20, palette: "red" });
  const slide = (n, title, subtitle) => deck.slide({ section: "G" + String(n).padStart(2, "0"), title, subtitle, source: SRC });

  // G01 | one dominant number + ranking | grid: cols [1, 2] + callout row
  {
    const s = slide(1, "Tiga dari empat pelanggan datang karena rekomendasi teman", "Promosi berbayar hampir tidak berperan dalam keputusan pertama untuk mencoba");
    const [main, foot] = rowsFixed(C, [null, 0.5]);
    const [l, r] = cols(main, [1, 1.9]);
    await cd.heroStat(s, l, { value: "74%", label: "Pelanggan dari rekomendasi", text: "Dari 120 responden survei kedai",
      points: [{ icon: "TbUsers", text: "Kebanyakan datang berdua atau bertiga" }, { icon: "TbRepeat", text: "Enam dari sepuluh kembali dalam sebulan" }, { icon: "TbMapPin", text: "Rata-rata tinggal kurang dari 2 kilometer" }] });
    await cd.barRank(s, r, { title: "Alasan pertama kali datang", head: "line", unit: "%", items: [
      { label: "Diajak atau disarankan teman", value: 74, highlight: true }, { label: "Lewat depan kedai", value: 41 }, { label: "Ulasan di peta daring", value: 28 },
      { label: "Media sosial kedai", value: 17 }, { label: "Iklan berbayar", value: 6 }], note: "Responden boleh memilih lebih dari satu alasan." });
    await cd.callout(s, foot, { icon: "TbBulb", lead: "Implikasi:", text: "program ajak teman lebih masuk akal daripada menambah anggaran iklan.", outline: true });
  }

  // G02 | phases + what happens in each | grid: chevron band on top, 3 cards below
  {
    const s = slide(2, "Pembukaan cabang kedua butuh tiga tahap selama enam bulan", "Setiap tahap punya satu syarat lulus sebelum tahap berikutnya dimulai");
    const [top, bot, foot] = rowsFixed(C, [1.45, null, 0.5], 0.22);
    await cd.processH(s, top, { marker: "chevron", steps: [
      { icon: "TbSearch", title: "Bulan 1-2: Uji lokasi", text: "Hitung lalu lintas pejalan kaki di tiga calon tempat" },
      { icon: "TbHammer", title: "Bulan 3-4: Renovasi", text: "Dapur, kasir dan tempat duduk untuk 30 orang" },
      { icon: "TbRocket", title: "Bulan 5-6: Buka", text: "Buka lunak dua minggu lalu peluncuran resmi" }] });
    await cd.cardGrid(s, bot, { cols: 3, mark: "ring", cards: [
      { icon: "TbCheck", title: "Syarat lulus tahap 1", bullets: [{ icon: "TbWalk", text: "Minimal 400 pejalan kaki per jam" }, { icon: "TbReceipt", text: "Sewa di bawah 15% omzet target" }, { icon: "TbParking", text: "Ada parkir motor" }], footer: "Penanggung jawab: pemilik" },
      { icon: "TbChecklist", title: "Syarat lulus tahap 2", bullets: [{ icon: "TbFlame", text: "Dapur lolos uji keamanan" }, { icon: "TbUsers", text: "Lima staf terlatih di cabang pertama" }, { icon: "TbCash", text: "Biaya tidak lewat dari anggaran" }], footer: "Penanggung jawab: kepala dapur" },
      { icon: "TbFlag", title: "Syarat lulus tahap 3", bullets: [{ icon: "TbChartLine", text: "Omzet minggu ke-4 capai titik impas" }, { icon: "TbStar", text: "Nilai ulasan minimal 4,5" }, { icon: "TbClock", text: "Waktu tunggu di bawah 7 menit" }], footer: "Penanggung jawab: kepala cabang" }] });
    await cd.callout(s, foot, { icon: "TbFlag", lead: "Aturan main:", text: "tahap berikutnya tidak dimulai sebelum semua syarat tahap ini terpenuhi.", outline: true });
  }

  // G03 | positioning of options on two criteria | grid: cols [1.3, 1]
  {
    const s = slide(3, "Kemitraan dengan kantor sekitar paling menguntungkan dan paling mudah", "Empat ide pertumbuhan dipetakan menurut dampak dan kemudahan menjalankannya");
    const [l, r] = cols(C, [1.35, 1]);
    await cd.quadrant(s, l, { xAxis: "Kemudahan menjalankan", yAxis: "Dampak ke omzet", quads: [
      { icon: "TbTruckDelivery", title: "Layanan antar sendiri", text: "Dampak besar, tetapi butuh kurir dan armada baru." },
      { icon: "TbBuilding", title: "Kemitraan kantor", text: "Dampak besar dan cukup dengan satu tenaga penjualan.", highlight: true },
      { icon: "TbBuildingStore", title: "Gerai di pusat belanja", text: "Sewa mahal, dampak belum pasti." },
      { icon: "TbGift", title: "Kartu stempel", text: "Mudah dibuat, dampak kecil tetapi menjaga pelanggan lama." }] });
    await cd.stackPanel(s, r, { title: "Yang dibutuhkan kemitraan kantor", head: "line", footnote: "Mulai dari lima kantor terdekat", rows: [
      { icon: "TbUserPlus", title: "Satu tenaga penjualan", text: "Paruh waktu, fokus gedung perkantoran", note: "Dibayar dengan komisi" },
      { icon: "TbFileText", title: "Paket langganan", text: "Kopi pagi untuk 10-30 orang", note: "Tagihan bulanan" },
      { icon: "TbClock", title: "Jadwal antar tetap", text: "Pukul 08.00 dan 13.00" },
      { icon: "TbMessage", title: "Saluran pesan", text: "Satu grup pesan per kantor" }] });
  }

  // G04 | bridge from one total to another | grid: full-width chart + number strip
  {
    const s = slide(4, "Laba bersih naik Rp18 juta meski biaya bahan baku ikut naik", "Kenaikan harga jual dan volume menutup lonjakan harga susu dan biji kopi");
    const [top, bot] = rowsFixed(C, [null, 1.1], 0.2);
    await cd.waterfall(s, top, { title: "Jembatan laba bersih per bulan, juta rupiah", head: "tint", items: [
      { label: "Laba tahun lalu", value: 42, type: "total" }, { label: "Volume penjualan", value: 21 }, { label: "Harga jual", value: 12 },
      { label: "Bahan baku", value: -11 }, { label: "Gaji", value: -6 }, { label: "Listrik dan sewa", value: 2 }, { label: "Laba tahun ini", type: "total" }] });
    await cd.numberStrip(s, bot, [
      { icon: "TbCoffee", value: "+18%", label: "cangkir terjual per hari" }, { icon: "TbTag", value: "+Rp2.000", label: "harga rata-rata per cangkir" },
      { icon: "TbMilk", value: "+24%", label: "harga susu segar" }, { icon: "TbPercentage", value: "31%", label: "margin laba bersih" }]);
  }

  // G05 | options compared on many attributes | grid: full-width table + note tiles
  {
    const s = slide(5, "Mesin semi-otomatis paling seimbang antara harga dan kecepatan", "Tiga mesin espreso dibandingkan pada lima hal yang paling penting untuk kedai kecil");
    const [top, bot] = rowsFixed(C, [null, 0.72], 0.25);
    await cd.table(s, top, { cols: ["Aspek", "Manual", "Semi-otomatis", "Otomatis penuh"], colW: [1.2, 1.5, 1.5, 1.5], hiCol: 2, headStyle: "ink", rows: [
      { icon: "TbCash", cells: ["Harga beli", "Rp9 juta", "Rp24 juta", "Rp68 juta"] },
      { icon: "TbClock", cells: ["Cangkir per jam", "40", "90", "140"] },
      { icon: "TbSchool", cells: ["Waktu melatih barista", "3 bulan", "3 minggu", "3 hari"] },
      { icon: "TbTool", cells: ["Perawatan", "Murah, sering", "Sedang", "Mahal, butuh teknisi pabrik"] },
      { icon: "TbCoffee", cells: ["Konsistensi rasa", "Tergantung barista", "Stabil", "Sangat stabil"] }] });
    await cd.noteTiles(s, bot, { title: "Sebelum membeli", tiles: [
      { icon: "TbBolt", title: "Daya listrik", text: "perlu naik ke 4.400 watt" }, { icon: "TbHelpCircle", title: "Garansi", text: "belum dikonfirmasi penjual", outline: true },
      { icon: "TbRuler", title: "Ukuran meja", text: "muat lebar 80 cm" }] });
  }

  // G06 | breaking one problem into causes | grid: full-width logic tree + callout
  {
    const s = slide(6, "Omzet turun karena pelanggan siang hilang, bukan karena harga", "Pohon masalah memisahkan jumlah pelanggan dari nilai belanja per pelanggan");
    const [top, foot] = rowsFixed(C, [null, 0.5]);
    await cd.logicTree(s, top, { root: { icon: "TbTrendingDown", title: "Omzet turun 22%", text: "Maret dibanding Januari" }, branches: [
      { icon: "TbUsers", title: "Pelanggan berkurang", leaves: [{ title: "Siang turun 40%", text: "Kantor sebelah pindah gedung" }, { title: "Pagi stabil", text: "Pelanggan tetap masih datang" }] },
      { icon: "TbReceipt", title: "Belanja per orang", leaves: [{ title: "Nilai struk tetap", text: "Rata-rata Rp38 ribu" }, { title: "Menu makanan stabil", text: "Porsi dan harga tidak berubah" }] }] });
    await cd.callout(s, foot, { icon: "TbTarget", lead: "Fokus:", text: "cari pengganti pelanggan siang, bukan memotong harga." });
  }

  // G07 | now vs target | grid: two emphasised panels + KPI strip at the bottom (outline style)
  {
    const s = slide(7, "Pemesanan lewat kode di meja memangkas antrean kasir", "Alur lama bergantung pada satu kasir; alur baru membagi beban ke ponsel pelanggan");
    const [main, bot] = rowsFixed(C, [null, 0.92], 0.25);
    await cd.sideBySide(s, main, { left: { title: "Sekarang: antre di kasir", items: [
      { icon: "TbUsersGroup", title: "Antrean panjang", text: "Hingga 12 orang saat jam makan siang" }, { icon: "TbClock", title: "Tunggu 9 menit", text: "Dari datang sampai pesanan dicatat" }, { icon: "TbX", title: "Pesanan salah", text: "Sekitar 1 dari 20 pesanan" }] },
      right: { title: "Target: pesan dari meja", items: [
      { icon: "TbQrcode", title: "Pindai kode di meja", text: "Menu, pesan dan bayar dari ponsel" }, { icon: "TbBolt", title: "Tunggu di bawah 4 menit", text: "Pesanan langsung masuk ke dapur" }, { icon: "TbCheck", title: "Pesanan tercatat rapi", text: "Tidak ada salah dengar" }] } });
    await cd.kpiStrip(s, bot, [{ icon: "TbClock", value: "-5 menit", label: "waktu tunggu" }, { icon: "TbUser", value: "1 kasir", label: "dipindah ke dapur" }, { icon: "TbReceipt", value: "+12%", label: "nilai struk karena tambahan menu" }], { style: "outline" });
  }

  // G08 | trend + voices | grid: cols [1.2, 1]
  {
    const s = slide(8, "Penjualan daring tumbuh, tetapi pelanggan mengeluhkan suhu minuman", "Empat kuartal berturut-turut naik, dan keluhan terbanyak soal minuman yang tiba tidak dingin");
    const [l, r] = cols(C, [1.2, 1]);
    await cd.columnChart(s, l, { title: "Pesanan daring per kuartal", head: "line", items: [
      { label: "Kuartal 1", value: 820 }, { label: "Kuartal 2", value: 1040 }, { label: "Kuartal 3", value: 1310 }, { label: "Kuartal 4", value: 1720, highlight: true }],
      note: "Angka dalam jumlah pesanan." });
    await cd.quoteWall(s, r, { title: "Kata pelanggan", head: "line", cols: 1, quotes: [
      { text: "Rasanya enak, tapi es sudah mencair semua waktu sampai.", who: "Pelanggan kantor" },
      { text: "Saya pesan lagi kalau kemasannya bisa tahan dingin.", who: "Mahasiswa" },
      { text: "Kurirnya cepat, sayang tutup gelasnya bocor.", who: "Ibu rumah tangga" }] });
  }

  // G09 | plan over time | grid: full-width gantt + outlined callout
  {
    const s = slide(9, "Program pelatihan barista selesai dalam dua kuartal", "Pelatihan dasar berjalan paralel dengan sertifikasi agar kedai tidak kekurangan staf");
    const [top, foot] = rowsFixed(C, [null, 0.5]);
    await cd.gantt(s, top, { periods: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"], rows: [
      { icon: "TbUserSearch", label: "Rekrut peserta", from: 0, to: 0, text: "8 orang" },
      { icon: "TbBook", label: "Kelas dasar", from: 1, to: 2, text: "Teori dan praktik" },
      { icon: "TbCoffee", label: "Magang di kedai", from: 2, to: 4, text: "Sif pagi", highlight: true },
      { icon: "TbCertificate", label: "Uji sertifikasi", from: 4, to: 4, text: "Uji rasa" },
      { icon: "TbBuildingStore", label: "Penempatan cabang", from: 5, to: 5, text: "Cabang 2" }] });
    await cd.callout(s, foot, { icon: "TbAlertTriangle", lead: "Risiko:", text: "magang bertumpuk dengan musim ramai bulan April.", outline: true });
  }

  // G10 | one subject and the parties around it | grid: hub-and-spoke full width + note band
  {
    const s = slide(10, "Pemilik kedai bergantung pada lima pihak untuk berjalan sehari-hari", "Setiap pihak memegang satu hal yang tidak bisa diganti dengan cepat");
    const [top, foot] = rowsFixed(C, [null, 0.45]);
    await cd.hubSpoke(s, top, { center: { icon: "TbBuildingStore", title: "Kedai" }, items: [
      { icon: "TbPlant", title: "Petani kopi", text: "Satu pemasok biji, kontrak tahunan" }, { icon: "TbMilk", title: "Peternak susu", text: "Antar tiap pagi, tanpa cadangan" },
      { icon: "TbHome", title: "Pemilik gedung", text: "Sewa naik tiap dua tahun" }, { icon: "TbMotorbike", title: "Kurir antar", text: "Tiga mitra lepas" },
      { icon: "TbUsers", title: "Barista", text: "Empat orang, dua senior" }, { icon: "TbBuildingBank", title: "Bank", text: "Pinjaman modal sampai 2027" }] });
    cd.noteBox(s, foot.x, foot.y, foot.w, foot.h, "Ketergantungan terbesar ada pada pemasok susu karena tidak ada cadangan.");
  }

  // G11 | options scored on criteria + verdict | grid: cols [1.9, 1]
  {
    const s = slide(11, "Kota B paling siap untuk cabang ketiga", "Lima calon kota dinilai pada lima syarat yang disepakati pemilik");
    const [l, r] = cols(C, [1.9, 1]);
    await cd.scoreGrid(s, l, { criteria: ["Jumlah pekerja kantor", "Sewa tempat", "Pesaing", "Akses jalan", "Pemasok dekat"], rows: [
      { icon: "TbMapPin", label: "Kota A", scores: [2, 0, 1, 2, 1] }, { icon: "TbMapPin", label: "Kota B", scores: [2, 1, 2, 2, 2], highlight: true },
      { icon: "TbMapPin", label: "Kota C", scores: [1, 2, 1, 1, 0] }, { icon: "TbMapPin", label: "Kota D", scores: [0, 2, 2, 1, 1] }, { icon: "TbMapPin", label: "Kota E", scores: [1, 1, 0, 2, 1] }] });
    await cd.heroStat(s, r, { style: "tint", value: "9 / 10", label: "Nilai Kota B", text: "Satu-satunya kota tanpa nilai lemah",
      points: [{ icon: "TbBuildingSkyscraper", text: "Dua kawasan perkantoran baru" }, { icon: "TbTruck", text: "Pemasok susu 15 menit" }] });
  }

  // G12 | levels / hierarchy | grid: cols [1.25, 1]
  {
    const s = slide(12, "Pelanggan setia hanya 8%, tetapi menyumbang sepertiga omzet", "Piramida pelanggan menurut seberapa sering datang dalam sebulan");
    const [l, r] = cols(C, [1.25, 1]);
    await cd.pyramid(s, l, { title: "Piramida pelanggan", head: "line", levels: [
      { value: "8%", title: "Setia", text: "Datang lebih dari 8 kali, sepertiga omzet", icon: "TbHeart", highlight: true },
      { value: "19%", title: "Rutin", text: "3-8 kali per bulan", icon: "TbRepeat" },
      { value: "33%", title: "Sesekali", text: "1-2 kali per bulan", icon: "TbCalendar" },
      { value: "40%", title: "Sekali coba", text: "Belum kembali dalam 60 hari", icon: "TbDoorExit" }] });
    await cd.iconList(s, r, { title: "Cara menaikkan satu tingkat", head: "tint", rows: [
      { icon: "TbGift", title: "Sekali coba -> sesekali", text: "Kupon kunjungan kedua", value: "Rp5 ribu" },
      { icon: "TbRubberStamp", title: "Sesekali -> rutin", text: "Kartu stempel 6 kali", value: "1 gratis" },
      { icon: "TbCrown", title: "Rutin -> setia", text: "Langganan kopi bulanan", value: "Rp450 ribu" }] });
  }

  // G13 | drop-off between stages + before/after | grid: cols [1, 1.3]
  {
    const s = slide(13, "Separuh calon pembeli daring berhenti di halaman pembayaran", "Corong pesanan sebulan terakhir dan dampak setelah pilihan bayar ditambah");
    const [l, r] = cols(C, [1, 1.35]);
    await cd.pyramid(s, l, { funnel: true, title: "Corong pesanan daring", head: "grad", levels: [
      { value: "5.200", title: "Buka menu", text: "Semua kunjungan" }, { value: "2.900", title: "Isi keranjang", text: "56% lanjut" },
      { value: "2.100", title: "Halaman bayar", text: "72% lanjut" }, { value: "1.050", title: "Bayar", text: "Hanya 50% selesai", highlight: true }] });
    await cd.barCompare(s, r, { title: "Setelah dompet digital ditambahkan", head: "grad", legend: ["Bulan lalu", "Bulan ini"], rows: [
      { icon: "TbCreditCard", label: "Selesai bayar", a: 50, b: 71, aText: "50%", bText: "71%", change: "+21 poin" },
      { icon: "TbShoppingCart", label: "Keranjang ditinggal", a: 28, b: 17, aText: "28%", bText: "17%", change: "-11 poin" },
      { icon: "TbReceipt", label: "Pesanan per hari", a: 35, b: 49, aText: "35", bText: "49", change: "+40%" }], note: "Satu bulan pengamatan; musim bisa ikut berpengaruh." });
  }

  // G14 | profile + diagnosis, remixed | grid: grad KPI strip, then cols [1.6, 1]
  {
    const s = slide(14, "Dapur menjadi titik macet saat jam makan siang", "Dua akar masalah di dapur menjelaskan hampir semua pesanan yang terlambat");
    const [kpi, main] = rowsFixed(C, [0.85, null], 0.25);
    await cd.kpiStrip(s, kpi, [{ icon: "TbToolsKitchen2", value: "2 kompor", label: "untuk 60 porsi per jam" }, { icon: "TbClock", value: "18 menit", label: "rata-rata saat ramai" }, { icon: "TbAlertCircle", value: "1 dari 6", label: "pesanan terlambat" }], { style: "grad" });
    const [l, r] = cols(main, [1.6, 1]);
    await cd.flowRows(s, l, { title: "Mengapa pesanan terlambat", head: "ink", rows: [
      { icon: "TbFlame", label: "Peralatan", causes: [{ icon: "TbCooker", title: "Kompor kurang", text: "Dua tungku untuk semua menu" }, { icon: "TbFridge", title: "Kulkas jauh", text: "Lima langkah tiap ambil bahan" }], outcome: { icon: "TbHourglass", title: "Masak lambat", text: "Antre di kompor" } },
      { icon: "TbUsers", label: "Pembagian kerja", causes: [{ icon: "TbUser", title: "Satu juru masak", text: "Merangkap cuci piring" }, { icon: "TbList", title: "Tanpa urutan", text: "Pesanan dikerjakan acak" }], outcome: { icon: "TbClockExclamation", title: "Pesanan tertukar", text: "Yang awal jadi akhir" } }] });
    await cd.statusTable(s, r, { title: "Kondisi dapur", head: "line", yes: "Ada", no: "Belum", items: [
      { icon: "TbTemperature", text: "Pengatur suhu kulkas", ok: 1 }, { icon: "TbDroplet", text: "Wastafel terpisah", ok: 1 }, { icon: "TbFlame", text: "Kompor ketiga", ok: 0 },
      { icon: "TbListNumbers", text: "Layar urutan pesanan", ok: 0 }, { icon: "TbUserPlus", text: "Asisten saat ramai", ok: 0 }] });
  }

  // G15 | item columns compared on bands (3 columns, no highlight) | grid: matrix + asset-free callout
  {
    const s = slide(15, "Tiga pemasok susu setara di harga, berbeda di keandalan", "Perbandingan pemasok menurut harga, jadwal antar dan risiko");
    const [top, foot] = rowsFixed(C, [null, 0.5], 0.2);
    const col = (n, t, sub, a, b, p, v) => ({ num: n, title: t, sub, cells: [a, b, p, v] });
    await cd.matrix(s, top, { bands: [{ label: "Harga", h: 0.7, type: "icontext" }, { label: "Jadwal antar", h: 1.0, type: "text" }, { label: "Risiko", h: 0.62, type: "pills" }, { label: "Sikap", h: 0.55, type: "arrow" }], cols: [
      col("01", "Peternak lokal", "8 km", { icon: "TbCash", text: "Rp19 ribu per liter" }, "Setiap pagi pukul 06.00; libur saat hari raya.", ["Tanpa cadangan", "Kualitas naik turun"], "Pertahankan, cari cadangan"),
      col("02", "Koperasi susu", "25 km", { icon: "TbCash", text: "Rp20 ribu per liter" }, "Tiga kali seminggu; bisa tambah antar darurat.", ["Minimal 50 liter", "Bayar di muka"], "Jadikan pemasok cadangan"),
      col("03", "Distributor kota", "40 km", { icon: "TbCash", text: "Rp18 ribu per liter" }, "Dua kali seminggu dengan truk pendingin.", ["Susu tidak segar", "Kontrak setahun"], "Tolak untuk saat ini")] });
    await cd.callout(s, foot, { icon: "TbScale", lead: "Keputusan:", text: "dua pemasok sekaligus lebih aman daripada mencari harga termurah." });
  }

  // G16 | voices + process | grid: quotes on top (3 across), numbered process below
  {
    const s = slide(16, "Barista baru belajar dari menonton, bukan dari panduan", "Wawancara dengan enam barista menunjukkan panduan tertulis jarang dibuka");
    const [top, bot] = rows(C, [1.1, 1], 0.25);
    await cd.quoteWall(s, top, { title: "Kata barista", head: "tint", cols: 3, quotes: [
      { text: "Saya lihat senior dulu tiga hari, baru berani pegang mesin.", who: "Barista 2 bulan" },
      { text: "Panduannya ada, tapi tebal dan jarang dibuka.", who: "Barista 6 bulan" },
      { text: "Paling cepat belajar kalau langsung dikoreksi waktu ramai.", who: "Barista senior" }] });
    await cd.processH(s, bot, { title: "Usulan alur belajar", head: "line", marker: "num", steps: [
      { title: "Amati", text: "Dua sif mendampingi senior" }, { title: "Coba", text: "Buat 20 cangkir saat sepi" }, { title: "Dikoreksi", text: "Senior menilai rasa dan waktu" }, { title: "Lepas", text: "Pegang mesin sendiri saat ramai" }] });
  }

  // G17 | before vs after on several metrics | grid: full-width bar comparison + note tiles
  {
    const s = slide(17, "Jadwal sif baru menurunkan lembur tanpa menambah orang", "Perbandingan delapan minggu sebelum dan sesudah jadwal berganti");
    const [top, bot] = rowsFixed(C, [null, 0.72], 0.22);
    await cd.barCompare(s, top, { legend: ["8 minggu sebelum", "8 minggu sesudah"], rows: [
      { icon: "TbClockHour4", label: "Jam lembur per minggu", a: 46, b: 18, aText: "46 jam", bText: "18 jam", change: "-61%" },
      { icon: "TbUsers", label: "Barista saat jam ramai", a: 2, b: 3, aText: "2", bText: "3", change: "+1 orang" },
      { icon: "TbMoodSad", label: "Hari izin sakit", a: 9, b: 4, aText: "9 hari", bText: "4 hari", change: "-5 hari" },
      { icon: "TbCash", label: "Biaya gaji, juta rupiah", a: 31, b: 29, aText: "31", bText: "29", change: "-6%" }] });
    await cd.noteTiles(s, bot, { title: "Catatan", tiles: [{ icon: "TbCalendar", title: "Masa pengamatan", text: "hanya dua bulan" }, { icon: "TbHelpCircle", title: "Musim", text: "bulan sepi ikut berpengaruh?", outline: true }, { icon: "TbUserCheck", title: "Persetujuan", text: "semua barista setuju jadwal" }] });
  }

  // G18 | where the money comes from + how it trends | grid: cols [1, 1.15]
  {
    const s = slide(18, "Minuman susu menyumbang separuh laba kotor", "Rincian laba kotor per kategori menu dan perkembangannya per bulan");
    const [l, r] = cols(C, [1, 1.15]);
    await cd.iconList(s, l, { title: "Laba kotor per kategori, per bulan", head: "grad", total: { label: "Total", value: "Rp96 juta" }, rows: [
      { icon: "TbMilk", title: "Minuman susu", text: "Kopi susu, teh susu", note: "Margin tertinggi", value: "Rp48 juta" },
      { icon: "TbCoffee", title: "Kopi hitam", text: "Espreso, seduh manual", value: "Rp21 juta" },
      { icon: "TbBread", title: "Roti dan kue", text: "Dari pemasok luar", value: "Rp17 juta" },
      { icon: "TbBottle", title: "Minuman kemasan", text: "Air, soda", note: "Hampir tanpa margin", value: "Rp10 juta" }] });
    await cd.columnChart(s, r, { title: "Laba kotor minuman susu, juta rupiah", head: "line", items: [
      { label: "Jul", value: 36 }, { label: "Agu", value: 38 }, { label: "Sep", value: 41 }, { label: "Okt", value: 43 }, { label: "Nov", value: 45 }, { label: "Des", value: 48, highlight: true }] });
  }

  // G19 | three narrow panels with mixed heads | grid: cols [1, 1, 1.1], no gradient anywhere
  {
    const s = slide(19, "Stok biji kopi habis karena pesanan dibuat dari ingatan", "Tidak ada catatan stok, sehingga pesanan ulang selalu terlambat dua hari");
    const [a, b, c] = cols(C, [1, 1, 1.1]);
    await cd.timeline(s, a, { title: "Siklus pesan ulang hari ini", head: "line", note: "Rata-rata habis 2 hari sebelum stok baru datang", steps: [
      { icon: "TbEye", title: "Lihat sekilas", text: "Pemilik mengecek toples" }, { icon: "TbPhone", title: "Telepon pemasok", text: "Saat stok tinggal sedikit" }, { icon: "TbTruck", title: "Barang datang", text: "Tiga hari kemudian" }] });
    await cd.chain(s, b, { title: "Akibatnya", head: "tint", steps: [{ title: "Tidak ada catatan", text: "Pemakaian harian tidak diketahui" }, { title: "Pesan terlambat", text: "Menunggu sampai hampir habis" }], result: { title: "Menu kopi kosong", text: "Rata-rata 4 hari per bulan" } });
    await cd.statusTable(s, c, { title: "Yang perlu ada", head: "ink", yes: "Ada", no: "Belum", items: [
      { icon: "TbScale", text: "Timbangan stok", ok: 1 }, { icon: "TbNotebook", text: "Buku stok harian", ok: 0 }, { icon: "TbBellRinging", text: "Batas minimum stok", ok: 0 },
      { icon: "TbCalendarRepeat", text: "Jadwal pesan tetap", ok: 0 }, { icon: "TbUserCheck", text: "Penanggung jawab", ok: 1 }] });
  }

  // G20 | summary, verdict at the BOTTOM | grid: butterfly table, then verdict strip
  {
    const s = slide(20, "Lima perubahan kecil menutup hampir semua masalah utama", "Setiap masalah dari bab ini dipasangkan dengan satu langkah yang bisa dimulai bulan ini");
    const [top, bot] = rowsFixed(C, [null, 0.75], 0.22);
    const row = (i, m, l, r) => ({ icon: i, mid: m, left: l, right: r });
    await cd.butterfly(s, top, { left: "Masalah", mid: "Bidang", right: "Langkah", rows: [
      row("TbUsers", "Pelanggan", "Pelanggan siang hilang", "Kemitraan dengan kantor sekitar"), row("TbToolsKitchen2", "Dapur", "Pesanan terlambat saat ramai", "Kompor ketiga dan layar urutan"),
      row("TbPackage", "Stok", "Biji kopi sering habis", "Buku stok dan batas minimum"), row("TbMilk", "Pemasok", "Susu tanpa cadangan", "Koperasi sebagai pemasok kedua"),
      row("TbWorld", "Daring", "Minuman tiba tidak dingin", "Kemasan tahan dingin")] });
    await cd.verdictStrip(s, bot, [{ icon: "TbCash", title: "Biaya awal", text: "sekitar Rp35 juta" }, { icon: "TbCalendar", title: "Waktu", text: "selesai dalam 3 bulan" }, { icon: "TbTrendingUp", title: "Dampak", text: "omzet kembali ke level Januari" }]);
  }

  await deck.save(OUT);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
