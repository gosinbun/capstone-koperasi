# Sistem Informasi Koperasi Maju Bersama

Aplikasi web manajemen keuangan dan administrasi internal untuk **Koperasi Maju Bersama (Perum CD Bethesda, Yogyakarta)** yang dibangun dengan prinsip **Single-Entry Ledger** (*sekali catat, semua buku dan laporan ikut terbarui*).

> **Catatan Data:** Seluruh angka transaksi di dalam prototipe ini bersumber dari pembukuan Tahun Buku **2024** (12 bulan penuh, Januari–Desember 2024), dengan seluruh nama warga, NIK, dan nomor telepon disamarkan secara fiktif untuk mematuhi **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**.

---

## Tim Penyusun (Kelompok 2 — Capstone Project for Information System)

| NIM | Nama Anggota |
| :--- | :--- |
| **72240691** | Sean Alexio Satriawan |
| **72240675** | Jimmy Nugraha Putra |
| **72230662** | Allotrius Ben Aster Ondy |

---

## Mengapa Sistem Ini Dibuat?

Sebelumnya, operasional Koperasi Maju Bersama masih berjalan menggunakan banyak berkas Microsoft Excel terpisah (nota bulanan, kartu anggota, buku kas, rekap pinjaman, dan rekap SHU), catatan manual, serta konfirmasi bukti transfer lewat WhatsApp. Cara kerja tersebut sering menimbulkan empat kendala:

| Kondisi Lama (*As-Is*) | Solusi di Aplikasi (*To-Be*) |
| :--- | :--- |
| Bendahara harus mengetik ulang transaksi yang sama ke beberapa tabel Excel dan kwitansi. | **Single-Entry Ledger:** Bendahara cukup mencatat **1 kali**; Buku Kas Bulanan, saldo anggota, nota pembayaran, hingga laporan RAT terbarui otomatis. |
| Perhitungan bunga pinjaman, cicilan Sebrakan, konversi emas, dan pembagian SHU rawan salah hitung. | Kalkulasi bunga, biaya admin pinjaman, batas cicilan, valuasi emas *real-time*, dan proporsi 7 pos SHU dihitung otomatis oleh sistem. |
| Persiapan laporan Rapat Anggota Tahunan (RAT) memakan waktu lama karena harus menggabungkan banyak berkas. | Rekap arus kas 12 bulan, **Neraca (Aktiva = Pasiva)**, dan **Laporan Laba/Rugi** tersusun otomatis per tahun buku. |
| Ketua koperasi sulit memantau kesehatan keuangan secara langsung tanpa menunggu laporan akhir bulan. | Ketua memiliki akses pantau langsung ke Dashboard dan laporan agregat dengan perlindungan privasi data pribadi anggota. |

---

## Peran Pengguna & Perlindungan Data (UU PDP)

Aplikasi ini membagi hak akses secara tegas untuk dua pengurus utama koperasi:

| Peran | Fungsi Utama | Hak Akses & Perlindungan Privasi |
| :--- | :--- | :--- |
| **Bendahara** (`bendahara_sri`) | Pengelola operasional & pembukuan | Akses penuh seluruh **13 modul**: kelola anggota, input & koreksi transaksi (dengan jejak audit), undi arisan, catat biaya/kas bon, serta cetak kwitansi & nota bulanan. NIK disensor bawaan (`340401******0001`) dan dapat dibuka per baris bila diperlukan. |
| **Ketua** (`ketua_bambang`) | Pengawas eksekutif (*Read-Only*) | Hanya memiliki akses baca pada **5 modul pemantauan** (Dashboard, Pencarian & Riwayat, Buku Kas Bulanan, Alokasi SHU, dan Laporan RAT). Seluruh tombol input/edit disembunyikan, dan nama individu disamarkan menjadi `Anggota Terproteksi (US-11)`. |

---

## Panduan Alur Aplikasi

Berikut gambaran alur kerja harian dan bulanan pengurus koperasi di dalam aplikasi:

### 1. Memantau Kondisi Kas & Kesehatan Koperasi (Dashboard)
Saat masuk sebagai Bendahara, layar utama menampilkan **Posisi Kas Aktif**, grafik arus kas masuk vs keluar tahun 2024, ringkasan saldo tabungan emas, sisa piutang pinjaman, serta **Indikator Kesehatan Koperasi** (likuiditas kas, tingkat kredit menunggak/NPL, dan keseimbangan Neraca).

![Dashboard Bendahara](docs/screenshots/01-dashboard-bendahara.png)

### 2. Pencatatan Transaksi Sekali Input (*Slide-Over Drawer*)
Untuk mencatat setoran simpanan (Pokok, Wajib, Sukarela, Iuran Sosial, maupun pos opsional Simpanan Berjangka & Titipan Ibu-ibu), Bendahara tidak perlu berpindah halaman. Formulir muncul dari sisi kanan layar sehingga Bendahara tetap dapat melihat daftar transaksi di sebelah kiri sambil memilih metode bayar (**Tunai** atau **Transfer Bank**).

