/* ============================================================
   BayarKita — Data Simulasi (Dummy Data)
   Semua data di bawah ini adalah data statis untuk keperluan
   simulasi frontend. Tidak terhubung ke API/database nyata.
   ============================================================ */

const billData = {
  pln: {
    "530012345678": { name: "Ratna Wijayanti", info: "Gg. Kenanga No. 4, Soreang", period: "Juni 2026", amount: 245000, fine: 0, due: "2026-07-10" },
    "530098765432": { name: "Bagus Prasetyo",  info: "Jl. Cihanjuang No. 21, Cimahi", period: "Juni 2026", amount: 412500, fine: 15000, due: "2026-07-08" },
    "530011223344": { name: "Siti Nurhaliza",  info: "Jl. Terusan Jakarta No. 9, Bandung", period: "Juni 2026", amount: 189000, fine: 0, due: "2026-07-12" },
    "530055667788": { name: "Andi Kurniawan",  info: "Perum Buah Batu Blok C2, Bandung", period: "Juni 2026", amount: 530750, fine: 25000, due: "2026-07-05" },
    "530099001122": { name: "Dewi Lestari",    info: "Jl. Setiabudi No. 88, Bandung", period: "Juni 2026", amount: 278300, fine: 0, due: "2026-07-15" }
  },
  pdam: {
    "410023456": { name: "Ratna Wijayanti", info: "Zona Soreang — Meter 0412", period: "Juni 2026", amount: 87500, fine: 0, due: "2026-07-10" },
    "410078901": { name: "Fajar Ramadhan",  info: "Zona Cimahi — Meter 1187", period: "Juni 2026", amount: 112000, fine: 5000, due: "2026-07-07" },
    "410045612": { name: "Melati Anggraini", info: "Zona Bandung Kota — Meter 0765", period: "Juni 2026", amount: 95750, fine: 0, due: "2026-07-14" }
  },
  internet: {
    "IN88213045": { name: "Ratna Wijayanti", info: "Paket Home 30 Mbps", period: "Juni 2026", amount: 315000, fine: 0, due: "2026-07-09" },
    "IN77102938": { name: "Yusuf Maulana",   info: "Paket Home 50 Mbps", period: "Juni 2026", amount: 425000, fine: 20000, due: "2026-07-03" },
    "IN65590012": { name: "Nadia Salsabila", info: "Paket Home 20 Mbps", period: "Juni 2026", amount: 249000, fine: 0, due: "2026-07-18" }
  },
  seminar: {
    "SEM2026UX01": { name: "Ratna Wijayanti", info: "Seminar Nasional UI/UX Design 2026", period: "12 Juli 2026", amount: 150000, fine: 0, due: "2026-07-11" },
    "SEM2026AI09": { name: "Dimas Aditya",    info: "Workshop AI & Machine Learning", period: "20 Juli 2026", amount: 275000, fine: 0, due: "2026-07-19" },
    "SEM2026KWU3": { name: "Salsabila Putri", info: "Seminar Kewirausahaan Digital", period: "15 Juli 2026", amount: 100000, fine: 0, due: "2026-07-14" }
  },
  spp: {
    "202310001": [
      { id: 1, kode: "986248962486438", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", jenis: "UTS", semester: "20251", amount: 2500000, status: "paid" },
      { id: 2, kode: "986248962486439", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", jenis: "UAS", semester: "20251", amount: 2500000, status: "paid" },
      { id: 3, kode: "986248962486440", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-1", jenis: "UTS", semester: "20252", amount: 2500000, status: "unpaid" },
      { id: 4, kode: "986248962486441", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-2", jenis: "UAS", semester: "20252", amount: 2500000, status: "unpaid" },
      { id: 5, kode: "986248962486442", desc: "Dana Praktikum Semester Genap 2025/2026", jenis: "Praktikum", semester: "20252", amount: 750000, status: "unpaid" },
      { id: 6, kode: "986248962486443", desc: "Dana Kemahasiswaan Genap 2025/2026", jenis: "Kemahasiswaan", semester: "20252", amount: 350000, status: "unpaid" },
      { id: 7, kode: "986248962486444", desc: "Iuran Perpustakaan Genap 2025/2026", jenis: "Perpustakaan", semester: "20252", amount: 150000, status: "unpaid" },
      { id: 8, kode: "986248962486445", desc: "Asuransi Kemahasiswaan 2026", jenis: "Asuransi", semester: "20252", amount: 200000, status: "unpaid" }
    ],
    "202210045": [
      { id: 1, kode: "775319852274401", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-1", jenis: "UTS", semester: "20252", amount: 3000000, status: "unpaid" },
      { id: 2, kode: "775319852274402", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-2", jenis: "UAS", semester: "20252", amount: 3000000, status: "unpaid" },
      { id: 3, kode: "775319852274403", desc: "Dana Praktikum Genap 2025/2026", jenis: "Praktikum", semester: "20252", amount: 900000, status: "unpaid" },
      { id: 4, kode: "775319852274404", desc: "Iuran Himpunan Mahasiswa 2026", jenis: "Kemahasiswaan", semester: "20252", amount: 175000, status: "paid" },
      { id: 5, kode: "775319852274405", desc: "Dana Wisuda (cicilan) 2026", jenis: "Wisuda", semester: "20252", amount: 500000, status: "unpaid" },
      { id: 6, kode: "775319852274406", desc: "Asuransi Kemahasiswaan 2026", jenis: "Asuransi", semester: "20252", amount: 200000, status: "unpaid" }
    ],
    "202410078": [
      { id: 1, kode: "114857293650012", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-1", jenis: "UTS", semester: "20252", amount: 2200000, status: "unpaid" },
      { id: 2, kode: "114857293650013", desc: "SPP Semester Genap 2025/2026 - Cicilan ke-2", jenis: "UAS", semester: "20252", amount: 2200000, status: "unpaid" },
      { id: 3, kode: "114857293650014", desc: "Dana Praktikum Genap 2025/2026", jenis: "Praktikum", semester: "20252", amount: 650000, status: "unpaid" },
      { id: 4, kode: "114857293650015", desc: "Dana Kemahasiswaan Genap 2025/2026", jenis: "Kemahasiswaan", semester: "20252", amount: 300000, status: "unpaid" },
      { id: 5, kode: "114857293650016", desc: "Iuran Perpustakaan Genap 2025/2026", jenis: "Perpustakaan", semester: "20252", amount: 150000, status: "unpaid" },
      { id: 6, kode: "114857293650017", desc: "Asuransi Kemahasiswaan 2026", jenis: "Asuransi", semester: "20252", amount: 200000, status: "unpaid" }
    ]
  }
};

/* Mahasiswa (untuk menampilkan nama saat NIM valid) */
const studentDirectory = {
  "202310001": "Ratna Wijayanti",
  "202210045": "Bagus Prasetyo",
  "202410078": "Siti Nurhaliza"
};

/* Prefix nomor HP → provider, untuk validasi & auto-deteksi */
const providerPrefixes = {
  "0811": "Telkomsel", "0812": "Telkomsel", "0813": "Telkomsel", "0821": "Telkomsel", "0822": "Telkomsel", "0852": "Telkomsel", "0853": "Telkomsel",
  "0817": "XL Axiata", "0818": "XL Axiata", "0819": "XL Axiata", "0859": "XL Axiata", "0877": "XL Axiata", "0878": "XL Axiata",
  "0855": "Indosat Ooredoo", "0856": "Indosat Ooredoo", "0857": "Indosat Ooredoo", "0858": "Indosat Ooredoo",
  "0895": "Tri (3)", "0896": "Tri (3)", "0897": "Tri (3)", "0898": "Tri (3)", "0899": "Tri (3)",
  "0881": "Smartfren", "0882": "Smartfren", "0883": "Smartfren", "0884": "Smartfren", "0885": "Smartfren", "0886": "Smartfren", "0887": "Smartfren", "0888": "Smartfren", "0889": "Smartfren",
  "0831": "Axis", "0832": "Axis", "0833": "Axis", "0838": "Axis"
};

const providerLogos = {
  "Telkomsel": { color: "#e4002b", icon: "fa-signal" },
  "XL Axiata": { color: "#1178c4", icon: "fa-signal" },
  "Indosat Ooredoo": { color: "#ffc72c", icon: "fa-signal" },
  "Tri (3)": { color: "#8e2383", icon: "fa-signal" },
  "Smartfren": { color: "#e6007e", icon: "fa-signal" },
  "Axis": { color: "#7c1f7c", icon: "fa-signal" }
};

const pulsaNominal = [10000, 25000, 50000, 100000, 200000];

const paketData = [
  { id: "pd1", name: "Paket Harian 1GB", desc: "1GB / 1 hari", price: 5000 },
  { id: "pd2", name: "Paket Mingguan 5GB", desc: "5GB / 7 hari", price: 25000 },
  { id: "pd3", name: "Paket Bulanan 10GB", desc: "10GB / 30 hari", price: 55000 },
  { id: "pd4", name: "Paket Bulanan 25GB", desc: "25GB + Unlimited Malam / 30 hari", price: 95000 },
  { id: "pd5", name: "Paket Bulanan 40GB", desc: "40GB + Bonus Aplikasi / 30 hari", price: 135000 }
];

const bankVA = [
  { code: "014", name: "BCA" },
  { code: "009", name: "BNI" },
  { code: "008", name: "Mandiri" },
  { code: "002", name: "BRI" }
];

const tellerLocations = [
  { name: "BayarKita Point — Soreang", address: "Jl. Raya Soreang No. 12, Kab. Bandung" },
  { name: "BayarKita Point — Cimahi", address: "Jl. Gatot Subroto No. 45, Cimahi" },
  { name: "BayarKita Point — Bandung Kota", address: "Jl. Asia Afrika No. 78, Bandung" }
];

const categoryMeta = {
  pln:      { label: "Listrik PLN", icon: "fa-bolt", inputLabel: "ID Pelanggan PLN", placeholder: "Contoh: 530012345678", pattern: /^[0-9]{8,12}$/, hint: "8-12 digit angka" },
  pdam:     { label: "PDAM / Air",  icon: "fa-droplet", inputLabel: "Nomor Pelanggan PDAM", placeholder: "Contoh: 410023456", pattern: /^[0-9]{8,12}$/, hint: "8-12 digit angka" },
  internet: { label: "Internet & TV Kabel", icon: "fa-wifi", inputLabel: "Nomor Pelanggan Internet", placeholder: "Contoh: IN88213045", pattern: /^[A-Za-z0-9]{8,12}$/, hint: "8-12 karakter, boleh huruf & angka" },
  seminar:  { label: "Seminar / Event", icon: "fa-people-group", inputLabel: "Kode Registrasi Seminar", placeholder: "Contoh: SEM2026UX01", pattern: /^[A-Za-z0-9]{8,12}$/, hint: "8-12 karakter, boleh huruf & angka" }
};
