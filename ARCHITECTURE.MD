# ARCHITECTURE.md — System Architecture & Technical Specification
## Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

| Metadata Dokumen | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | Sistem Informasi Koperasi Maju Bersama |
| **Arsitektur Utama** | Serverless / Client-Side Stateful Single-Page Application (SPA) |
| **Pola Arsitektur Inti** | *Reactive Single-Entry Ledger Engine* (In-Memory + LocalStorage Persistence) |
| **Target Lingkungan** | Web Desktop & Laptop Responsif (Modern Evergreen Browsers) |
| **Status Dokumen** | **LOCKED SPEC** (Otoritatif untuk Implementasi Kode / AI Agent IDE) |

---

## 1. Baseline Tech Stack Terkunci

Arsitektur aplikasi dibangun tanpa backend server mandiri maupun basis data SQL/NoSQL eksternal, melainkan memanfaatkan arsitektur *Client-Side Stateful SPA* berkinerja tinggi yang mengeksekusi seluruh logika bisnis akuntansi koperasi langsung di peramban pengguna.

```mermaid
flowchart TD
    subgraph Client [Browser Runtime Environment]
        subgraph UI [Presentation Layer]
            React["React 18+ (TypeScript)"]
            Tailwind["Tailwind CSS + shadcn/ui"]
            Lucide["Lucide React Icons"]
            Recharts["Recharts / Chart.js"]
        end

        subgraph Core [Logic & State Layer]
            ZustandStore["Centralized Zustand Store"]
            SingleEntryEngine["Single-Entry Ledger Derivation Engine"]
            RBACGuard["Client-Side RBAC Guard (Bendahara vs Ketua)"]
        end

        subgraph Storage [Persistence & Export Layer]
            LocalStorage["Browser LocalStorage (JSON Engine)"]
            PrintEngine["react-to-print (Kwitansi PDF)"]
            SheetExporter["xlsx / CSV Blob Generator (Laporan RAT)"]
        end
    end

    UI --> Core
    Core --> Storage
    Storage -.->|Hydrate on Load| Core
    Core -.->|Reactive Update| UI
```

### 1.1 Tabel Matriks Teknologi & Pustaka

| Kategori | Teknologi / Pustaka | Versi Rekomendasi | Peran & Justifikasi Arsitektur |
| :--- | :--- | :--- | :--- |
| **Core Framework** | React + TypeScript (Vite) | React 18.x, Vite 5.x | Eksekusi SPA cepat, modular, *type-safe*, dan tanpa *overhead* server. |
| **Language** | TypeScript | 5.x (Strict Mode) | Validasi skema kontrak data 11 entitas koperasi secara statis. |
| **State Management** | Zustand | 4.x / 5.x | Sentralisasi state tunggal dengan *persist middleware* ke `localStorage`. |
| **Styling & Design** | Tailwind CSS | 3.4.x | Utilitas CSS presisi mengimplementasikan token warna `#15370D`–`#FFF2B4`. |
| **UI Primitives** | shadcn/ui (Radix UI) | Latest | Komponen modal dialog, popover jejak audit, select, dan drawer aksibel. |
| **Iconography** | Lucide React | Latest | Ikon antarmuka seragam dengan *stroke width* konsisten (1.5px–1.75px). |
| **Data Visualization** | Recharts / Chart.js | Recharts 2.x / Chart.js 4.x | Visualisasi grafik arus kas bulanan dan komposisi dana kelolaan RAT. |
| **Document Generator**| react-to-print | Latest | Cetak Bukti Pembayaran / Kwitansi resmi tanpa membuka tab server baru. |
| **Spreadsheet Export**| xlsx (SheetJS) / Native CSV | Latest | Ekspor berkas laporan RAT (Buku Kas & Simpanan) langsung di sisi klien. |

---

## 2. Struktur Direktori Proyek (Clean Feature-Driven Architecture)

Struktur kode diatur dengan prinsip *Separation of Concerns* (SoC) dan *Feature-Driven Colocation* agar modular, mudah diaudit, dan siap diskalakan.

