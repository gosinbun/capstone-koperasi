import { ModuleRouteId, UserRole } from '../types';

export interface NavItemConfig {
  id: ModuleRouteId;
  label: string;
  group: 'Utama' | 'Transaksi' | 'Keuangan & RAT' | 'Sistem';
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
    subtitle: 'Ringkasan posisi kas, simpanan, tabungan, pinjaman, arisan, emas & SHU.',
  },
  {
    id: 'anggota',
    label: 'Master Anggota',
    group: 'Utama',
    roles: ['Bendahara'],
    title: 'Manajemen Master Data Anggota',
    subtitle: 'Pengelolaan profil anggota terpusat dengan perlindungan privasi NIK.',
  },
  {
    id: 'riwayat',
    label: 'Pencarian & Riwayat',
    group: 'Utama',
    roles: ['Bendahara', 'Ketua'],
    title: 'Pencarian & Riwayat 360° Anggota',
    subtitle: 'Penelusuran terpadu seluruh rekam jejak simpanan, tabungan, pinjaman, arisan & emas per anggota.',
  },
  {
    id: 'simpanan',
    label: 'Simpanan Anggota',
    group: 'Transaksi',
    roles: ['Bendahara'],
    title: 'Pengelolaan Simpanan Anggota',
    subtitle: 'Pencatatan Simpanan Pokok, Wajib, Sukarela & Bunga Simpanan.',
  },
  {
    id: 'tabungan',
    label: 'Tabungan Bulanan',
    group: 'Transaksi',
    roles: ['Bendahara'],
    title: 'Pengelolaan Tabungan Bulanan',
    subtitle: 'Mutasi setoran dan penarikan tabungan bulanan anggota dengan validasi saldo otomatis.',
  },
  {
    id: 'pinjaman',
    label: 'Pinjaman & Angsuran',
    group: 'Transaksi',
    roles: ['Bendahara'],
    title: 'Pinjaman & Angsuran Anggota',
    subtitle: 'Pengelolaan pinjaman Reguler & Sebrakan beserta riwayat angsuran pokok, bunga & denda.',
  },
  {
    id: 'arisan',
    label: 'Arisan Reguler & Emas',
    group: 'Transaksi',
    roles: ['Bendahara'],
    title: 'Pengelolaan Arisan Reguler & Emas',
    subtitle: 'Manajemen kelompok arisan, pembayaran iuran peserta, dan pengundian pemenang.',
  },
  {
    id: 'emas',
    label: 'Tabungan Emas',
    group: 'Transaksi',
    roles: ['Bendahara'],
    title: 'Tabungan Emas & Konversi Rupiah',
    subtitle: 'Investasi gram emas anggota dengan kalkulator konversi harga emas saat transaksi.',
  },
  {
    id: 'bukukas',
    label: 'Buku Kas Bulanan',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Buku Kas Bulanan & Buku Besar per Bulan',
    subtitle: 'Buku kas dikelompokkan per bulan dengan saldo pindahan otomatis dan ringkasan Buku Besar tahunan per bulan.',
  },
  {
    id: 'shu',
    label: 'Alokasi SHU',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Perhitungan & Alokasi Pembagian SHU',
    subtitle: 'Distribusi Sisa Hasil Usaha akhir tahun secara transparan per anggota.',
  },
  {
    id: 'kwitansi',
    label: 'Bukti Pembayaran',
    group: 'Keuangan & RAT',
    roles: ['Bendahara'],
    title: 'Pembuatan & Cetak Bukti Pembayaran',
    subtitle: 'Cetak bukti pembayaran resmi koperasi langsung dari data transaksi tersimpan.',
  },
  {
    id: 'laporan',
    label: 'Laporan & Rekap RAT',
    group: 'Keuangan & RAT',
    roles: ['Bendahara', 'Ketua'],
    title: 'Laporan Keuangan & Rekapitulasi RAT',
    subtitle: 'Penyusunan laporan tahunan Rapat Anggota Tahunan siap ekspor ke PDF dan Excel.',
  },
  {
    id: 'pengguna',
    label: 'Manajemen Pengguna',
    group: 'Sistem',
    roles: ['Bendahara'],
    title: 'Manajemen Pengguna & Hak Akses Pengurus',
    subtitle: 'Pengaturan akun Bendahara dan Ketua beserta hak aksesnya.',
  },
];
