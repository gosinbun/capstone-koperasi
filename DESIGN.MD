# DESIGN.md — Design System & UI/UX Specification
## Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

| Metadata Dokumen | Keterangan |
| :--- | :--- |
| **Paradigma Visual** | *Quixotic-Inspired Bento Grid* + *Clean Cooperative Financial UI* |
| **Palet Inti Terkunci** | `#15370D` (Deep Forest), `#728E6D` (Sage Green), `#E5CD82` (Warm Gold), `#FFF2B4` (Soft Cream) |
| **Pola Navigasi & Input** | *Collapsible Left Sidebar* (13 Modul) + *Right Slide-Over Drawer* (`480px`) |
| **Standar Aksesibilitas** | WCAG 2.1 AA Compliant (Kontras Teks Minimum 4.5:1, Angka Rupiah Tegas 100%) |
| **Status Spesifikasi** | **LOCKED SPEC** (Otoritatif untuk AI Agent IDE / Antigravity) |

---

## 1. Identitas Visual & Arsitektur Warna (Design Tokens)

Sistem desain ini menggabungkan estetika kartu melayang bersudut membulat (*rounded bento cards*) dengan hierarki warna hijau hutan tua dan emas hangat yang merepresentasikan kepercayaan, pertumbuhan kas koperasi, serta produk tabungan/arisan logam mulia.

### 1.1 Tabel Token Warna Utama & Permukaan (Surface Hierarchy)

| Token Variable (CSS / Tailwind) | Kode HEX | Nilai RGB | Peran & Aturan Penggunaan | Rasio Kontras & Pasangan Teks Wajib |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` (`bg-canvas`) | `#F6F7F4` | `rgb(246, 247, 244)` | Latar belakang utama aplikasi (*Warm Alabaster*). Mencegah kelelahan mata (*visual fatigue*) dan menonjolkan kartu putih. | Teks utama `#111C0E` (15.8:1 — AAA) |
| `--bg-surface` (`bg-surface`) | `#FFFFFF` | `rgb(255, 255, 255)` | Permukaan kartu utama (*Bento Cards*), kontainer tabel, *Sidebar*, dan *Slide-Over Drawer*. | Teks utama `#111C0E` (17.1:1 — AAA) |
| `--bg-subtle` (`bg-subtle`) | `#F1F4EF` | `rgb(241, 244, 239)` | Latar dalam (*inner container*), latar input form, baris *hover* tabel, dan *pill* non-aktif. | Teks `#15370D` (11.2:1 — AAA) |
| `--color-forest` (`bg-forest`) | `#15370D` | `rgb(21, 55, 13)` | **Primary Brand Accent.** Digunakan pada *Kartu Sorotan Posisi Kas Utama*, menu aktif *Sidebar*, tombol utama (CTA), dan teks nominal kunci. | Teks wajib `#E5CD82` (8.1:1) atau `#FFF2B4` (11.4:1) atau `#FFFFFF` (12.6:1) |
| `--color-forest-hover` | `#1F4E14` | `rgb(31, 78, 20)` | *Hover/Active state* untuk tombol utama dan *pill* navigasi berlatar `--color-forest`. | Teks `#E5CD82` / `#FFFFFF` |
| `--color-sage` (`bg-sage`) | `#728E6D` | `rgb(114, 142, 109)` | **Secondary Brand Accent.** Digunakan untuk batang grafik sekunder (*Kas Keluar*), *border* aksen, *scrollbar*, dan ikon pendukung. | **Dilarang** untuk teks kecil di atas putih. Gunakan `--color-sage-dark` untuk teks. |
| `--color-sage-dark` (`text-sage-dark`) | `#4A6146` | `rgb(74, 97, 70)` | Turunan gelap dari `#728E6D` khusus untuk *header* kolom tabel, label form, dan sub-teks agar lolos WCAG AA. | Di atas `#FFFFFF` (6.4:1 — Lolos AA) |
| `--color-gold` (`bg-gold`) | `#E5CD82` | `rgb(229, 205, 130)` | **Gold Accent.** Digunakan untuk teks di atas tombol `#15370D`, tombol aksi sekunder (Bayar Angsuran), *border* kartu emas, dan *Badge Riwayat Koreksi*. | Teks di atas `#E5CD82` **WAJIB** `#15370D` (8.1:1). **Dilarang** teks putih! |
| `--color-cream` (`bg-cream`) | `#FFF2B4` | `rgb(255, 242, 180)` | **Soft Cream Highlight.** Digunakan sebagai latar *tint* kartu *Tabungan Emas*, *Arisan Emas*, *banner* informasi, dan *badge* sorotan. | Teks di atas `#FFF2B4` **WAJIB** `#15370D` (11.4:1). |
| `--text-ink` (`text-ink`) | `#111C0E` | `rgb(17, 28, 14)` | Warna teks primer untuk seluruh isi tabel, judul halaman, dan nama anggota. | Di atas `#FFFFFF` (17.1:1) |
| `--text-muted` (`text-muted`) | `#52664E` | `rgb(82, 102, 78)` | Warna teks sekunder untuk keterangan pendukung dan *timestamp*. | Di atas `#FFFFFF` (5.8:1 — Lolos AA) |
| `--border-default` | `#E2E8DF` | `rgb(226, 232, 223)` | Garis pemisah (*divider*) baris tabel dan *border* tipis kartu (`1px solid`). | — |

