# SCHEMA.md — Client-Side Data Schema & Store Specification
## Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

| Metadata Dokumen | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | Sistem Informasi Koperasi Maju Bersama |
| **Model Penyimpanan** | *Client-Side Reactive JSON Store* (`Zustand` + `localStorage`) |
| **Kunci Penyimpanan Browser** | `KOPERASI_MAJU_BERSAMA_STORE_V1` |
| **Basis Entitas** | 11 Entitas Relasional 3NF (Bab IV) + 1 Entitas Komputasi Buku Kas |
| **Status Dokumen** | **LOCKED SPEC** (Otoritatif untuk Implementasi Kode / AI Agent IDE) |

---

## 1. Logika Relasional & Diagram ERD In-Memory

Meskipun sistem tidak berjalan di atas RDBMS server (PostgreSQL/MySQL), seluruh relasi antar-entitas dipertahankan secara ketat di dalam memori peramban dengan menggunakan *identifier* unik (*Foreign Keys*) untuk menjamin konsistensi data *Single-Entry*.

```mermaid
erDiagram
    USERS ||--o{ SIMPANAN : "created_by"
    USERS ||--o{ TABUNGAN : "created_by"
    USERS ||--o{ PINJAMAN : "created_by"
    
    ANGGOTA ||--o{ SIMPANAN : "memiliki"
    ANGGOTA ||--o{ TABUNGAN : "memiliki"
    ANGGOTA ||--o{ PINJAMAN : "mengajukan"
    ANGGOTA ||--o{ PESERTA_ARISAN : "terdaftar"
    ANGGOTA ||--o{ TABUNGAN_EMAS : "memiliki"

    PINJAMAN ||--o{ ANGSURAN : "diamortisasi"

    ARISAN ||--o{ PESERTA_ARISAN : "memuat"
    ARISAN ||--o{ PEMBAYARAN_ARISAN : "menerima_iuran"
    PESERTA_ARISAN ||--o{ PEMBAYARAN_ARISAN : "membayar"

    SIMPANAN }o--|| BUKU_KAS : "mengalirkan_debit"
    TABUNGAN }o--|| BUKU_KAS : "mengalirkan_mutasi"
    PINJAMAN }o--|| BUKU_KAS : "mengalirkan_kredit_dan_admin"
    ANGSURAN }o--|| BUKU_KAS : "mengalirkan_debit"
    PEMBAYARAN_ARISAN }o--|| BUKU_KAS : "mengalirkan_debit"
    TABUNGAN_EMAS }o--|| BUKU_KAS : "mengalirkan_mutasi_rupiah"

    ANGGOTA ||--o{ SHU_ALLOCATION : "menerima_proporsional"
    SHU_META ||--|| SHU_ALLOCATION : "parameter_perhitungan"
```

---

## 2. Definisi Struktur Tabel / Koleksi Data

Setiap koleksi data disimpan sebagai array objek di dalam state terpusat `store`.

