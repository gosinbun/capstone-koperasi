# PRD.md — Product Requirements Document
## Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

| Metadata Dokumen | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | Sistem Informasi Koperasi Maju Bersama[cite: 3] |
| **Organisasi Mitra** | Koperasi Maju Bersama Perum CD Bethesda, Yogyakarta[cite: 2, 3] |
| **Tipe & Cakupan Proyek** | Frontend Interactive Prototype (Client-Side Stateful SPA — Tanpa Backend/DB Eksternal)[cite: 1, 3] |
| **Prinsip Arsitektur Inti** | *Single-Entry Ledger* (Satu kali input mutasi memperbarui seluruh saldo, jurnal, kwitansi, dan laporan)[cite: 2, 3] |
| **Target Pengguna** | Pengurus Internal Koperasi: **Bendahara** (Operasional) dan **Ketua** (Pemantauan Eksekutif)[cite: 2, 3] |
| **Status Spesifikasi** | **LOCKED SPEC** (Otoritatif untuk AI Agent IDE / Antigravity) |

---

## 1. Ringkasan Eksekutif & Cakupan Sistem

### 1.1 Latar Belakang Masalah (Kondisi *As-Is*)
Operasional Koperasi Maju Bersama Perum CD Bethesda sebelumnya berjalan secara terfragmentasi menggunakan beberapa lembar kerja Microsoft Excel terpisah, pencatatan buku fisik, serta komunikasi bukti transfer via grup WhatsApp[cite: 2, 3]. Kondisi ini memicu empat masalah kritis:
1. **Redundansi Pencatatan (*Multiple Entry*):** Satu transaksi harus diketik ulang oleh Bendahara ke berbagai tabel/berkas berbeda (buku anggota, buku kas, rekap pinjaman, dan pembuatan kwitansi manual)[cite: 2, 3].
2. **Kerentanan Human Error:** Perhitungan bunga pinjaman, sisa saldo pokok, konversi gram emas, serta proporsi SHU secara manual berisiko tinggi menghasilkan selisih matematis[cite: 2, 3].
3. **Kelambatan Rekapitulasi RAT:** Konsolidasi data akhir tahun untuk Rapat Anggota Tahunan (RAT) memakan waktu lama karena pengurus harus menggabungkan banyak file terpisah[cite: 2, 3].
4. **Ketiadaan Visibilitas Real-Time bagi Ketua:** Ketua koperasi hanya mengandalkan laporan statis berkala dan tidak dapat memantau posisi kas atau kesehatan finansial koperasi secara langsung[cite: 2, 3].

### 1.2 Solusi Target (Kondisi *To-Be* & Batasan Prototype)
Sistem Informasi Koperasi Maju Bersama dirancang sebagai aplikasi web terpusat yang menerapkan **Prinsip Single-Entry**[cite: 2, 3]. Setiap mutasi transaksi hanya dicatat **satu kali** oleh Bendahara dan secara reaktif memperbarui saldo berjalan anggota, Buku Kas Terpadu, Bukti Pembayaran (Kwitansi PDF), Alokasi SHU, hingga ringkasan agregat pada Dashboard Executive Ketua[cite: 2, 3].

**Batasan Cakupan Proyek (Scope Boundary):**
* Sistem dibangun sebagai **Interactive Frontend Prototype (Client-Side Stateful SPA)** menggunakan penyimpanan reaktif lokal (`Zustand` + `localStorage`) untuk mendemonstrasikan alur bisnis dan alur sistem secara utuh tanpa ketergantungan pada server database eksternal[cite: 1, 3].
* Sistem dikhususkan untuk pengurus internal (**Bendahara** dan **Ketua**)[cite: 2, 3]. Akses langsung oleh anggota biasa, notifikasi WhatsApp otomatis, dan *payment gateway* perbankan berada di luar cakupan (*Out of Scope*)[cite: 3].

### 1.3 Peran Pengguna & Matriks Hak Akses (RBAC)

Sistem memisahkan kewenangan secara tegas antara aktor operasional dan aktor pengawasan eksekutif[cite: 2, 3]:

| Kode Modul | Nama Modul / Fitur | Bendahara (Operational Actor) | Ketua (Executive Monitoring Actor) |
| :--- | :--- | :--- | :--- |
| **M00** | Autentikasi Login, Logout & Quick Switch Role (Demo) | **Full Access**[cite: 3] | **Full Access**[cite: 3] |
| **M01** | Dashboard Koperasi & Grafik Analitik | **Full View** (Operasional & Makro)[cite: 3] | **Executive View** (Agregat Makro; nama individu pada mutasi disamarkan sesuai US-11 / BR-10)[cite: 2, 3] |
| **M02** | Manajemen Master Data Anggota & Sensor NIK | **Full CRUD** + *Toggle Reveal NIK*[cite: 2, 3] | **No Access** (Menu disembunyikan)[cite: 3] |
| **M03** | Pengelolaan Simpanan (Pokok, Wajib, Sukarela, Bunga) | **Full CRUD** + Koreksi + Cetak Kwitansi[cite: 2, 3] | **No Access**[cite: 3] |
| **M04** | Pengelolaan Tabungan Harian (Setoran & Penarikan) | **Full CRUD** + Koreksi + Cetak Kwitansi[cite: 2, 3] | **No Access**[cite: 3] |
| **M05** | Pengelolaan Pinjaman (Reguler/Sebrakan) & Angsuran | **Full CRUD** + Koreksi Angsuran + Validasi Tunggakan + Kwitansi[cite: 2, 3] | **No Access**[cite: 3] |
| **M06** | Pengelolaan Arisan (Reguler & Emas) & Undian | **Full CRUD** (Kelompok, Peserta, Iuran) + Koreksi Iuran + Undi Pemenang + Kwitansi[cite: 2, 3] | **No Access**[cite: 3] |
| **M07** | Pengelolaan Tabungan Emas & Konversi Rupiah | **Full CRUD** + Koreksi + Kalkulator Gram + Kwitansi[cite: 2, 3] | **No Access**[cite: 3] |
| **M08** | Pencatatan & Alokasi Pembagian SHU | **Full CRUD** (Atur Parameter Laba & Modal)[cite: 2, 3] | **Read-Only** (Lihat Tabel Proporsi SHU dengan Nama Disensor US-11)[cite: 3] |
| **M09** | Buku Kas Terpadu (*Single-Entry Ledger*) | **Read-Only Auto Ledger** (Terbentuk otomatis)[cite: 3] | **Read-Only Auto Ledger** (Pantau Arus Kas dengan Nama Disensor US-11)[cite: 3] |
| **M10** | Pencarian & Riwayat 360° Anggota (UC-06) | **Full View** (Seluruh rincian transaksi anggota)[cite: 2, 3] | **Restricted Executive View** (Ringkasan per Kode Anggota dengan Nama Disensor US-11)[cite: 3] |
| **M11** | Pembuatan & Cetak Bukti Pembayaran (Kwitansi PDF) | **Full Access** (Pilih transaksi & Cetak PDF)[cite: 2, 3] | **No Access**[cite: 3] |
| **M12** | Laporan Keuangan & Rekapitulasi RAT | **Full Access** + Ekspor CSV/Excel & PDF[cite: 2, 3] | **Full Access** + Ekspor CSV/Excel & PDF[cite: 2, 3] |
| **M13** | Manajemen Pengguna & Hak Akses Pengurus | **Full CRUD** + Aktifkan/Nonaktifkan Akun[cite: 2, 3] | **No Access**[cite: 3] |

---

## 2. Rincian Kebutuhan Fungsional & Alur Perjalanan Pengguna (User Journey)

### 2.1 FR-01, FR-02 & Demo UX: Autentikasi & Perpindahan Peran
* **Kebutuhan Fungsional:**
  * Sistem menyediakan halaman/modal Login dengan input `Username` dan `Password`[cite: 3].
  * Sistem memverifikasi kecocokan akun pada daftar `users` yang berstatus `Aktif` dan mengarahkan pengguna ke antarmuka sesuai `role` (`Bendahara` atau `Ketua`)[cite: 2, 3].
  * Tersedia **Floating Demo Toolbar** di kanan bawah layar yang memuat tombol cepat **"Switch Role (Bendahara ↔ Ketua)"**, pemilih simulasi *UI State* (`Normal`, `Loading`, `Empty`, `Error`), serta tombol **"Reset Data"** untuk mengembalikan state `localStorage` ke data awal (*initial seed*).
