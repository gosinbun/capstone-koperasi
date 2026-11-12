import { KoreksiInfo } from './common';

export type DepositType = 'Setoran' | 'Penarikan';

export interface TabunganTransaction {
  id: string;
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  nominal: number;
  sisa_saldo: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface CreateTabunganDTO {
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  nominal: number;
}

export interface KoreksiTabunganDTO {
  id: string;
  jenis_transaksi: DepositType;
  nominal: number;
  reason: string;
}
