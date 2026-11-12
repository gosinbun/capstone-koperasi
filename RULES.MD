# RULES.md — AI Agent IDE Development Rules & Code Standards
## Sistem Informasi Koperasi Maju Bersama (Perum CD Bethesda)

| Metadata Dokumen | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | Sistem Informasi Koperasi Maju Bersama |
| **Target Lingkungan** | Antigravity AI Agent IDE / React + TypeScript + Tailwind |
| **Status Dokumen** | **LOCKED SPEC** (Otoritatif untuk Pemeriksaan Kualitas & Guardrail Kode) |

---

## 1. Prinsip Utama & Filosofi Pengembangan

1. **Prinsip Single-Entry Ledger Adalah Mutlak:**
   Tidak boleh ada form input ganda. Setiap mutasi keuangan (Simpanan, Tabungan, Pinjaman, Angsuran, Arisan, Emas) hanya boleh diinput satu kali pada modulnya masing-masing. Mutasi di Buku Kas Terpadu (`deriveBukuKasLedger`) dan agregat Dashboard wajib diturunkan secara reaktif (*derived state*), bukan diinput manual.
2. **Client-Side Stateful SPA Tanpa Database Server:**
   Seluruh state aplikasi dikelola melalui centralized store (Zustand) dengan persistensi `localStorage`. Jangan menambahkan panggilan API jaringan tiruan (*mock fetch / axios*) yang membingungkan atau memerlukan backend server sungguhan.
3. **Kepatuhan Desain Anti-Slop:**
   Antarmuka harus setia 100% pada token desain, hierarki warna `#15370D`–`#FFF2B4`, dan tata letak Bento Grid yang telah dikunci di `DESIGN.md`. Dilarang menggunakan komponen generik default tanpa penyesuaian tema.

---

## 2. Standar TypeScript & Arsitektur Komponen

### 2.1 Aturan Pengetikan Data (Strict TypeScript)
* **DILARANG KERAS MENGGUNAKAN `any` ATAU `unknown`:**
  Semua variabel, parameter fungsi, props komponen, dan state store wajib menggunakan tipe data eksplisit yang diturunkan dari `SCHEMA.md`.
* **Gunakan Union String Literal untuk Status & Enum:**
  Gunakan `'Aktif' | 'Nonaktif' | 'Keluar'`, bukan tipe `string` bebas.
* **Format Mata Uang & Angka Selalu Bertipe `number`:**
  Nilai nominal uang disimpan sebagai angka murni (`number`). Format tampilan `Rp 15.500.000` hanya diterapkan di lapisan presentasi via fungsi utilitas `formatRp()`.
* **Presisi Desimal Emas:**
  Nilai gram emas wajib diproses sebagai float dan dibulatkan ke tepat 4 desimal (`Number(val.toFixed(4))`).

### 2.2 Batasan Ukuran File & Modularitas
* **Maksimum 250 Baris per File Komponen:**
  Jika sebuah file komponen mendekati 250 baris, pecah sub-komponen ke folder terpisah (misalnya memisahkan baris tabel, filter bar, atau isi modal/drawer).
* **Pemisahan Logika Form (*Custom Hooks / Form Controllers*):**
  Logika kalkulasi otomatis (seperti potongan admin 1% pinjaman atau konversi emas) harus diekstrak ke helper function murni (`calculationEngine.ts`) dan tidak ditumpuk di dalam JSX komponen.

---

## 3. Kepatuhan Desain & Styling (Zero Hardcoded Hex)

### 3.1 Larangan Hardcoded Color & Styling Inline
* **Dilarang Menulis Kode Warna HEX Sembarangan di Dalam File Komponen:**
  Gunakan nama kelas warna Tailwind yang telah dipetakan di `tailwind.config.ts` (`bg-forest`, `bg-canvas`, `bg-subtle`, `text-forest`, `text-gold`, `text-ink`, `border-sage/20`).