* **Alur Perjalanan User:**
  1. Pengguna membuka aplikasi atau menekan tombol Logout di pojok kiri bawah sidebar[cite: 3].
  2. Pengguna memilih kartu *preset* akun (`Bendahara` atau `Ketua`) atau mengetik kredensial lalu menekan **Masuk ke Sistem**[cite: 3].
  3. Saat presentasi berlangsung, pengguna dapat menekan tombol **Switch ke Ketua / Switch ke Bendahara** pada *Floating Demo Toolbar* untuk langsung mendemonstrasikan perbedaan hak akses dan pembaruan data lintas-peran tanpa harus *re-login* manual.

### 2.2 FR-03 (US-02): Pengelolaan Master Data Anggota
* **Kebutuhan Fungsional:**
  * Bendahara dapat menambah, melihat, mencari, dan mengubah data anggota koperasi (`nomor_anggota`, `nama_anggota`, `nik`, `alamat`, `nomor_telepon`, `tanggal_bergabung`, `status`: `Aktif` / `Nonaktif` / `Keluar`)[cite: 2, 3].
  * Setiap anggota wajib memiliki `nomor_anggota` unik (BR-01)[cite: 2, 3].
  * Kolom `NIK` wajib disensor secara default (`340401******0001`) dan hanya bisa dibuka per baris melalui tombol ikon mata (*toggle reveal*) oleh Bendahara.
  * Penghapusan anggota yang sudah memiliki riwayat transaksi dilarang secara keras (*hard delete restricted*); Bendahara hanya dapat mengubah status menjadi `Nonaktif` atau `Keluar` demi menjaga integritas jejak transaksi lampau[cite: 2, 3].
* **Alur Perjalanan User:**
  1. Bendahara membuka menu **Master Anggota**, mencari anggota melalui kolom pencarian *real-time*, atau menekan **Tambah Anggota Baru**[cite: 3].
  2. Panel *Slide-Over Drawer* terbuka dari sisi kanan layar. Bendahara mengisi biodata anggota dan menekan **Simpan Data Anggota**[cite: 3].
  3. Tabel anggota langsung bertambah dan menampilkan notifikasi *toast* sukses[cite: 6].

### 2.3 FR-04 (US-03): Pengelolaan Simpanan Anggota
* **Kebutuhan Fungsional:**
  * Bendahara mencatat mutasi simpanan anggota yang mencakup 4 komponen: `simpanan_pokok`, `simpanan_wajib`, `simpanan_sukarela`, dan `bunga_simpanan_sukarela`[cite: 2, 3].
  * Sistem hanya mengizinkan pemilihan anggota yang berstatus `Aktif` (UC-06)[cite: 2, 3].
* **Alur Perjalanan User:**
  1. Bendahara membuka menu **Simpanan Anggota** lalu mengklik **Catat Setoran Simpanan**[cite: 3].
  2. Pada *Slide-Over Drawer*, Bendahara memilih anggota aktif dan mengisi nominal komponen simpanan, lalu menekan **Simpan Transaksi Single-Entry**[cite: 3].
  3. Sistem menyimpan transaksi, memperbarui kartu total akumulasi simpanan, menambahkan baris **Kas Masuk (Debit)** di Buku Kas, dan menyediakan tombol cepat **Kwitansi** pada baris tabel[cite: 2, 3].

### 2.4 FR-05 (US-04): Pengelolaan Tabungan Harian
* **Kebutuhan Fungsional:**
  * Bendahara mencatat transaksi `Setoran` (Kas Masuk) atau `Penarikan` / *Withdrawal* (Kas Keluar) tabungan harian anggota[cite: 2, 3].
  * Sistem menghitung dan menyimpan *snapshot* `sisa_saldo` setiap kali transaksi terjadi[cite: 2, 3].
  * **Aturan Bisnis Mutlak (US-04 / BR-14):** Transaksi `Penarikan` wajib ditolak/diblokir secara otomatis apabila `nominal > sisa_saldo` berjalan anggota[cite: 2, 3].
* **Alur Perjalanan User:**
  1. Bendahara melihat kartu ringkasan saldo berjalan tiap anggota di bagian atas halaman **Tabungan Harian**, lalu mengklik **Catat Setoran / Penarikan**[cite: 3].
  2. Bendahara memilih anggota, memilih jenis mutasi (`Setoran` / `Penarikan`), dan mengetik nominal[cite: 3].
  3. Jika saldo cukup, transaksi tersimpan dan memperbarui saldo anggota serta Buku Kas. Jika penarikan melebihi saldo, sistem memunculkan *toast error* merah dan membatalkan penyimpanan[cite: 2, 3].