```
koperasi-maju-bersama/
├── .env.example
├── .env.local
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                         # Entry point aplikasi & mounting React DOM
    ├── App.tsx                          # App Shell, layout container & routing handler
    │
    ├── assets/                          # Aset statis lokal (logo koperasi, placeholder)
    │
    ├── config/                          # Konfigurasi konstan global
    │   ├── constants.ts                 # Parameter bisnis default (bunga, admin, harga emas)
    │   ├── navigation.ts                # Matriks rute 13 modul & hak akses peran
    │   └── tokens.ts                    # Definisi konstanta warna & token desain
    │
    ├── types/                           # Skema tipe data & TypeScript Interfaces
    │   ├── auth.ts                      # Tipe User, Session, Role (Bendahara | Ketua)
    │   ├── member.ts                    # Tipe Anggota & Privacy Masking
    │   ├── savings.ts                   # Tipe Simpanan Pokok/Wajib/Sukarela
    │   ├── deposit.ts                   # Tipe Tabungan Harian (Setoran/Penarikan)
    │   ├── loan.ts                      # Tipe Kontrak Pinjaman & Amortisasi Angsuran
    │   ├── arisan.ts                    # Tipe Kelompok Arisan, Peserta & Pembayaran
    │   ├── gold.ts                      # Tipe Tabungan Emas & Konversi Gram
    │   ├── cashbook.ts                  # Tipe Jurnal Buku Kas Terpadu (Single Entry)
    │   ├── shu.ts                       # Tipe Parameter SHU & Pembagian Proporsional
    │   └── common.ts                    # Tipe ApiResponse, Pagination, AuditTrail
    │
    ├── store/                           # Zustand Reactive Store Layer
    │   ├── useAppStore.ts               # Root Zustand store dengan middleware persist
    │   ├── slices/                      # Slice modular per domain bisnis
    │   │   ├── authSlice.ts             # Manajemen login, active user, role switch
    │   │   ├── memberSlice.ts           # CRUD anggota & toggle sensor NIK
    │   │   ├── transactionSlice.ts      # Input Simpanan, Tabungan, Pinjaman, Arisan, Emas
    │   │   ├── correctionSlice.ts       # Logika Koreksi Transaksi (Opsi B) & Audit Trail
    │   │   └── uiStateSlice.ts          # State banner, drawer, modal, toast
    │   └── selectors/
    │       └── ledgerSelectors.ts       # Derived selector: penghitung otomatis Buku Kas
    │
    ├── services/                        # Mock Service Layer & Business Engines
    │   ├── mockData.ts                  # Inisial seed data fiktif (kepatuhan UU PDP)
    │   ├── singleEntryEngine.ts         # Agregator komputasi Buku Kas terpadu
    │   ├── calculationEngine.ts         # Kalkulator bunga, potongan admin 1%, SHU, emas
    │   └── exportService.ts             # Parser data ke CSV/Excel & trigger download
    │
    ├── hooks/                           # Custom React Hooks
    │   ├── useRoleAccess.ts             # Verifikasi izin akses peran (Bendahara vs Ketua)
    │   ├── useSingleEntryLedger.ts      # Hook konsumsi data mutasi Buku Kas real-time
    │   └── useDebounce.ts               # Hook pencarian anggota 360°
    │
    ├── components/                      # Shared Common UI Primitives (Design System)
    │   ├── ui/                          # Primitif shadcn (Button, Dialog, Badge, Input, Table)
    │   ├── layout/
    │   │   ├── AppHeader.tsx            # Top header bar (judul, status role, demo action)
    │   │   ├── CollapsibleSidebar.tsx   # Sidebar 264px <-> 76px dengan badge aktif emas
    │   │   └── SlideOverDrawer.tsx      # Drawer kanan (480px) untuk seluruh form
    │   ├── feedback/
    │   │   ├── ToastContainer.tsx       # Floating toast notifikasi aksi
    │   │   ├── UIStateBanner.tsx        # Banner simulasi Loading, Empty, Error
    │   │   └── AuditTrailModal.tsx      # Modal popover perbandingan nilai sebelum koreksi
    │   └── demo/
    │       └── FloatingDemoToolbar.tsx  # Quick Switch Role & Reset Data Button
    │
    └── features/                        # 13 Modul Layar Fungsional Koperasi
        ├── auth/                        # M00: Login Overlay Modal & User Session
        ├── dashboard/                   # M01: Bento Grid Dashboard & Executive View
        ├── members/                     # M02: Master Anggota & NIK Privacy Masking
        ├── savings/                     # M03: Simpanan Pokok, Wajib, Sukarela & Bunga
        ├── deposits/                    # M04: Tabungan Harian & Validasi Saldo
        ├── loans/                       # M05: Pinjaman Reguler/Sebrakan & Angsuran
        ├── arisan/                      # M06: Arisan Reguler/Emas & Pengundian
        ├── gold/                        # M07: Tabungan Emas & Konversi Gram
        ├── shu/                         # M08: Alokasi & Distribusi SHU Proporsional
        ├── cashbook/                    # M09: Buku Kas Terpadu (Auto Single Entry)
        ├── memberHistory/               # M10: Mesin Telusur Riwayat 360° Anggota
        ├── receipts/                    # M11: Generator Bukti Pembayaran / Kwitansi
        ├── reports/                     # M12: Laporan Rekap RAT & Ekspor CSV/PDF
        └── users/                       # M13: Manajemen Akun Pengurus & Hak Akses
```

