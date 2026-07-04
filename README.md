# BayarKita — Aplikasi Pembayaran Tagihan & Isi Pulsa (Simulasi)

Aplikasi web frontend (client-side only) yang mensimulasikan proses pembayaran tagihan rutin (Listrik/PLN, PDAM, Internet, Seminar), cicilan biaya kuliah (SPP), serta pengisian pulsa & paket data. Dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)** tanpa backend/API nyata — seluruh data disimulasikan dan transaksi disimpan di **localStorage** browser.

## Cara Menjalankan

Tidak perlu instalasi atau build tool apa pun.

1. Unduh/salin seluruh folder proyek (harus mempertahankan struktur folder `css/` dan `js/`).
2. Buka file `index.html` langsung di browser modern (Chrome, Edge, Firefox terbaru), **atau**
3. Jalankan local server sederhana agar seluruh fitur (termasuk print) berjalan optimal:
   ```bash
   npx serve .
   # atau
   python3 -m http.server 8000
   ```
   lalu buka `http://localhost:8000`.

Aplikasi memerlukan koneksi internet aktif karena beberapa aset (font, ikon, Tailwind CSS, jsPDF, QRCode.js) dimuat melalui CDN.

## Struktur Proyek

```
bayarkita/
├── index.html        # Struktur halaman (semua section/view SPA)
├── css/
│   └── style.css      # Seluruh styling, token desain, responsive & dark mode
├── js/
│   ├── data.js         # Data simulasi (dummy): tagihan, SPP, provider, dll.
│   └── app.js           # Logika aplikasi: navigasi, validasi, state, pembayaran
└── README.md
```

## Daftar Fitur yang Diimplementasikan

### Navigasi & Layout
- Single Page Application (SPA) dengan 7 view: Beranda, Bayar Tagihan, Biaya Kuliah, Isi Pulsa, Riwayat, Profil, Bantuan/FAQ.
- Sidebar navigasi untuk desktop, bottom tab bar + drawer menu untuk mobile.
- Fully responsive (mobile, tablet, desktop) menggunakan CSS Grid & Flexbox.
- Dark/Light mode toggle (tersimpan di localStorage).

### Dashboard / Beranda
- Kartu saldo simulasi (dengan fitur Top Up simulasi) bermotif geometris terinspirasi batik kawung.
- Quick access ke seluruh kategori layanan.
- Banner promo.
- Ringkasan transaksi terbaru.

### Bayar Tagihan (Listrik/PLN, PDAM, Internet, Seminar)
- Form input ID pelanggan dengan validasi format sesuai kategori (regex, panjang karakter).
- Hasil cek tagihan: nama pelanggan, info, periode, tagihan pokok, denda, total, jatuh tempo.
- Status **Lunas / Belum Dibayar** dilacak per ID pelanggan (localStorage) — mencegah pembayaran ganda.
- 3 metode pembayaran wajib: **Virtual Account** (pilihan 4 bank + nomor VA unik + salin nomor), **QRIS** (QR code + countdown timer 5 menit), **Bayar di Teller/Kasir** (kode pembayaran + daftar lokasi).
- Metode tambahan (nilai kreativitas): **Bayar dengan Saldo BayarKita** — menampilkan saldo saat ini & sisa saldo setelah bayar, otomatis nonaktif jika saldo tidak cukup, dan saldo di dashboard berkurang otomatis setelah pembayaran berhasil.
- Loading state saat memproses pembayaran (spinner ± 0.8–1.5 detik).
- Modal konfirmasi + bukti pembayaran/struk, dapat dicetak (`window.print()`) atau diunduh sebagai PDF (jsPDF).

### Biaya Kuliah / SPP (fitur unggulan)
- Input NIM → menampilkan daftar 6–8 item cicilan semester (checkbox multi-select).
- Total otomatis terhitung dari item yang dicentang.
- Pencarian tagihan per **Kode Tagihan** individual.
- Status Lunas/Belum Lunas per item tersimpan permanen di localStorage.

### Isi Pulsa & Paket Data
- Grid pilihan 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis).
- Deteksi otomatis provider dari prefix nomor HP saat mengetik.
- Pilihan nominal pulsa cepat + input nominal custom, atau tab Paket Data.
- Alur pembayaran identik dengan Bayar Tagihan (3 metode, loading, struk).

### Riwayat Transaksi
- Tabel transaksi lengkap dari localStorage, dengan filter per kategori.
- Lihat ulang detail/struk transaksi.
- Hapus riwayat dengan modal konfirmasi.

### Fitur Pendukung
- Validasi form real-time & on-submit dengan pesan error yang jelas.
- Notifikasi toast (sukses/error/info).
- Modal/popup untuk konfirmasi, proses, dan struk.
- Semantic HTML, ARIA labels, skip link, dan visible focus state untuk aksesibilitas.

## Edge Case yang Ditangani
- NIM tidak terdaftar → pesan error inline.
- Membayar tagihan yang sudah lunas → tombol bayar dinonaktifkan otomatis.
- Nomor HP tidak valid (bukan 10–13 digit atau tidak diawali `08`) → validasi ditolak dengan pesan jelas.
- Klik "Bayar Sekarang" tanpa memilih metode pembayaran → ditolak dengan toast peringatan.
- Hapus riwayat transaksi → memerlukan konfirmasi eksplisit sebelum data dihapus permanen.

## Teknologi & Library (via CDN)
- Tailwind CSS (konfigurasi warna & font kustom)
- Font Awesome 6 (ikon)
- Google Fonts: Lexend (display), Inter (body), IBM Plex Mono (data/kode transaksi)
- jsPDF 2.5.1 (unduh struk sebagai PDF)
- qrcode.js 1.0.0 (generate QR code simulasi QRIS)

## Catatan Penting
- Aplikasi ini **tidak terhubung ke database atau API nyata**. Seluruh data (tagihan, SPP, saldo, transaksi) adalah simulasi.
- Tidak ada transaksi uang sungguhan yang terjadi di aplikasi ini.
- Contoh NIM untuk uji coba fitur SPP: `202310001`, `202210045`, `202410078`.
- Contoh ID pelanggan PLN untuk uji coba: `530012345678`, `530098765432`, dll (lihat `js/data.js` untuk daftar lengkap semua data dummy).