### 2.5 FR-06 (US-05): Siklus Pinjaman & Amortisasi Angsuran
* **Kebutuhan Fungsional:**
  * Bendahara dapat mencatat pencairan pinjaman dengan dua kategori `jenis_pinjaman`: **`Reguler`** dan **`Sebrakan`**[cite: 2, 3].
  * **Aturan Bisnis Mutlak (US-05):** Sistem menolak pengajuan pinjaman baru apabila anggota yang dipilih masih memiliki kontrak pinjaman aktif yang berstatus **`Menunggak`**[cite: 2].
  * **Standar Rumus Simulasi (*Mock Rules* Terkunci):**
    * `potongan_administrasi` dihitung otomatis sebesar **`1%`** dari `nominal_pinjaman` saat Bendahara mengetik nominal pokok (dan langsung dicatat sebagai Kas Masuk di Buku Kas).
    * `bunga_pinjaman` default adalah **`1.0%` per bulan** (untuk Reguler) dan **`1.5%` per bulan** (untuk Sebrakan).
  * Saat Bendahara mencatat pembayaran **Angsuran** (`nominal_pokok`, `nominal_bunga`, `denda`), sistem otomatis mengurangi `sisa_saldo_pokok` pada kontrak pinjaman induk[cite: 2, 3]. Jika `sisa_saldo_pokok` mencapai `0`, status pinjaman otomatis berubah menjadi **`Lunas`**[cite: 2].

### 2.6 FR-07 (US-06): Pengelolaan Arisan (Reguler & Emas)
* **Kebutuhan Fungsional:**
  * Mengelola kelompok arisan dengan atribut `jenis_arisan` (`Reguler` atau `Emas`), `tanggal_pengundian`, `nominal_iuran`, dan `potongan_arisan`[cite: 2, 3].
  * Tampilan dan struktur data Arisan Emas disamakan dengan Arisan Reguler, dibedakan secara visual melalui *badge* kategori dan aksen warna kartu emas (`#FFF2B4` / `#E5CD82`).
  * Menyediakan fitur pencatatan pembayaran iuran peserta dan tombol interaktif **"Undi Pemenang Berikutnya"** yang memilih secara acak peserta berstatus `Aktif` (belum pernah menang), mengubah statusnya menjadi `Pemenang`, dan menetapkan nomor `urutan_pemenang` secara otomatis[cite: 2, 3].

### 2.7 FR-08 (US-07): Pengelolaan Tabungan Emas & Konversi Rupiah
* **Kebutuhan Fungsional:**
  * Mencatat transaksi `Setoran` (beli/tabung emas) dan `Penarikan` (cairkan/buyback emas) dengan skala presisi **4 digit desimal gram emas** (`decimal(10,4)`)[cite: 2, 3].
  * **Kalkulator Konversi Real-Time:** Saat Bendahara menginput `nilai_konversi_rupiah` dan `harga_emas_saat_transaksi`, sistem otomatis menghitung `gram_emas = nilai_konversi_rupiah / harga_emas_saat_transaksi`[cite: 2, 3].
  * Penarikan emas memvalidasi kecukupan `total_saldo_emas` anggota[cite: 2, 3].

### 2.8 FR-12 (US-08): Pencatatan & Alokasi Pembagian SHU
* **Kebutuhan Fungsional:**
  * Menampilkan `laba_tahun_lalu`, `laba_rugi_berjalan`, persentase `pemupukan_modal`, dan menghitung otomatis alokasi SHU per anggota aktif[cite: 2, 3].
  * **Rumus Simulasi Proporsional:** Setelah dikurangi persentase Pemupukan Modal Koperasi (default `25%`), sisa kolam SHU (`75%`) dibagikan secara proporsional kepada setiap anggota aktif berdasarkan bobot akumulasi Simpanan Anggota dan kontribusi Jasa Bunga Pinjaman yang telah disetorkan anggota tersebut[cite: 2, 3].

### 2.9 FR-15: Buku Kas Terpadu (*Single-Entry Ledger*)
* **Kebutuhan Fungsional:**
  * Merupakan halaman khusus yang mengkonsolidasikan seluruh mutasi keuangan koperasi secara otomatis tanpa form input manual tersendiri (mencegah *double entry* sesuai BR-15)[cite: 2, 3].
  * Menampilkan Saldo Awal Tahun Buku, daftar kronologis **Kas Masuk (Debit)**, **Kas Keluar (Kredit)**, dan **Saldo Kas Berjalan** untuk setiap transaksi dari modul Simpanan, Tabungan, Pencairan Pinjaman, Potongan Admin, Angsuran, Iuran Arisan, dan Tabungan Emas[cite: 2, 3].