### 1.2 Token Warna Semantik (Status Finansial & Validasi)

Karena sistem koperasi wajib membedakan mutasi positif, peringatan koreksi, dan tunggakan kredit secara instan:

* **Success / Kas Masuk / Status Aktif & Lunas:**
  * Background Pill: `#DCFCE7` (`bg-emerald-100`)
  * Text & Icon: `#15803D` (`text-emerald-800`)
* **Warning / Pinjaman Berjalan / Audit Koreksi (US-10):**
  * Background Pill: `#FEF3C7` (`bg-amber-100`) atau `--color-gold` (`#E5CD82`)
  * Text & Icon: `#B45309` (`text-amber-800`) atau `--color-forest` (`#15370D`)
* **Danger / Kas Keluar / Status Menunggak / Denda / Blokir Saldo:**
  * Background Pill: `#FFE4E6` (`bg-rose-100`)
  * Text & Nominal Minus: `#BE123C` (`text-rose-700`)

---

## 2. Tipografi & Aturan Ketat Format Angka Finansial

### 2.1 Keluarga Font (Font Stack)
1. **Font Antarmuka Utama (`--font-sans`):** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif`
   * Digunakan untuk judul halaman, navigasi sidebar, label form, nama anggota, dan tombol.
2. **Font Akuntansi & Identitas (`--font-mono`):** `'JetBrains Mono', monospace`
   * Wajib digunakan untuk seluruh **Nominal Rupiah (`Rp`)**, **Takaran Gram Emas (`gr`)**, **Nomor Induk Kependudukan (`NIK`)**, **Nomor Anggota (`KMB-2024-001`)**, **ID Referensi Transaksi (`TRX-SMP-001`)**, dan **Tanggal Transaksi**.

### 2.2 Skala Tipografi (Type Scale)
* **Page Header Title (`h2`):** `24px` (`1.5rem`), `font-weight: 800` (ExtraBold), `line-height: 1.25`, `letter-spacing: -0.02em`, warna `#15370D`.
* **Hero Balance Display (Kartu Kas Utama):** `28px–30px` (`1.75rem–1.875rem`), `font-family: JetBrains Mono`, `font-weight: 800`, `font-variant-numeric: tabular-nums`.
* **KPI Card Value:** `22px–24px` (`1.375rem–1.5rem`), `font-family: JetBrains Mono`, `font-weight: 800`, `tabular-nums`.
* **Section / Card Title (`h3`):** `16px` (`1rem`), `font-weight: 800`, warna `#111C0E`.
* **Table Body & Form Input:** `12px–13px` (`0.75rem–0.8125rem`), `font-weight: 600` untuk data utama, `line-height: 1.5`.
* **Table Header & Category Badge:** `11px` (`0.6875rem`), `font-weight: 800`, `uppercase`, `letter-spacing: 0.05em`, warna `#4A6146`.