---

## 3. Peta Routing & Akses Berbasis Peran (Client-Side RBAC)

Navigasi aplikasi dikontrol menggunakan *Client-Side State Routing* (atau React Router DOM v6) yang diproteksi secara reaktif terhadap atribut `role` pengguna yang sedang aktif (`Bendahara` atau `Ketua`).

```
                    ┌───────────────────────────────┐
                    │       M00: Login Overlay       │
                    │   (bendahara_sri / ketua_b)   │
                    └───────────────┬───────────────┘
                                    │
               ┌────────────────────┴────────────────────┐
               ▼                                         ▼
   [Peran: Bendahara]                            [Peran: Ketua]
   Akses Operasional Penuh (CRUD)               Akses Eksekutif (Read-Only)
   ├── M01: Dashboard (Macro & Micro)            ├── M01: Dashboard (Data Individu Disensor)
   ├── M02: Master Anggota (+ NIK Reveal)        ├── M08: Alokasi SHU (Read-Only)
   ├── M03: Simpanan Anggota (+ Koreksi)         ├── M09: Buku Kas Terpadu (Read-Only)
   ├── M04: Tabungan Harian (+ Koreksi)          ├── M10: Riwayat 360° Anggota
   ├── M05: Pinjaman & Angsuran                  └── M12: Laporan Keuangan & RAT
   ├── M06: Arisan Reguler & Emas
   ├── M07: Tabungan Emas
   ├── M08: Alokasi SHU (+ Atur Parameter)
   ├── M09: Buku Kas Terpadu (Auto Ledger)
   ├── M10: Riwayat 360° Anggota
   ├── M11: Cetak Bukti Kwitansi
   ├── M12: Laporan Keuangan & RAT (+ Ekspor)
   └── M13: Manajemen Pengguna
```

### 3.1 Matriks Navigasi & Guarding