### 2.10 FR-16 (US-10): Mekanisme Koreksi Transaksi (Opsi B — *In-Place Audit Badge*)
* **Kebutuhan Fungsional:**
  * Hanya **Bendahara** yang berwenang melakukan koreksi transaksi[cite: 2, 3].
  * Saat Bendahara mengklik tombol **Koreksi** pada baris transaksi, *Slide-Over Drawer* terbuka dengan nilai saat ini dan mewajibkan pengisian kolom **Alasan Koreksi**.
  * Setelah disimpan, nilai transaksi diperbarui secara *in-place* (menjaga tabel tetap bersih dan memperbarui seluruh saldo berjalan/Buku Kas secara konsisten), namun baris tersebut otomatis ditandai dengan badge emas **"Riwayat Koreksi (Lihat Nilai Lama)"**.
  * Mengklik badge tersebut akan membuka **Modal Jejak Audit Koreksi** yang menyandingkan `Nilai Sebelum Koreksi`, `Nilai Sesudah Koreksi`, `Alasan Koreksi Bendahara`, dan `Timestamp Koreksi`.

### 2.11 FR-10, FR-11, FR-13, FR-14: Dashboard, Riwayat 360°, Kwitansi PDF & Laporan RAT
* **Pencarian & Riwayat 360° (FR-11 / UC-06):** Memilih satu anggota menampilkan profil lengkap beserta seluruh kartu riwayat Simpanan, Tabungan, Pinjaman, dan Tabungan Emas anggota tersebut dalam satu layar[cite: 2, 3].
* **Bukti Pembayaran / Kwitansi Digital (FR-13 / US-09):** Memilih transaksi apa pun langsung memformat Kwitansi Resmi Koperasi Maju Bersama yang siap dicetak atau disimpan sebagai PDF melalui dialog cetak browser (`window.print()`) tanpa menduplikasi transaksi[cite: 2, 3].
* **Laporan & Rekap RAT (FR-14 / US-12):** Menyajikan ringkasan eksekutif posisi keuangan tahunan koperasi dengan tombol unduh **CSV/Excel** instan dan cetak **PDF**[cite: 2, 3].

---

## 3. Kebutuhan Non-Fungsional (Diskalakan Secara Proporsional)

Mengingat skala proyek adalah **Prototipe Frontend Lokal/Statis untuk Pengurus Internal Koperasi Perumahan (~50–200 anggota, 2 pengguna aktif: Bendahara & Ketua)**[cite: 1, 3, 7]:

1. **NFR-01 Performa Respons Antarmuka:**
   * Karena seluruh komputasi menggunakan *In-Memory Reactive Store* (`localStorage`), waktu respons untuk autentikasi Login (< 0,2 detik; target SRS < 3 detik), pencarian riwayat anggota (< 0,1 detik; target SRS < 2 detik), dan pembuatan/ekspor laporan RAT (< 0,5 detik; target SRS < 10 detik) berjalan secara instan di *browser* lokal[cite: 2, 3].
2. **NFR-02 Keamanan & Otorisasi Level Antarmuka:**
   * Pembatasan tampilan komponen berbasis peran (*Role-Based UI Rendering*) antara `Bendahara` dan `Ketua`[cite: 2, 3].
   * Penyembunyian identitas anggota individu pada jurnal mutasi Dashboard saat diakses oleh peran `Ketua` (implementasi US-11 & BR-10)[cite: 2, 3].
3. **NFR-03 & NFR-06 Reliabilitas & Integritas Data Single-Entry:**
   * Validasi *client-side* wajib mencegah input nominal kosong/negatif, menolak penarikan di atas saldo tersedia, dan menolak pinjaman baru bagi anggota penunggak sebelum state diperbarui[cite: 2, 3].
4. **NFR-05 Usability (Keterbacaan & Ergonomi Pengurus):**
   * Seluruh nominal Rupiah wajib ditampilkan utuh 100% menggunakan angka monospasi sejajar (`tabular-nums`) tanpa ada digit belakang yang dipudarkan.
   * Navigasi *Collapsible Sidebar* wajib menampilkan teks label yang jelas saat mode terbuka agar pengurus tidak salah memilih modul transaksi[cite: 3].

---

## 4. Kepatuhan Hukum & Regulasi (Kontekstual)