### 2.3 Aturan Mutlak Keterbacaan Nominal (Anti-Faded Digits Rule)
* **DILARANG KERAS** memudarkan warna 3 digit terakhir atau angka desimal pada nominal Rupiah maupun Gram Emas (mengoreksi kelemahan referensi *Quixotic*).
* Seluruh digit angka pada `Rp 15.500.000` atau `2,5000 gr` wajib dirender dalam satu warna solid yang tegas (`#15370D`, `#111C0E`, atau `#FFF2B4` di atas kartu gelap) dengan properti CSS `font-variant-numeric: tabular-nums` agar lurus sempurna dari atas ke bawah di dalam kolom tabel.

---

## 3. Grid Layout, Spacing, Border, & Elevation

### 3.1 Struktur App Shell & Grid
* **App Shell:** Flex container horizontal penuh (`min-h-screen flex`).
  * **Left Sidebar (`aside`):** Lebar terbuka `264px` (`w-[264px]`), lebar terlipat `76px` (`w-[76px]`). Tinggi penuh `100vh`, `sticky/fixed` di sisi kiri.
  * **Main Workspace:** `flex-1 min-w-0`, dilengkapi *Top Sticky Header* setinggi `80px` (`h-20`) dengan efek `backdrop-blur-sm bg-canvas/90`.
  * **Content Viewport (`main`):** Lebar maksimum `1600px` (`max-w-[1600px] mx-auto`), *padding* layar `24px` (`p-6`) pada laptop dan `32px` (`lg:p-8`) pada monitor besar.
* **Dashboard Bento Grid:** Menggunakan sistem **12-Column CSS Grid** (`grid-cols-1 lg:grid-cols-12 gap-6`):
  * Baris 1: Kolom Kiri `4 cols` (Kartu Kas Utama + Akumulasi Simpanan) | Kolom Tengah `5 cols` (Bar Chart Arus Kas Masuk vs Keluar) | Kolom Kanan `3 cols` (Kartu Sorotan Emas + Piutang Pinjaman).
  * Baris 2: Kolom Kiri `8 cols` (Tabel Jurnal Mutasi Terakhir Single-Entry) | Kolom Kanan `4 cols` (Doughnut Chart Portofolio & Estimasi SHU).

### 3.2 Parameter Border Radius & Elevation (Shadow)
* **Outer Bento Card Radius:** `24px` (`rounded-3xl`) dengan *border* halus `1px solid rgba(114, 142, 109, 0.15)`.
* **Inner Card / Sub-Container Radius:** `16px` (`rounded-2xl`).
* **Button, Nav Item, Search Bar, & Status Badge Radius:** `9999px` (`rounded-full` — gaya *pill* penuh sesuai referensi visual).
* **Ambient Card Shadow:** `0 8px 30px rgba(21, 55, 13, 0.05)` (`shadow-ambient`).
* **Floating Drawer / Modal / Demo Toolbar Shadow:** `0 16px 40px rgba(21, 55, 13, 0.14)` (`shadow-float`).

---

## 4. Parameter Motion & Fisika UI

Seluruh animasi menggunakan kurva pegas lembut yang responsif tanpa menunda input pengurus koperasi:

* **Kurva Easing Standar:** `cubic-bezier(0.16, 1, 0.3, 1)`
* **Collapsible Sidebar Transition:** `transition: width 250ms cubic-bezier(0.16, 1, 0.3, 1)`. Saat dilipat ke `76px`, seluruh elemen `.sidebar-label-block` disembunyikan dan ikon tetap berada tepat di tengah sumbu horizontal.
* **Slide-Over Drawer Transition:** `transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1)`. Bergerak dari `translateX(100%)` ke `translateX(0)` di sisi kanan layar di atas *backdrop* `bg-ink/40 backdrop-blur-[2px]`.
* **Page & Modal Entrance (`fade-in`):** Durasi `220ms ease-out`, transisi dari `opacity: 0; transform: translateY(6px)` ke `opacity: 1; transform: translateY(0)`.
* **Micro-Interactions pada Baris Tabel & Tombol:**
  * Baris tabel (`tr`): `hover:bg-subtle/60 transition-colors duration-150`.
  * Tombol Utama: `bg-forest hover:bg-forest-hover text-gold transition duration-150`.

---

## 5. Blueprint Desain Komponen Inti

### 5.1 Collapsible Sidebar (Solusi 13 Modul Koperasi)
* Menyelesaikan masalah navigasi ganda pada gambar referensi dengan mengelompokkan 13 modul ke dalam 4 kategori berlabel jelas:
  1. **Utama:** Dashboard, Master Anggota, Pencarian & Riwayat.
  2. **Transaksi Single-Entry:** Simpanan Anggota, Tabungan Harian, Pinjaman & Angsuran, Arisan Reguler & Emas, Tabungan Emas.
  3. **Keuangan & RAT:** Buku Kas Terpadu, Alokasi SHU, Bukti Pembayaran, Laporan & Rekap RAT.
  4. **Sistem:** Manajemen Pengguna.
* **State Aktif:** Latar `#15370D` (`bg-forest`), teks & ikon `#E5CD82` (`text-gold`), bentuk `rounded-full`.
* **Proteksi Peran (`Ketua`):** Saat sesi aktif adalah `Ketua`, modul operasional (`Master Anggota`, `Simpanan`, `Tabungan`, `Pinjaman`, `Arisan`, `Emas`, `Kwitansi`, `Pengguna`) otomatis disembunyikan dari daftar navigasi.

### 5.2 Kartu Sorotan Posisi Kas Utama (Adaptasi Kartu VISA Quixotic)
* Menggantikan ilustrasi kartu kredit VISA yang tidak relevan menjadi **Kartu Posisi Kas Aktif Koperasi (Buku Kas)**.
* Berlatar hijau hutan `#15370D` dengan ornamen lingkaran transparan `bg-gold/15` di sudut kanan atas, menampilkan label `KAS AKTIF KOPERASI`, angka saldo berjalan dalam warna `#FFF2B4` (`28px`, `JetBrains Mono`), dan *footer* berstatus `SINGLE-ENTRY LEDGER • RAT 2026 READY`.

### 5.3 Slide-Over Drawer Form Input & Koreksi (Opsi B)
* Lebar tetap `480px` (`max-w-[480px] w-full`) menempel di sisi kanan layar (`fixed top-0 right-0 h-full z-50`).
* **Keunggulan UX:** Ketika Bendahara menginput setoran/angsuran atau melakukan **Koreksi Transaksi**, tabel data utama di sebelah kiri tetap terlihat sehingga Bendahara dapat membandingkan angka tanpa kehilangan konteks.
* Terdiri dari 3 bagian:
  1. **Drawer Header:** *Badge* kategori (`Single-Entry Input` atau `Prosedur Koreksi US-10`), judul form, dan tombol tutup (`✕`).
  2. **Drawer Body (Scrollable):** Input field dengan `rounded-2xl`, kalkulator otomatis (seperti Potongan Admin 1% pada Pinjaman dan Konversi Gram pada Tabungan Emas), serta kotak khusus berlatar `#FFF2B4` untuk **Alasan Koreksi Wajib** saat mode koreksi aktif.
  3. **Drawer Footer (Sticky Bottom):** Tombol `Batal` dan tombol utama `Simpan Transaksi Single-Entry`.

