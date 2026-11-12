import { KoreksiInfo } from './common';

export type CashFlowDirection = 'Masuk' | 'Keluar';

export type LedgerModuleSource =
  | 'Simpanan'
  | 'Tabungan'
  | 'Pinjaman'
  | 'Admin Pinjaman'
  | 'Angsuran'
  | 'Arisan'
  | 'Tabungan Emas';

export interface BukuKasEntry {
  id: string;
  tanggal: string;
  modul: LedgerModuleSource;
  anggota_id: number;
  anggota: string;
  nomor_anggota: string;
  keterangan: string;
  jenis: CashFlowDirection;
  nominal: number;
  saldo_berjalan: number;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}