| Route Path / ID Modul | Nama Modul / Fitur | Hak Akses Bendahara | Hak Akses Ketua | Tindakan Jika Unauthorized |
| :--- | :--- | :--- | :--- | :--- |
| `auth` (M00) | Autentikasi Pengurus | Akses Penuh | Akses Penuh | Terbuka untuk umum / sesi kosong |
| `dashboard` (M01) | Dashboard Analitik | View Lengkap | Executive View (Sensor Nama) | Izinkan dengan *filtering* data |
| `anggota` (M02) | Master Data Anggota | CRUD + Reveal NIK | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `simpanan` (M03) | Simpanan Pokok/Wajib | CRUD + Koreksi | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `tabungan` (M04) | Tabungan Harian | CRUD + Koreksi | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `pinjaman` (M05) | Pinjaman & Angsuran | CRUD + Pencairan + Koreksi Angsuran | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `arisan` (M06) | Arisan Reguler & Emas | CRUD Kelompok/Peserta/Iuran + Koreksi + Undian | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `emas` (M07) | Tabungan Emas | CRUD + Konversi + Koreksi | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `shu` (M08) | Pembagian SHU | View + Atur Parameter | View Alokasi (Read-Only, Nama Disensor US-11) | Sembunyikan tombol "Atur Parameter" |
| `bukukas` (M09) | Buku Kas Terpadu | View Konsolidasi | View Konsolidasi (Nama Disensor US-11) | Izinkan (Read-Only untuk kedua peran)|
| `riwayat` (M10) | Pencarian 360° | View Lengkap | Restricted Executive View (Nama Disensor US-11) | Izinkan (Transparansi per Kode Anggota) |
| `kwitansi` (M11) | Cetak Bukti Pembayaran| Pilih & Cetak PDF | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |
| `laporan` (M12) | Laporan RAT & Ekspor | View + Ekspor CSV | View + Ekspor CSV | Izinkan (Materi pertanggungjawaban) |
| `pengguna` (M13) | Manajemen Pengurus | CRUD Akun | **Dilarang (Blokir)** | *Redirect* ke `dashboard` |

---

## 4. Alur Data & Engine Single-Entry Ledger

Inovasi utama sistem ini adalah **Zero Multiple Entry**. Pengurus tidak perlu menginput data yang sama berulang kali ke buku besar atau laporan keuangan.

```mermaid
sequenceDiagram
    autonumber
    actor Bendahara as Bendahara (Operasional)
    participant Drawer as Slide-Over Drawer
    participant Store as Zustand Store (Mem & LocalStorage)
    participant Engine as Single-Entry Ledger Engine
    participant Views as UI Modules (Buku Kas, Dashboard, RAT)

    Bendahara->>Drawer: Input Transaksi (misal: Simpanan Pokok Rp 500.000)
    Drawer->>Drawer: Validasi Client-Side (Anggota Aktif, Nominal > 0)
    Drawer->>Store: Dispatch `addSimpanan(payload)`
    Store->>Store: Simpan entitas transaksi ke array `simpanan`
    Store-->>Engine: Trigger Single-Entry Aggregation
    Engine->>Engine: Generate baris Kas Masuk (Debit) otomatis
    Engine->>Engine: Hitung akumulasi Saldo Berjalan Kas
    Engine-->>Views: Broadcast update state secara reaktif
    Views-->>Bendahara: UI Buku Kas, KPI Dashboard & Saldo Anggota terupdate instan (< 16ms)
    Drawer-->>Bendahara: Tampilkan Toast Sukses + Opsi Cetak Kwitansi
```

### 4.1 Mekanisme Single-Entry Derivation Rule

Setiap transaksi pada modul spesifik secara otomatis dipetakan ke Buku Kas (`deriveBukuKasLedger`):

1. **Simpanan (`M03`):** `Total = Pokok + Wajib + Sukarela + Bunga` $\rightarrow$ Kas Masuk (Debit).
2. **Tabungan (`M04`):**
   * Transaksi `Setoran` $\rightarrow$ Kas Masuk (Debit).
   * Transaksi `Penarikan` $\rightarrow$ Kas Keluar (Kredit).
3. **Pinjaman & Angsuran (`M05`):**
   * Pencairan Pinjaman Baru $\rightarrow$ Kas Keluar (Kredit) sebesar `nominal_pinjaman`.
   * Potongan Administrasi (1%) $\rightarrow$ Kas Masuk (Debit) sebesar `potongan_administrasi`.
   * Pembayaran Angsuran $\rightarrow$ Kas Masuk (Debit) sebesar `Pokok + Bunga + Denda`.