* Apabila ada kesalahan ketik setelah transaksi tersimpan, Bendahara dapat memakai tombol **Koreksi** dengan wajib mengisi alasan perubahan. Nilai lama tetap tersimpan rapi di **Modal Jejak Audit** tanpa mengotori tabel dengan baris duplikat.
* Penarikan pada **Tabungan Bulanan** dan **Tabungan Emas** otomatis ditolak sistem apabila melebihi saldo tersedia.

![Input Simpanan Single-Entry](docs/screenshots/02-input-simpanan-drawer.png)

### 3. Siklus Pinjaman (Reguler & Sebrakan Maks. 3 Bulan) + Daftar Tagihan Bulanan
Sistem mendukung **Pinjaman Reguler** (1–36 bulan) dan **Pinjaman Sebrakan** yang dibatasi ketat maksimal **3 bulan cicilan (pokok + bunga)**. Anggota yang masih berstatus `Menunggak` otomatis ditolak jika mengajukan pinjaman baru.

Menjelang pertemuan bulanan, tab **Tagihan Bulan Ini** otomatis menjumlahkan kewajiban tiap anggota aktif (Simpanan Wajib, Iuran Sosial, Arisan, dan Angsuran) serta menyediakan tombol **Salin WA** dan **WA** untuk mengirim pengingat langsung ke WhatsApp anggota.

![Daftar Tagihan Bulanan dan Asisten WA](docs/screenshots/03-pinjaman-tagihan-wa.png)

### 4. Tabungan Emas dengan Harga Pasar *Real-Time*
Modul Tabungan Emas mengambil **harga satuan emas *real-time* (IDR/gram)** secara otomatis dari feed pasar publik (dengan cadangan *offline* bila tidak ada koneksi internet). Setiap transaksi dikonversi hingga ketelitian 4 digit desimal gram emas, lengkap dengan kartu **Estimasi Imbal Hasil Emas** yang membandingkan nilai pasar saat ini terhadap modal beli historis.

![Tabungan Emas Real-Time](docs/screenshots/04-tabungan-emas-realtime.png)

### 5. Buku Kas Bulanan, Tunai vs Bank, & Biaya Operasional
Sesuai praktik pembukuan koperasi, **Buku Kas dipisahkan per bulan** (tidak mencampur 12 bulan dalam satu tabel datar). Saldo akhir bulan sebelumnya otomatis menjadi **Saldo Awal** bulan berikutnya, lengkap dengan pemisahan posisi **Tunai** vs **Bank**. Bendahara juga dapat beralih ke tampilan **Buku Besar Tahun 2024 (per Bulan)** atau mencatat pengeluaran non-anggota (Biaya Rapat, Admin Bank, Kas Bon) lewat tombol **Catat Biaya / Kas Bon**.

![Buku Kas Bulanan](docs/screenshots/05-buku-kas-bulanan.png)

### 6. Nota Pembayaran Bulanan Gabungan & Cetak PDF
Di menu **Bukti Pembayaran**, Bendahara cukup memilih periode bulan dan nama anggota. Sistem langsung menyusun **1 lembar Nota Pembayaran Bulanan** yang merangkum Arisan, Simpanan, Iuran Sosial, dan Angsuran dikurangi pengambilan tabungan—siap dicetak ke PDF maupun dikirim ke WhatsApp dalam 1 klik.

![Nota Pembayaran Bulanan Gabungan](docs/screenshots/06-nota-bulanan-gabungan.png)

### 7. Laporan Tahunan RAT (Neraca & Laba/Rugi) dan Pembagian SHU 7 Pos
Di akhir tahun buku, menu **Laporan & Rekap RAT** menyajikan 3 tab otomatis: **Rekap Arus Kas 12 Bulan**, **Neraca (Aktiva & Pasiva)** dengan verifikasi keseimbangan otomatis, serta **Laporan Laba/Rugi**—semuanya siap diekspor ke **CSV/Excel** maupun dicetak ke **PDF**. Menu **Alokasi SHU** juga menghitung pembagian ke **7 pos resmi koperasi** (32% Pemupukan Modal, 40% SHU Anggota, 7% Administrasi, 10% Jasa Pengurus, 1% Jasa Pengawas, 5% Pengembalian Jasa Pinjaman, dan 5% Jasa Pendiri).

![Laporan RAT Neraca Seimbang](docs/screenshots/07-laporan-rat-neraca.png)

### 8. Pengawasan Eksekutif oleh Ketua (Sensor Privasi US-11)
Dengan menekan **Switch ke Ketua** di **Demo Panel** (pojok kanan bawah), aplikasi langsung memperlihatkan mode pengawasan Ketua: seluruh menu input operasional disembunyikan dari sidebar, dan nama individu pada riwayat mutasi disamarkan menjadi **`Anggota Terproteksi (US-11)`** untuk menjaga kerahasiaan data warga.

