import { KoreksiInfo, PaymentMethod } from './common';

export type CashFlowDirection = 'Masuk' | 'Keluar';

export type LedgerModuleSource =
  | 'Simpanan'
  | 'Tabungan'
  | 'Pinjaman'
  | 'Admin Pinjaman'
  | 'Angsuran'
  | 'Arisan'
  | 'Pencairan Arisan'
  | 'Potongan Arisan'
  | 'Tabungan Emas'
  | 'Biaya Operasional'
  | 'Kas Bon'
  | 'Pendapatan Lain';

export type OperationalCategory =
  | 'Biaya Umum & Admin'
  | 'Kas Bon'
  | 'Biaya Arisan Emas'
  | 'Pendapatan Lain-lain';

export interface OperasionalKasTransaction {
  id: string;
  tanggal: string;
  kategori: OperationalCategory;
  keterangan: string;
  nominal: number;
  metode_bayar: PaymentMethod;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface CreateOperasionalKasDTO {
  tanggal: string;
  kategori: OperationalCategory;
  keterangan: string;
  nominal: number;
  metode_bayar: PaymentMethod;
}

export interface BukuKasEntry {
  id: string;
  tanggal: string;
  modul: LedgerModuleSource;
  anggota_id: number;
  anggota: string;
  nomor_anggota: string;
  keterangan: string;
  jenis: CashFlowDirection;
  metode_bayar: PaymentMethod;
  nominal: number;
  saldo_berjalan: number;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface MonthlyCashbookSummary {
  year: number;
  month: number;
  monthKey: string;
  monthLabel: string;
  shortLabel: string;
  openingBalance: number;
  totalMasuk: number;
  totalKeluar: number;
  netFlow: number;
  closingBalance: number;
  closingCashBalance: number;
  closingBankBalance: number;
  txCount: number;
  entries: BukuKasEntry[];
}