### 5.4 Badge & Modal Jejak Audit Koreksi (US-10 Opsi B)
* Setiap baris transaksi yang pernah dikoreksi oleh Bendahara tidak dicoret dengan baris duplikat yang mengotori tabel, melainkan menampilkan tombol *pill* interaktif berwarna emas `#E5CD82` bertuliskan **`Riwayat Koreksi (Lihat Nilai Lama)`**.
* Saat diklik, muncul **Modal Jejak Audit Koreksi** yang menampilkan 2 kartu berdampingan:
  * Kartu Kiri (Merah Muda `#FFE4E6`): **Nilai Sebelum Koreksi**.
  * Kartu Kanan (Hijau Muda `#DCFCE7`): **Nilai Sesudah Koreksi (Aktif)**.
  * Kotak Bawah (Krem `#FFF2B4`): **Alasan Koreksi Bendahara** dan **Timestamp Koreksi**.

### 5.5 Komponen Sensor Privasi NIK (UU PDP Masking) & Sensor Ketua (US-11)
* **Sensor NIK (Master Anggota):** Secara default merender `340401******0001` di dalam *chip* monospasi `bg-subtle` berdampingan dengan tombol ikon mata (`eye` / `eye-off`) berukuran `28x28px` untuk membuka/menutup sensor per baris.
* **Sensor Privasi Eksekutif (Dashboard Ketua):** Ketika peran `Ketua` aktif, kolom Nama Anggota pada tabel *Jurnal Mutasi Terakhir* di Dashboard diganti dengan badge `Anggota Terproteksi (US-11)` agar Ketua fokus pada pengawasan agregat makro sesuai aturan mitra.

### 5.6 Komponen Cetak Kwitansi Resmi (`#printableReceiptArea`)
* Dirancang menyerupai dokumen bukti pembayaran fisik resmi koperasi dengan *border* ganda `#15370D`, kop **Koperasi Maju Bersama Perum CD Bethesda**, nomor referensi transaksi, nama anggota, uraian mutasi, kotak nominal berlatar `#FFF2B4`, dan blok tanda tangan Bendahara.
* Dilengkapi aturan CSS `@media print` yang menyembunyikan seluruh navigasi aplikasi dan mencetak tepat kartu kwitansi tersebut ke kertas atau berkas PDF.

---

## 6. Breakpoint Responsivitas & Standar Aksesibilitas

### 6.1 Breakpoint Responsif Dasar
* **Mobile / Layar Sempit (`< 640px`):** Grid kartu KPI bertumpuk menjadi 1 kolom (`grid-cols-1`), tabel mendukung *horizontal scroll* mulus (`overflow-x-auto`), dan *Slide-Over Drawer* melebar 100% menutupi layar.
* **Tablet & Laptop Standar (`640px – 1024px`):** Kartu ringkasan tersusun dalam 2 kolom (`md:grid-cols-2`). Sidebar dapat dilipat ke mode *icon rail* (`76px`) untuk memaksimalkan ruang tabel akuntansi.
* **Desktop Wide (`> 1024px` / `lg:`):** Bento Grid 12 kolom tampil penuh (proporsi `4-5-3` dan `8-4`) sesuai struktur referensi visual.

### 6.2 Checklist Aksesibilitas yang Ditegakkan
1. **Kontras Teks Minimum 4.5:1:** Seluruh teks abu-abu pucat dari referensi asli telah diganti dengan `#4A6146` (`--color-sage-dark`) dan `#52664E` (`--text-muted`).
2. **Pasangan Warna Emas/Krem:** Semua elemen berlatar `#E5CD82` atau `#FFF2B4` wajib dipasangkan dengan teks gelap `#15370D`.
3. **Ukuran Target Klik (Tap-Target):** Tombol aksi utama, pemilih menu sidebar, dan penutup *drawer* memiliki tinggi minimum `36px–44px` dengan area klik yang jelas.