* **Kombinasi Kontras Aksesibilitas Wajib (WCAG 2.1 AA):**
  * Elemen dengan latar belakang `--color-gold` (`#E5CD82`) atau `--color-cream` (`#FFF2B4`) **WAJIB** menggunakan teks `--color-forest` (`#15370D`). **Dilarang keras teks putih di atas latar emas/krem!**
  * Teks sekunder kecil (11px–12px) di atas latar putih wajib menggunakan `--color-sage-dark` (`#4A6146`) atau `--text-muted` (`#52664E`), bukan abu-abu pudar.
* **Aturan Keterbacaan Nominal (Anti-Faded Digits Rule):**
  Dilarang memudarkan 3 digit terakhir pada nominal Rupiah maupun gram emas. Seluruh digit wajib tampil utuh, tegas, dan menggunakan kelas CSS `font-variant-numeric: tabular-nums` (atau kelas utilitas `.num-strict`).

---

## 4. Defensive Programming & Integritas State

### 4.1 Penanganan LocalStorage & Parsing Data
* **Wajib Try-Catch pada Pembacaan/Penyimpanan LocalStorage:**
  ```typescript
  // Pola Standar Load Store
  export function loadStore(): AppStoreState {
    try {
      const raw = localStorage.getItem('KOPERASI_MAJU_BERSAMA_STORE_V1');
      if (raw) return JSON.parse(raw);
    } catch (error) {
      console.warn('Gagal memuat localStorage, memulihkan data seed:', error);
    }
    return JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
  }
  ```
* **Immutable State Updates:**
  Dilarang memutasi array state secara langsung (`store.simpanan.push(...)`). Selalu buat salinan array baru (`[...store.simpanan, newTx]`) agar mekanisme reaktif React/Zustand terpicu.

### 4.2 Null-Safety & Fallback Render
* **Gunakan Optional Chaining (`?.`) dan Nullish Coalescing (`??`):**
  Seluruh perulangan tabel wajib menggunakan pengecekan aman:
  ```tsx
  {anggotaList?.length > 0 ? (
    anggotaList.map((a) => <MemberRow key={a.id} data={a} />)
  ) : (
    <EmptyStateMessage message="Belum ada data anggota yang terdaftar." />
  )}
  ```
* **Fallback Nilai Kalkulasi:**
  Seluruh pembagian numerik (seperti proporsi SHU atau rata-rata) wajib memiliki pembagi fallback `|| 1` untuk mencegah hasil `NaN` atau `Infinity`.

---

## 5. Keamanan, RBAC, & Kepatuhan Privasi (UU PDP)

### 5.1 Kepatuhan UU PDP No. 27/2022
1. **Larangan Data Riil Warga:**
   Dilarang keras memasukkan nama warga asli perumahan, NIK asli, atau nomor telepon riil ke dalam file kode maupun `mockData.ts`. Gunakan data dummy fiktif yang realistis.
2. **UI NIK Masking Bawaan:**
   Setiap tampilan NIK anggota wajib dirender melalui fungsi `maskNIK(nik, isRevealed)` yang secara default menghasilkan format `340401******0001`. Tombol *reveal* hanya boleh berfungsi jika pengguna aktif memiliki peran `Bendahara`.
3. **Penyensoran Transaksi untuk Ketua (US-11 / BR-10):**
   Pada tabel mutasi Dashboard saat peran `Ketua` aktif, nama anggota wajib diganti dengan teks anonim `Anggota Koperasi`.

### 5.2 Penegakan Hak Akses di Komponen (RBAC Guard)
* **Kondisional Hak Akses Operasional:**
  Seluruh tombol aksi pencatatan baru (`Tambah Anggota`, `Catat Simpanan`, `Cairkan Pinjaman`, `Bayar Angsuran`, `Undi Arisan`) serta tombol `Koreksi` hanya boleh dirender jika:
  ```typescript
  store.currentUser.role === 'Bendahara'
  ```
* Jika pengguna berstatus `Ketua` mencoba mengakses rute operasional, aplikasi secara otomatis mengarahkan ke halaman `Dashboard` tanpa merusak aplikasi.

