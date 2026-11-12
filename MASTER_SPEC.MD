# MASTER_SPEC.md — Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

## 1. Konteks & Batasan Proyek
- **Nama Aplikasi:** Sistem Informasi Koperasi Maju Bersama
- **Target Platform:** Web Desktop/Laptop Responsif (Client-Side Stateful SPA)
- **Tech Stack Terkunci:** React 18+ (TypeScript 5.x Strict Mode, Vite 5.x), Tailwind CSS, Zustand + `localStorage` Persistence (`KOPERASI_MAJU_BERSAMA_STORE_V1`), Chart.js / Recharts, Lucide React Icons.
- **Arsitektur Penyimpanan:** Tanpa Database Backend Eksternal. Menggunakan Client-Side Single-Entry Ledger Store dengan fitur *Quick Role Switcher*, *UI State Simulator*, dan *One-Click Reset Demo Data*.
- **Saldo Kas Awal Tahun Buku:** `Rp 25.000.000` (`VITE_INITIAL_CASH_BALANCE`).

## 2. Aktor & Aturan Hak Akses (RBAC)
1. **Bendahara (Operational Actor):** Akses penuh (CRUD) ke seluruh 13 modul, input transaksi, koreksi transaksi (pada 5 modul transaksi: Simpanan, Tabungan, Angsuran, Pembayaran Arisan, Tabungan Emas), kelola kelompok & peserta arisan, undi arisan, cetak kwitansi, dan buka sensor NIK.
2. **Ketua (Executive Monitoring Actor):** Hanya akses baca (*Read-Only*) pada 5 modul pemantauan: Dashboard Executive (M01), Alokasi SHU (M08), Buku Kas Terpadu (M09), Pencarian & Riwayat 360° Anggota (M10 — *Restricted Executive View*), dan Laporan RAT (M12). Seluruh tombol Tambah/Edit/Koreksi disembunyikan, dan identitas nama individu anggota pada seluruh tabel/riwayat disensor menjadi kode anggota + badge `"Anggota Terproteksi (US-11)"` sesuai US-11 & BR-10.

## 3. Aturan Bisnis & Mock Formula (Single Entry)
- **Validasi Anggota (UC-06):** Semua transaksi wajib memilih anggota berstatus `Aktif`. Nomor Anggota (`KMB-YYYY-XXX`) wajib unik dan NIK wajib 16 digit angka.
- **Simpanan (US-03):** Total akumulasi simpanan di seluruh modul, grafik, Buku Kas, dan skor SHU dihitung konsisten dari 4 komponen: `simpanan_pokok + simpanan_wajib + simpanan_sukarela + bunga_simpanan_sukarela`.
- **Tabungan (US-04):** Penarikan diblokir otomatis jika `nominal > sisa_saldo`.
- **Pinjaman & Angsuran (US-05):**
  - Pengajuan ditolak otomatis jika anggota masih memiliki pinjaman berstatus `Menunggak`.
  - Potongan Administrasi otomatis = `1%` dari nominal pinjaman (otomatis dicatat sebagai Kas Masuk di Buku Kas).
  - Bunga Default = `1.0% / bulan` (Flat untuk `Reguler`: pokok + bunga dicicil bulanan) dan `1.5% / bulan` (untuk `Sebrakan`: selama masa tenor membayar bunga, pokok dilunasi di akhir tenor). Form angsuran menghitung estimasi pokok & bunga secara otomatis sesuai kontrak yang dipilih.
- **Arisan (US-06):** Mendukung penambahan kelompok & peserta arisan, pencatatan iuran khusus peserta terdaftar pada kelompok yang dipilih (otomatis mengisi `nominal_iuran` dan `peserta_arisan_id` valid), serta undian pemenang dengan informasi rincian `potongan_arisan`.
- **Tabungan Emas (US-07):** `gram_emas = nominal_rupiah / harga_emas_saat_transaksi` (presisi 4 desimal). Penarikan emas memvalidasi kecukupan saldo gram emas.
- **Koreksi Transaksi (US-10 / Opsi B):** Berlaku konsisten pada 5 entitas transaksi (`simpanan`, `tabungan`, `angsuran`, `pembayaran_arisan`, `tabungan_emas`). Mengubah nilai secara *in-place*, memvalidasi agar saldo tidak negatif, merekalkulasi seluruh *snapshot* saldo berjalan & Buku Kas secara kronologis, serta menyematkan tombol badge `"Riwayat Koreksi (Lihat Nilai Lama)"` (dan badge `"Telah Dikoreksi"` di Buku Kas/Dashboard) lengkap dengan Modal Jejak Audit nilai lama, nilai baru, waktu, dan alasan koreksi.
- **Prinsip Single Entry (FR-15):** Satu kali simpan pada modul Simpanan, Tabungan, Pinjaman, Angsuran, Arisan, atau Tabungan Emas otomatis menghasilkan mutasi Kas Masuk/Keluar di **Buku Kas**, memperbarui **Dashboard Ketua**, dan menyediakan **Kwitansi Digital**.

## 4. Kepatuhan Regulasi (UU PDP No. 27/2022)
- Seluruh data anggota menggunakan data dummy fiktif.
- Kolom `NIK` menerapkan *UI Privacy Masking* (`340401******0001`) secara default.

## 5. Design Tokens Terkunci
- Palet Utama: `#15370D` (Deep Forest), `#728E6D` (Sage Green), `#E5CD82` (Warm Gold), `#FFF2B4` (Soft Cream), `#F6F7F4` (Canvas Alabaster), `#FFFFFF` (Card Surface).
- Format Angka: Seluruh digit Rupiah wajib tegas 100% (`tabular-nums`), dilarang memudarkan digit belakang.