Berdasarkan tinjauan hukum kontekstual yang telah dikunci pada `MASTER_SPEC.md`[cite: 1, 7]:

### 4.1 Regulasi yang Berlaku: UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)
Aplikasi ini memproses atribut **NIK (Nomor Induk Kependudukan)** dan **Data Keuangan Pribadi Anggota** yang diklasifikasikan sebagai data pribadi spesifik/sensitif menurut UU PDP[cite: 2]. Kepatuhan yang diterapkan di level desain prototipe:
1. **Larangan Data Warga Asli pada Seed/Kode:** Seluruh data awal (`INITIAL_SEED_DATA`) wajib menggunakan nama, NIK, alamat blok, dan nomor telepon fiktif.
2. **UI Privacy Masking (Default Censorship):** Nomor NIK anggota wajib ditampilkan dalam format tersensor (`340401******0001`) pada tabel Master Anggota, dan hanya dibuka sementara per baris jika Bendahara menekan ikon *Eye Reveal*.
3. **Pembatasan Akses Eksekutif (Prinsip Minimalisasi Data):** Sesuai US-11 dan BR-10, peran `Ketua` hanya diperbolehkan memantau angka agregat makro pada Dashboard tanpa mengekspos rincian transaksi keuangan pribadi per individu anggota[cite: 2, 3].

### 4.2 Regulasi yang TIDAK Berlaku (Dikecualikan Secara Eksplisit)
* **Pendaftaran PSE Kominfo (PP PSTE No. 71/2019), Kepatuhan PCI-DSS / Payment Gateway BI-OJK, dan Standar Audit Bank ISO 27001:** Tidak berlaku karena sistem ini merupakan prototipe antarmuka lokal/akademik untuk manajemen internal koperasi warga dan tidak terhubung ke jaringan pembayaran perbankan publik[cite: 1, 3].

---

## 5. Edge Cases, Kondisi Gagal, & Alur Fallback

| No | Skenario Edge Case / Kondisi Gagal | Penanganan Sistem & Alur Fallback di Frontend |
| :--- | :--- | :--- |
| **1** | **Penarikan Tabungan atau Emas Melebihi Saldo Berjalan (US-04 / US-07)** | Sistem membatalkan aksi simpan pada *Drawer*, mempertahankan nilai saldo lama, dan memunculkan *Toast Error* berwarna merah (`#BE123C`) yang menyebutkan nominal saldo maksimum yang bisa ditarik[cite: 2, 3]. |
| **2** | **Anggota Berstatus `Menunggak` Mengajukan Pinjaman Baru (US-05)** | Saat Bendahara menekan tombol *Validasi & Cairkan Pinjaman*, sistem mengecek riwayat kontrak pinjaman anggota tersebut. Jika ditemukan status `Menunggak`, sistem memblokir pencairan dan menampilkan peringatan keras[cite: 2]. |
| **3** | **Anggota Berstatus `Nonaktif` atau `Keluar` Dipilih untuk Transaksi (UC-06)** | Dropdown pemilihan anggota pada seluruh *Slide-Over Drawer* transaksi secara otomatis memfilter dan hanya menampilkan anggota dengan `status === 'Aktif'`[cite: 2, 3]. |
| **4** | **Semua Peserta dalam Kelompok Arisan Sudah Pernah Menang (US-06)** | Ketika tombol *"Undi Pemenang Berikutnya"* diklik padahal seluruh peserta di kelompok tersebut sudah berstatus `Pemenang`, sistem menahan proses undian dan menampilkan *Toast Warning* bahwa seluruh putaran arisan telah selesai[cite: 2, 3]. |
| **5** | **Korupsi Data atau Ketidaksengajaan Mengacaukan Data Saat Demo Presentasi** | Penguji atau presenter cukup menekan tombol **"Reset Data"** pada *Floating Demo Toolbar* untuk membersihkan `localStorage` dan memulihkan seluruh 13 modul ke `INITIAL_SEED_DATA` yang bersih dalam < 1 detik. |
| **6** | **Ketua Mencoba Mengakses Halaman Operasional Bendahara** | Jika pengguna dalam mode `Ketua` mencoba membuka menu operasional (seperti Master Anggota atau Form Transaksi), sistem secara otomatis menyembunyikan menu tersebut di Sidebar, menyembunyikan tombol aksi tambah/koreksi, dan mengalihkan tampilan kembali ke `Dashboard Executive`[cite: 2, 3]. |