---

## 6. Baseline Pengujian (Testing) & QA Checklist

Mengingat proyek ini adalah prototipe frontend fungsional berkecepatan tinggi, fokus pengujian diletakkan pada integritas logika akuntansi Single-Entry dan skenario demonstrasi.

### 6.1 Unit Test Minimum (Automated Vitest / Jest)
Wajib tersedia unit test untuk 4 fungsi bisnis inti:
1. `deriveBukuKasLedger()`: Memastikan setiap mutasi dari Simpanan, Tabungan, Pinjaman, Angsuran, Arisan, dan Emas menghasilkan debit/kredit dan saldo kas berjalan yang matematisnya akurat.
2. `validateWithdrawal()`: Memastikan penarikan tabungan melebihi saldo berjalan ditolak dengan pesan error yang tepat.
3. `calculateLoanDisbursement()`: Memastikan pemotongan biaya administrasi otomatis tepat 1% dan angsuran bulanan terhitung benar.
4. `calculateSHU()`: Memastikan alokasi SHU proporsional terhadap kontribusi simpanan dan bunga pinjaman setelah dipotong cadangan modal 25%.

### 6.2 Manual QA Checklist (Verifikasi Sebelum Demo)
Sebelum mendemonstrasikan sistem di hadapan dosen atau mitra:
- [ ] **Alur Single Entry:** Input setoran simpanan baru $\rightarrow$ Pastikan saldo anggota bertambah $\rightarrow$ Pastikan baris Kas Masuk muncul otomatis di Buku Kas $\rightarrow$ Pastikan angka di kartu Dashboard bertambah.
- [ ] **Alur Koreksi (Opsi B):** Klik tombol Koreksi pada transaksi $\rightarrow$ Ubah nominal $\rightarrow$ Masukkan alasan $\rightarrow$ Pastikan badge "Riwayat Koreksi" muncul $\rightarrow$ Klik badge untuk melihat perbandingan nilai lama vs baru $\rightarrow$ Pastikan saldo Buku Kas terkoreksi otomatis.
- [ ] **Proteksi Saldo Negatif:** Coba lakukan penarikan tabungan melebihi saldo berjalan $\rightarrow$ Pastikan muncul toast error merah dan saldo tidak berkurang.
- [ ] **Proteksi Pinjaman Menunggak:** Pilih anggota yang memiliki pinjaman menunggak untuk pinjaman baru $\rightarrow$ Pastikan sistem menolak pengajuan.
- [ ] **Role Switch & Privacy Masking:** Buka Dashboard sebagai Bendahara (nama anggota terlihat) $\rightarrow$ Klik Switch Role ke Ketua pada Demo Toolbar $\rightarrow$ Pastikan nama anggota berubah menjadi disamarkan $\rightarrow$ Pastikan menu operasional di sidebar menghilang.
- [ ] **Panic Reset Button:** Klik "Reset Data" pada Demo Toolbar $\rightarrow$ Pastikan seluruh data kembali bersih ke kondisi awal dalam waktu < 1 detik.
- [ ] **Cetak Kwitansi:** Buka halaman kwitansi $\rightarrow$ Klik Cetak $\rightarrow$ Pastikan dialog print browser terbuka dengan tampilan kartu kwitansi bersih tanpa navbar/sidebar.

---

## 7. Kriteria Penolakan Otomatis (Rejection Criteria)

Sebuah implementasi atau *Pull Request* **WAJIB DITOLAK** jika:
1. Menambahkan form input manual pada halaman Buku Kas (melanggar prinsip Single-Entry).
2. Terdapat tipe data `any` pada kode TypeScript.
3. Digit belakang nominal uang dipudarkan atau menggunakan kontras yang gagal WCAG AA.
4. Mengubah skema data tanpa menyelaraskan `SCHEMA.md`.
5. Menghilangkan fitur *Quick Switch Role* atau *Reset Data* dari *Floating Demo Toolbar*.