4. **Arisan (`M06`):** Pembayaran Iuran $\rightarrow$ Kas Masuk (Debit).
5. **Tabungan Emas (`M07`):**
   * Beli / Setor Emas $\rightarrow$ Kas Masuk (Debit) sebesar `nilai_konversi_rupiah`.
   * Buyback / Tarik Emas $\rightarrow$ Kas Keluar (Kredit) sebesar `nilai_konversi_rupiah`.

---

## 5. Kontrak API Standar (Mock Service Layer)

Untuk menjaga modularitas seandainya suatu saat sistem ditingkatkan ke backend nyata, seluruh pemanggilan data di sisi frontend dibungkus oleh *Mock Service Layer* dengan standar *envelope response* seragam.

### 5.1 Format Response Standar (`ApiResponse<T>`)

```typescript
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors?: Record<string, string>;
  timestamp: string;
}
```

### 5.2 Contoh Kontrak Eksekusi Layanan (Simulasi Asinkron)

```typescript
// Contoh implementasi di src/services/transactionService.ts
export const MockTransactionService = {
  // Simpanan Baru (Single Entry)
  async createSimpanan(payload: CreateSimpananDTO): Promise<ApiResponse<SimpananTransaction>> {
    // 1. Validasi Anggota Aktif
    const member = store.anggota.find(a => a.id === payload.anggota_id);
    if (!member || member.status !== 'Aktif') {
      return {
        success: false,
        statusCode: 422,
        message: 'Transaksi ditolak: Anggota tidak valid atau berstatus nonaktif.',
        data: null,
        errors: { anggota_id: 'Anggota harus berstatus Aktif' },
        timestamp: new Date().toISOString()
      };
    }

    // 2. Buat ID & Mutasi
    const newTx: SimpananTransaction = {
      id: `TRX-SMP-${String(store.simpanan.length + 1).padStart(3, '0')}`,
      ...payload,
      is_koreksi: false,
      koreksi_info: null
    };

    // 3. Simpan ke Zustand & LocalStorage
    store.addSimpanan(newTx);

    return {
      success: true,
      statusCode: 201,
      message: 'Setoran simpanan berhasil dibukukan ke Single-Entry Ledger.',
      data: newTx,
      timestamp: new Date().toISOString()
    };
  }
};
```

---

## 6. Protokol State UI (UI State Protocol)