![Mode Pengawasan Ketua](docs/screenshots/08-mode-ketua-privasi.png)

---

## Keunggulan & Fitur Kekhasan Kelompok

Selain menggantikan seluruh berkas Excel dan PDF operasional koperasi secara utuh, sistem ini menonjolkan tiga fitur kekhasan yang dirancang agar tetap sederhana bagi Bendahara:

1. **Asisten WhatsApp 1-Klik (Tagihan & Nota Bulanan):** Menyelesaikan kebiasaan lama pengurus mengetik pesan tagihan dan nota satu per satu di WhatsApp. Cukup 1 klik **Salin WA** atau **Kirim via WA**, rincian nominal sudah tersusun rapi.
2. **Indikator Kesehatan Koperasi (*Early Warning Pulse*):** Memberi sinyal dini (status *Sehat*, *Waspada*, atau *Perlu Tindakan*) langsung di Dashboard berdasarkan rasio likuiditas kas, rasio pinjaman menunggak (NPL), keseimbangan Neraca, dan jumlah transaksi berjejak audit.
3. **Pelacak Imbal Hasil Aset Emas *Real-Time*:** Memanfaatkan harga emas pasar *live* (IDR/gram) untuk langsung menampilkan selisih nilai aset emas koperasi dibanding modal beli historisnya.

---

## Cara Menjalankan Aplikasi di Komputer Lokal

Aplikasi ini berjalan penuh di sisi klien (*Client-Side Stateful SPA* menggunakan `localStorage`), sehingga **tidak memerlukan server database maupun konfigurasi backend tambahan**.

### Prasyarat
* **Node.js** versi 18 atau lebih baru.

### Langkah Menjalankan
1. Masuk ke folder proyek:
   ```bash
   cd Capstone20261
   ```
2. Pasang dependensi (cukup sekali di komputer baru):
   ```bash
   npm install
   ```
3. Jalankan server pengembangan lokal:
   * **Command Prompt / Git Bash / Terminal macOS & Linux:**
     ```bash
     npm run dev
     ```
   * **Windows PowerShell** *(jika eksekusi skrip `npm.ps1` dibatasi sistem)*:
     ```powershell
     npm.cmd run dev
     ```
4. Buka alamat lokal yang muncul di terminal pada peramban (umumnya `http://localhost:5173`).

### Akun & Alat Demo (*Demo Panel*)
Saat dibuka pertama kali, aplikasi otomatis masuk sebagai **Bendahara**. Untuk berpindah peran atau mengembalikan data awal saat presentasi:
* Gunakan **Demo Panel** (ikon pengatur di pojok kanan bawah layar) untuk melakukan **Switch ke Ketua / Switch ke Bendahara**, mencoba simulasi *UI State* (`Normal`, `Loading`, `Empty`, `Error`), atau menekan **Reset Data**.
* Atau gunakan tombol keluar di pojok kiri bawah sidebar untuk mencoba layar Login dengan akun preset:
  * **Bendahara:** username `bendahara_sri` | password `koperasi123`
  * **Ketua:** username `ketua_bambang` | password `koperasi123`

### Menjalankan Unit Test & Production Build
* **Unit Test (Vitest — 11 skenario pengujian inti):**
  ```powershell
  npm.cmd test
  ```
* **Build Produksi & Preview Lokal:**
  ```powershell
  npm.cmd run build
  npm.cmd run preview
  ```

---

## Ringkasan Teknologi & Struktur Proyek

* **Frontend & Bahasa:** React 18, TypeScript 5 (Strict Mode), Vite 5
* **Antarmuka & Grafik:** Tailwind CSS, Lucide React Icons, Chart.js
* **Manajemen State & Persistensi:** Zustand + `localStorage` (`KOPERASI_MAJU_BERSAMA_STORE_V2`)
* **Pengujian Otomatis:** Vitest

```text
src/
├── components/      # Komponen UI bersama (Sidebar, Header, SlideOverDrawer, Demo Panel, Modal Audit)
├── config/          # Konstanta bisnis, token desain, & matriks navigasi berbasis peran
├── features/        # 13 modul fungsional (Dashboard, Anggota, Simpanan, Tabungan, Pinjaman, Arisan, Emas, Buku Kas, SHU, Nota/Kwitansi, Laporan RAT, Pengguna)
├── hooks/           # Custom hooks (Single-Entry Ledger, RBAC, Debounce)
├── services/        # Engine akuntansi Single-Entry, Neraca & Laba/Rugi, SHU 7 pos, Harga Emas Live, & data seed 2024
├── store/           # Zustand store & helper persistensi
├── types/           # Kontrak tipe data TypeScript Strict
└── utils/           # Formatter Rupiah/gram/tanggal, sensor NIK/nama, & pembuat pesan WhatsApp
```