### 2.1 Koleksi: `users` (Pengurus Koperasi)
Menyimpan akun kredensial dan hak akses pengurus internal (FR-01, FR-02, FR-09).
* **Primary Key:** `id` (`number`)
* **Format ID:** Integer auto-increment (`1, 2, 3...`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `number` | No | Unique, Auto-increment. |
| `username` | `string` | No | Unique, lowercase, tanpa spasi (`bendahara_sri`). |
| `nama` | `string` | No | Nama lengkap beserta gelar pengurus. |
| `role` | `'Bendahara' \| 'Ketua'` | No | RBAC discriminator. |
| `status` | `'Aktif' \| 'Nonaktif'` | No | Akun nonaktif diblokir saat login (FR-01). |
| `created_at` | `string` (ISO/Date) | No | Tanggal registrasi akun (`YYYY-MM-DD`). |

---

### 2.2 Koleksi: `anggota` (Master Data Warga Koperasi)
Menyimpan identitas warga perumahan anggota koperasi (FR-03, US-02).
* **Primary Key:** `id` (`number`)
* **Format ID Anggota:** `nomor_anggota` unik (`KMB-YYYY-XXX`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `number` | No | Unique identifier internal. |
| `nomor_anggota` | `string` | No | Unique (BR-01), format `KMB-YYYY-XXX`. |
| `nama_anggota` | `string` | No | Nama lengkap warga (Data dummy fiktif). |
| `nik` | `string` (16 char) | No | UU PDP: Wajib 16 digit angka, disensor default di UI. |
| `alamat` | `string` | No | Alamat blok rumah di Perum CD Bethesda. |
| `nomor_telepon` | `string` | No | Nomor kontak aktif warga / WhatsApp. |
| `tanggal_bergabung` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `status` | `'Aktif' \| 'Nonaktif' \| 'Keluar'` | No | Transaksi hanya diizinkan untuk status `Aktif`. Dilarang *hard delete*. |

---

### 2.3 Koleksi: `simpanan` (Simpanan Anggota)
Pencatatan 4 komponen simpanan anggota koperasi (FR-04, US-03).
* **Primary Key:** `id` (`string`)
* **Format ID:** `TRX-SMP-XXX` (contoh: `TRX-SMP-001`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Unique, format `TRX-SMP-XXX`. |
| `anggota_id` | `number` | No | FK ke `anggota.id` (status wajib `Aktif`). |
| `tanggal_transaksi` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `simpanan_pokok` | `number` | No | Nominal Rupiah ($\ge 0$). Disetor saat awal daftar. |
| `simpanan_wajib` | `number` | No | Nominal Rupiah bulanan ($\ge 0$). Default Rp 150.000. |
| `simpanan_sukarela` | `number` | No | Nominal sukarela berjalan ($\ge 0$). |
| `bunga_simpanan_sukarela`| `number` | No | Hasil imbal jasa sukarela ($\ge 0$). |
| `created_by` | `string` | No | Nama pengurus pencatat (Bendahara). |
| `is_koreksi` | `boolean` | No | Default `false`. Bernilai `true` jika pernah diubah (US-10). |
| `koreksi_info` | `KoreksiInfo \| null` | Yes | Jejak audit jika `is_koreksi === true`. |

---

### 2.4 Koleksi: `tabungan` (Mutasi Tabungan Harian)
Menyimpan mutasi tabungan kas harian fleksibel (FR-05, US-04).
* **Primary Key:** `id` (`string`)
* **Format ID:** `TRX-TAB-XXX` (contoh: `TRX-TAB-001`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Unique, format `TRX-TAB-XXX`. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. |
| `tanggal_transaksi` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `jenis_transaksi` | `'Setoran' \| 'Penarikan'` | No | Menentukan arah arus kas di Buku Kas. |
| `nominal` | `number` | No | Nominal Rupiah ($> 0$). |
| `sisa_saldo` | `number` | No | Snapshot saldo setelah mutasi. Wajib $\ge 0$. Penarikan $>$ saldo ditolak (BR-14). |
| `created_by` | `string` | No | Nama bendahara pencatat. |
| `is_koreksi` | `boolean` | No | Penanda in-place audit koreksi. |
| `koreksi_info` | `KoreksiInfo \| null` | Yes | Menyimpan riwayat mutasi sebelum koreksi. |

---

### 2.5 Koleksi: `pinjaman` (Kontrak Kredit Koperasi)
Menyimpan kontrak pinjaman dana bergulir (FR-06, US-05).
* **Primary Key:** `id` (`number`)
* **Format Nomor Kontrak:** `nomor_pinjaman` (`PNJ-YYYY-XXX`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `number` | No | Unique identifier. |
| `nomor_pinjaman` | `string` | No | Unique, format `PNJ-YYYY-XXX`. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. Ditolak jika anggota menunggak. |
| `jenis_pinjaman` | `'Reguler' \| 'Sebrakan'` | No | Reguler (amortisasi bulanan), Sebrakan (tempo singkat). |
| `tanggal_pinjam` | `string` (Date) | No | Tanggal pencairan dana. |
| `nominal_pinjaman` | `number` | No | Pokok pinjaman ($> 0$). |
| `tenor_bulan` | `number` | No | Durasi pinjaman dalam bulan ($1 \le tenor \le 36$). |
| `bunga_pinjaman` | `number` | No | Persentase bunga flat per bulan (default 1.0%). |
| `potongan_administrasi` | `number` | No | Biaya admin otomatis 1% dari pokok (masuk kas). |
| `sisa_saldo_pokok` | `number` | No | Saldo pokok berjalan ($\ge 0$). |
| `status` | `'Aktif' \| 'Lunas' \| 'Menunggak'`| No | Otomatis `Lunas` jika `sisa_saldo_pokok === 0`. |
| `created_by` | `string` | No | Nama bendahara. |

---

### 2.6 Koleksi: `angsuran` (Pembayaran Cicilan Pinjaman)
Menyimpan pembayaran angsuran pokok, jasa bunga, dan denda (FR-06, US-05).
* **Primary Key:** `id` (`string`)
* **Format ID:** `TRX-ANG-XXX` (contoh: `TRX-ANG-001`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Unique, format `TRX-ANG-XXX`. |
| `pinjaman_id` | `number` | No | FK ke `pinjaman.id`. |
| `nomor_pinjaman` | `string` | No | Nomor kontrak untuk penelusuran cepat. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. |
| `angsuran_ke` | `number` | No | Nomor urut angsuran ($1, 2, 3...$). |
| `tanggal_bayar` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `nominal_pokok` | `number` | No | Bagian pemotong pokok pinjaman ($\ge 0$). |
| `nominal_bunga` | `number` | No | Bagian pendapatan jasa koperasi ($\ge 0$). |
| `denda` | `number` | No | Denda keterlambatan ($\ge 0$). |
| `sisa_saldo_pinjaman` | `number` | No | Saldo pokok tersisa pasca-pembayaran. |
| `created_by` | `string` | No | Nama bendahara. |
| `is_koreksi` | `boolean` | No | Default `false`. |
| `koreksi_info` | `KoreksiInfo \| null` | Yes | Jejak audit jika terjadi salah ketik angsuran. |

---

### 2.7 Koleksi: `arisan` (Kelompok Arisan Warga)
Menyimpan data kelompok arisan reguler maupun emas (FR-07, US-06).
* **Primary Key:** `id` (`number`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `number` | No | Unique identifier kelompok arisan. |
| `nama_kelompok` | `string` | No | Nama grup arisan (misal: "Arisan Blok A-B Gel IV"). |
| `jenis_arisan` | `'Reguler' \| 'Emas'` | No | Klasifikasi jenis hadiah/iuran. |
| `tanggal_pengundian` | `string` (Date) | No | Tanggal periode kocokan berikutnya. |
| `nominal_iuran` | `number` | No | Iuran wajib per peserta per putaran ($> 0$). |
| `potongan_arisan` | `number` | No | Biaya administrasi kas per putaran ($\ge 0$). |

---

### 2.8 Koleksi: `peserta_arisan` (Peserta Kelompok Arisan)
Tabel asosiasi anggota yang menjadi peserta kelompok arisan tertentu (FR-07).
* **Primary Key:** `id` (`number`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `number` | No | Unique identifier kepesertaan. |
| `arisan_id` | `number` | No | FK ke `arisan.id`. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. |
| `urutan_pemenang` | `number \| null` | Yes | Nomor putaran menang ($1, 2, ...$), `null` jika belum menang. |
| `status` | `'Aktif' \| 'Pemenang'`| No | Peserta 'Pemenang' tidak diikutkan lagi dalam undian berikutnya. |

---

### 2.9 Koleksi: `pembayaran_arisan` (Setoran Iuran Arisan)
Mencatat pembayaran iuran per periode oleh peserta (FR-07, US-06).
* **Primary Key:** `id` (`string`)
* **Format ID:** `TRX-ARS-XXX` (contoh: `TRX-ARS-001`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Unique, format `TRX-ARS-XXX`. |
| `peserta_arisan_id`| `number` | No | FK ke `peserta_arisan.id`. |
| `arisan_id` | `number` | No | FK ke `arisan.id`. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. |
| `tanggal_bayar` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `nominal_pembayaran`| `number` | No | Nilai iuran yang disetor (masuk kas debit). |
| `created_by` | `string` | No | Nama bendahara. |
| `is_koreksi` | `boolean` | No | Status koreksi in-place. |
| `koreksi_info` | `KoreksiInfo \| null` | Yes | Riwayat audit. |

---

### 2.10 Koleksi: `tabungan_emas` (Investasi Logam Mulia)
Mencatat konversi saldo fisik emas dan nilai rupiahnya (FR-08, US-07).
* **Primary Key:** `id` (`string`)
* **Format ID:** `TRX-EMS-XXX` (contoh: `TRX-EMS-001`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Unique, format `TRX-EMS-XXX`. |
| `anggota_id` | `number` | No | FK ke `anggota.id`. |
| `tanggal_transaksi` | `string` (Date) | No | Format `YYYY-MM-DD`. |
| `jenis_transaksi` | `'Setoran' \| 'Penarikan'` | No | Setoran (Beli), Penarikan (Buyback / Ambil Fisik). |
| `gram_emas` | `number` (float) | No | Takaran emas dengan skala 4 desimal (`0.0001 gr`). |
| `harga_emas_saat_transaksi`| `number` | No | Harga patokan per gram saat transaksi (Rp). |
| `nilai_konversi_rupiah` | `number` | No | $gram \times harga$ (masuk/keluar kas di Buku Kas). |
| `total_saldo_emas` | `number` (float) | No | Akumulasi gram berjalan anggota ($\ge 0$). |
| `created_by` | `string` | No | Nama bendahara. |
| `is_koreksi` | `boolean` | No | Penanda koreksi in-place. |
| `koreksi_info` | `KoreksiInfo \| null` | Yes | Riwayat audit. |

---

### 2.11 Koleksi: `shu_meta` (Parameter Sisa Hasil Usaha)
Menyimpan konfigurasi pembagian SHU tahun buku berjalan (FR-12, US-08).
* **Primary Key:** `tahun_buku` (`number`)

| Nama Field | Tipe Data | Nullable | Constraint / Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| `tahun_buku` | `number` | No | Tahun buku akuntansi (contoh: `2026`). |
| `laba_tahun_lalu` | `number` | No | Saldo laba ditahan tahun sebelumnya (Rp). |
| `laba_rugi_berjalan` | `number` | No | Akumulasi laba bersih berjalan (Rp). |
| `persen_pemupukan_modal`| `number` | No | Persentase yang dialokasikan ke modal koperasi (0–80%, default 25%). |
| `tanggal_pembagian` | `string` (Date) | No | Jadwal eksekusi distribusi SHU (`YYYY-MM-DD`). |

---

### 2.12 Entitas Turunan: `BukuKasEntry` (Single-Entry Auto Ledger)
Entitas ini **tidak diinput manual**, melainkan diagregasikan secara reaktif oleh engine `deriveBukuKasLedger()` dari mutasi simpanan, tabungan, pinjaman, angsuran, arisan, dan emas (FR-15).

| Nama Field | Tipe Data | Nullable | Deskripsi Komputasi |
| :--- | :--- | :--- | :--- |
| `id` | `string` | No | Mengambil ID mutasi sumber (`TRX-SMP-001`, `PNJ-2026-001`, dll.). |
| `tanggal` | `string` | No | Tanggal transaksi sumber. |
| `modul` | `string` | No | Modul asal: `'Simpanan'`, `'Tabungan'`, `'Pinjaman'`, `'Angsuran'`, `'Arisan'`, `'Tabungan Emas'`. |
| `anggota` | `string` | No | Nama anggota pemilik mutasi (disensor jika peran `Ketua`). |
| `keterangan` | `string` | No | Uraian mutasi otomatis. |
| `jenis` | `'Masuk' \| 'Keluar'` | No | `'Masuk'` (Debit Kas) atau `'Keluar'` (Kredit Kas). |
| `nominal` | `number` | No | Nilai mutasi kas murni dalam Rupiah. |
| `saldo_berjalan` | `number` | No | Akumulasi berjalan kas dari Saldo Awal ditambah/dikurangi mutasi. |
| `is_koreksi` | `boolean` | No | Mengikuti status koreksi entitas sumber. |

---

## 3. Definisi TypeScript Interfaces (Strict Production Types)

Seluruh tipe data dideklarasikan dalam format TypeScript murni tanpa tipe generik `any`.

```typescript
// =====================================================================
// 1. TIPE UMUM & AUDIT TRAIL
// =====================================================================

export type UserRole = 'Bendahara' | 'Ketua';
export type MemberStatus = 'Aktif' | 'Nonaktif' | 'Keluar';
export type LoanType = 'Reguler' | 'Sebrakan';
export type LoanStatus = 'Aktif' | 'Lunas' | 'Menunggak';
export type ArisanType = 'Reguler' | 'Emas';
export type ArisanMemberStatus = 'Aktif' | 'Pemenang';
export type DepositType = 'Setoran' | 'Penarikan';
export type CashFlowDirection = 'Masuk' | 'Keluar';

export interface KoreksiInfo {
  old_summary: string;
  new_summary: string;
  reason: string;
  timestamp: string; // Format: 'YYYY-MM-DD HH:mm'
}

// =====================================================================
// 2. MODEL ENTITAS UTAMA
// =====================================================================

export interface User {
  id: number;
  username: string;
  nama: string;
  role: UserRole;
  status: 'Aktif' | 'Nonaktif';
  created_at: string;
}

export interface Anggota {
  id: number;
  nomor_anggota: string;
  nama_anggota: string;
  nik: string; // 16 digit
  alamat: string;
  nomor_telepon: string;
  tanggal_bergabung: string;
  status: MemberStatus;
}

export interface SimpananTransaction {
  id: string; // TRX-SMP-XXX
  anggota_id: number;
  tanggal_transaksi: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface TabunganTransaction {
  id: string; // TRX-TAB-XXX
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  nominal: number;
  sisa_saldo: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface PinjamanContract {
  id: number;
  nomor_pinjaman: string; // PNJ-YYYY-XXX
  anggota_id: number;
  jenis_pinjaman: LoanType;
  tanggal_pinjam: string;
  nominal_pinjaman: number;
  tenor_bulan: number;
  bunga_pinjaman: number; // Flat % per bulan
  potongan_administrasi: number; // Otomatis 1%
  sisa_saldo_pokok: number;
  status: LoanStatus;
  created_by: string;
}

export interface AngsuranTransaction {
  id: string; // TRX-ANG-XXX
  pinjaman_id: number;
  nomor_pinjaman: string;
  anggota_id: number;
  angsuran_ke: number;
  tanggal_bayar: string;
  nominal_pokok: number;
  nominal_bunga: number;
  denda: number;
  sisa_saldo_pinjaman: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface ArisanGroup {
  id: number;
  nama_kelompok: string;
  jenis_arisan: ArisanType;
  tanggal_pengundian: string;
  nominal_iuran: number;
  potongan_arisan: number;
}

export interface PesertaArisan {
  id: number;
  arisan_id: number;
  anggota_id: number;
  urutan_pemenang: number | null;
  status: ArisanMemberStatus;
}

export interface PembayaranArisan {
  id: string; // TRX-ARS-XXX
  peserta_arisan_id: number;
  arisan_id: number;
  anggota_id: number;
  tanggal_bayar: string;
  nominal_pembayaran: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface TabunganEmasTransaction {
  id: string; // TRX-EMS-XXX
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  gram_emas: number; // Presisi 4 desimal
  harga_emas_saat_transaksi: number;
  nilai_konversi_rupiah: number;
  total_saldo_emas: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface SHUMeta {
  tahun_buku: number;
  laba_tahun_lalu: number;
  laba_rugi_berjalan: number;
  persen_pemupukan_modal: number; // Default 25
  tanggal_pembagian: string;
}

export interface BukuKasEntry {
  id: string;
  tanggal: string;
  modul: 'Simpanan' | 'Tabungan' | 'Pinjaman' | 'Admin Pinjaman' | 'Angsuran' | 'Arisan' | 'Tabungan Emas';
  anggota: string;
  keterangan: string;
  jenis: CashFlowDirection;
  nominal: number;
  saldo_berjalan: number;
  is_koreksi: boolean;
}

// =====================================================================
// 3. SKEMA ROOT STORE PERSISTENSI
// =====================================================================

export interface AppStoreState {
  currentUser: User;
  saldoAwalKas: number;
  hargaEmasPerGram: number;
  selectedReceiptTxId: string;
  selectedMemberHistoryId: number;
  users: User[];
  anggota: Anggota[];
  simpanan: SimpananTransaction[];
  tabungan: TabunganTransaction[];
  pinjaman: PinjamanContract[];
  angsuran: AngsuranTransaction[];
  arisan: ArisanGroup[];
  peserta_arisan: PesertaArisan[];
  pembayaran_arisan: PembayaranArisan[];
  tabungan_emas: TabunganEmasTransaction[];
  shu_meta: SHUMeta;
}
```

---

## 4. Integritas Relasional & Constraint di Sisi Klien

Karena tidak ada basis data server yang memvalidasi *Foreign Key* atau *Unique Constraint*, aturan-aturan berikut wajib ditegakkan secara terprogram pada *Service Layer*:

### 4.1 Generator Primary Key Terstandarisasi
| Entitas | Format Template | Contoh Generator Script |
| :--- | :--- | :--- |
| `anggota` | `KMB-YYYY-XXX` | `'KMB-' + year + '-' + String(store.anggota.length + 1).padStart(3, '0')` |
| `simpanan` | `TRX-SMP-XXX` | `'TRX-SMP-' + String(store.simpanan.length + 1).padStart(3, '0')` |
| `tabungan` | `TRX-TAB-XXX` | `'TRX-TAB-' + String(store.tabungan.length + 1).padStart(3, '0')` |
| `pinjaman` | `PNJ-YYYY-XXX` | `'PNJ-' + year + '-' + String(store.pinjaman.length + 1).padStart(3, '0')` |
| `angsuran` | `TRX-ANG-XXX` | `'TRX-ANG-' + String(store.angsuran.length + 1).padStart(3, '0')` |
| `pembayaran_arisan`| `TRX-ARS-XXX` | `'TRX-ARS-' + String(store.pembayaran_arisan.length + 1).padStart(3, '0')` |
| `tabungan_emas`| `TRX-EMS-XXX` | `'TRX-EMS-' + String(store.tabungan_emas.length + 1).padStart(3, '0')` |

### 4.2 Invariant & Guardrail Matematis
1. **Pencegahan Saldo Tabungan Negatif:**
   $$\text{Penarikan} \le \sum \text{Setoran} - \sum \text{Penarikan Sebelumnya}$$
   Jika kondisi dilanggar, mutasi ditolak sebelum masuk ke state.
2. **Pencegahan Pinjaman Ganda Penunggak:**
   Anggota dengan riwayat pinjaman berstatus `'Menunggak'` diblokir dari daftar peminjam baru sampai tunggakannya lunas.
3. **Presisi Gram Emas:**
   Seluruh nilai gram emas dibulatkan dan disimpan dengan presisi 4 desimal (`toFixed(4)`).
4. **Alokasi SHU Proporsional:**
   $$\text{Skor Anggota} = \text{Total Simpanan} + (\text{Total Bunga Angsuran} \times 5)$$
   $$\text{SHU Diterima} = \frac{\text{Skor Anggota}}{\sum \text{Skor Seluruh Anggota}} \times (\text{Laba Berjalan} \times (1 - \text{Modal Reserve}))$$

---

## 5. Client-Side Access Control & Kepatuhan UU PDP

Sebagai pengganti *Row Level Security* (RLS) pada server SQL, aturan proteksi data berikut ditegakkan langsung saat data diambil dari store ke komponen antarmuka (*Selector Layer*):

| Atribut Data | Akses Bendahara | Akses Ketua | Implementasi Teknis |
| :--- | :--- | :--- | :--- |
| `anggota.nik` | Sensor Default (`340401******0001`), dapat dibuka via icon mata | **Tersensor Permanen** | `maskNIK(nik, isRevealed && role === 'Bendahara')` |
| `Nama Anggota (M01, M08, M09, M10)` | Nama Asli Warga | **Disamarkan** (`"Anggota Terproteksi (US-11)"` + `nomor_anggota`) | `formatExecutiveMemberName(anggota, role)` |
| Form Input Mutasi | Akses Penuh (Simpan & Koreksi pada 5 Modul Transaksi) | **Akses Ditolak** (Tombol & Drawer disembunyikan) | Kondisional rendering `role === 'Bendahara'` |
| `koreksi_info` | Dapat mengedit transaksi & mengisi alasan | Hanya membaca jejak audit (*Read-Only*) | Modal perbandingan nilai aktif untuk audit |