Setiap halaman modul wajib mematuhi 4 kondisi visual standar (*Normal*, *Loading*, *Empty*, *Error*) untuk mencegah antarmuka rusak atau kosong saat data belum tersedia atau terjadi kegagalan validasi.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        UI STATE CONTROLLER                             │
├───────────────────┬────────────────────────────────────────────────────┤
│ 1. Normal State   │ Render kartu KPI, tabel data padat, dan grafik.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ 2. Loading State  │ Tampilkan Skeleton Loader (animasi pulse).         │
├───────────────────┼────────────────────────────────────────────────────┤
│ 3. Empty State    │ Tampilkan ilustrasi/ikon netral, teks penjelasan,  │
│                   │ dan CTA "Catat Transaksi Pertama".                 │
├───────────────────┼────────────────────────────────────────────────────┤
│ 4. Error State    │ Banner merah muda (#FFE4E6) dengan ikon peringatan │
│                   │ dan petunjuk koreksi/validasi sistem.             │
└───────────────────┴────────────────────────────────────────────────────┘
```

* **Simulasi Interaktif:** *Floating Demo Toolbar* di kanan bawah memiliki pemilih (*dropdown*) `uiStateSelect` untuk memaksa aplikasi menampilkan kondisi *Loading Skeleton*, *Empty Data*, atau *Guardrail Error* secara langsung saat sesi presentasi pengujian di depan dosen/mitra.

---

## 7. Konfigurasi Lingkungan (`.env`)

Seluruh variabel konfigurasi operasional mock didefinisikan secara transparan pada berkas `.env.example`:

```bash
# =====================================================================
# KOPERASI MAJU BERSAMA — CLIENT-SIDE ENVIRONMENT CONFIGURATION
# =====================================================================

# Identitas Aplikasi
VITE_APP_NAME="Sistem Informasi Koperasi Maju Bersama"
VITE_APP_SUBTITLE="Perum CD Bethesda Yogyakarta"
VITE_APP_VERSION="1.0.0-PROTOTYPE"

# Parameter Bisnis Terkunci (Mock Rules)
VITE_INITIAL_CASH_BALANCE=25000000         # Saldo Awal Kas Tahun Buku (Rp)
VITE_DEFAULT_LOAN_INTEREST_FLAT=1.0        # Bunga Pinjaman Reguler (% / bulan)
VITE_DEFAULT_SEBRAKAN_INTEREST=1.5         # Bunga Pinjaman Sebrakan (% / bulan)
VITE_DEFAULT_ADMIN_FEE_PERCENTAGE=1.0      # Potongan Biaya Admin Pencairan Pinjaman (%)
VITE_GOLD_PRICE_PER_GRAM=1350000           # Patokan Harga Emas Koperasi (Rp / Gram)
VITE_SHU_MODAL_RESERVE_PERCENT=25          # Porsi Pemupukan Modal Koperasi (%)

# Demo & Debug Tool Flags
VITE_ENABLE_FLOATING_DEMO_TOOLBAR=true     # Menampilkan Toolbar Switch Role & Reset
VITE_SIMULATE_STORAGE_LATENCY_MS=0         # Penundaan buatan untuk testing Skeleton (ms)
```

---

## 8. Baseline Keamanan & Kepatuhan Data (Proporsional Koperasi Warga)

Mengingat aplikasi ini adalah prototipe fungsional tanpa eksposur server internet publik, aspek keamanan difokuskan pada perlindungan data pribadi sesuai undang-undang dan pencegahan kesalahan manipulasi state di sisi klien.

### 8.1 Kepatuhan UU PDP (No. 27/2022) & Data Minimization
1. **Pencegahan Kebocoran Identitas Asli:** File `mockData.ts` hanya menggunakan data dummy fiktif (nama umum, nomor HP dummy `0812345678xx`, dan NIK fiktif acak).
2. **Komponen UI NIK Masking:** Nilai NIK 16-digit selalu disensor secara bawaan (`340401******0001`). Hanya Bendahara yang dapat membuka sensor (*toggle reveal*) per individu.
3. **Pembatasan Akses Eksekutif (US-11 / BR-10):** Saat Ketua masuk, kolom nama anggota pada tabel mutasi dashboard disamarkan menjadi `Anggota Koperasi` guna mematuhi prinsip minimalisasi eksposur data transaksi personal kepada pihak pengawas.

### 8.2 Integritas State & Anti-Corruption Guard
1. **Atomic In-Memory Mutation:** Modifikasi array transaksi selalu menghasilkan salinan data baru (*immutable updates*) sebelum disimpan ke `localStorage`.
2. **Pencegahan Saldo Negatif (NFR-03):** Sistem memvalidasi saldo berjalan sebelum mengeksekusi aksi penarikan tabungan atau emas. Jika `nominal > saldo_tersedia`, proses dibatalkan di form.
3. **Audit Trail Koreksi (US-10):** Nilai asli transaksi yang dikoreksi tidak pernah ditimpa secara diam-diam; nilai lama dipindahkan ke objek `koreksi_info` beserta alasan dan waktu koreksi, sehingga riwayat perubahan dapat diverifikasi kapan saja.
4. **Panic Reset Button:** Sedia tombol **"Reset Data"** pada *Floating Demo Toolbar* untuk mengembalikan struktur data ke benih awal (`INITIAL_SEED_DATA`) dalam waktu < 1 detik jika data teracak saat demonstrasi.
