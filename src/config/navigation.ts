import { ModuleRouteId, UserRole } from '../types';

export interface NavItemConfig {
  id: ModuleRouteId;
  label: string;
  group: 'Utama' | 'Transaksi Single-Entry' | 'Keuangan & RAT' | 'Sistem';
  roles: UserRole[];
  title: string;
  subtitle: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Utama',
    roles: ['Bendahara', 'Ketua'],
    title: 'Dashboard Eksekutif & Operasional',
    subtitle: 'Ringkasan real-time posisi kas, simpanan, tabungan, pinjaman, arisan, emas & SHU (FR-10).',
  },
  {
    id: 'anggota',
    label: 'Master Anggota',
    group: 'Utama',
    roles: ['Bendahara'],
    title: 'Manajemen Master Data Anggota',
    subtitle: 'Pengelolaan profil anggota terpusat dengan perlindungan privasi NIK sesuai UU PDP (FR-03 / US-02).',
  },
  {
    id: 'riwayat',
    label: 'Pencarian & Riwayat',
    group: 'Utama',
    roles: ['Bendahara', 'Ketua'],
    title: 'Pencarian & Riwayat 360° Anggota (UC-06)',
    subtitle: 'Penelusuran terpadu seluruh rekam jejak simpanan, tabungan, pinjaman, arisan & emas per anggota (FR-11).',
  },
  {
    id: 'simpanan',
    label: 'Simpanan Anggota',
    group: 'Transaksi Single-Entry',
    roles: ['Bendahara'],
    title: 'Pengelolaan Simpanan Anggota',
    subtitle: 'Pencatatan Single-Entry Simpanan Pokok, Wajib, Sukarela & Bunga Simpanan (FR-04 / US-03).',
  },
  {
    id: 'tabungan',
    label: 'Tabungan Bulanan',
    group: 'Transaksi Single-Entry',
    roles: ['Bendahara'],
    title: 'Pengelolaan Tabungan Bulanan',
    subtitle: 'Mutasi setoran dan penarikan tabungan bulanan anggota dengan validasi saldo otomatis (FR-05 / US-04).',
  },
  {
    id: 'pinjaman',
    label: 'Pinjaman & Angsuran',
    group: 'Transaksi Single-Entry',
    roles: ['Bendahara'],
    title: 'Siklus Pinjaman & Amortisasi Angsuran',
    subtitle: 'Pengelolaan pinjaman Reguler & Sebrakan beserta riwayat angsuran pokok, bunga & denda (FR-06 / US-05).',
  },
  {
    id: 'arisan',
    label: 'Arisan Reguler & Emas',
    group: 'Transaksi Single-Entry',
    roles: ['Bendahara'],
    title: 'Pengelolaan Arisan Reguler & Emas',
    subtitle: 'Manajemen kelompok arisan, pembayaran iuran peserta, dan pengundian pemenang (FR-07 / US-06).',
  },
  {
    id: 'emas',
    label: 'Tabungan Emas',
    group: 'Transaksi Single-Entry',
    roles: ['Bendahara'],
    title: 'Tabungan Emas & Konversi Rupiah',
    subtitle: 'Investasi gram emas anggota dengan kalkulator konversi harga emas saat transaksi (FR-08 / US-07).',
  },
  {
    id: 'bukukas',
    label: 'Buku Kas Bulanan',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Buku Kas Bulanan & Buku Besar per Bulan',
    subtitle: 'Buku kas dikelompokkan per bulan dengan saldo pindahan otomatis dan ringkasan Buku Besar tahunan per bulan (FR-15).',
  },
  {
    id: 'shu',
    label: 'Alokasi SHU',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Perhitungan & Alokasi Pembagian SHU',
    subtitle: 'Distribusi Sisa Hasil Usaha akhir tahun secara transparan per anggota (FR-12 / US-08).',
  },
  {
    id: 'kwitansi',
    label: 'Bukti Pembayaran',
    group: 'Keuangan & RAT',
    roles: ['Bendahara'],
    title: 'Pembuatan & Cetak Bukti Pembayaran (Kwitansi PDF)',
    subtitle: 'Cetak bukti pembayaran resmi koperasi langsung dari metadata transaksi tersimpan (FR-13 / US-09).',
  },
  {
    id: 'laporan',
    label: 'Laporan & Rekap RAT',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Laporan Keuangan & Rekapitulasi RAT',
    subtitle: 'Penyusunan laporan tahunan Rapat Anggota Tahunan siap ekspor ke PDF dan Excel (FR-14 / US-12).',
  },
  {
    id: 'pengguna',
    label: 'Manajemen Pengguna',
    group: 'Sistem',
    roles: ['Bendahara'],
    title: 'Manajemen Pengguna & Hak Akses Pengurus',
    subtitle: 'Pengaturan kredensial akun Bendahara dan Ketua beserta matriks otorisasi (FR-09 / UC-14).',
  },
];
