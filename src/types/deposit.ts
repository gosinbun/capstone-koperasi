import { KoreksiInfo, PaymentMethod } from './common';

export type DepositType = 'Setoran' | 'Penarikan';

export type DepositFundSource =
  | 'Tabungan Bulanan'
  | 'Simpanan Berjangka'
  | 'Dana Sosial'
  | 'Titipan Ibu-ibu';

export interface TabunganTransaction {
  id: string;
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  sumber_dana?: DepositFundSource;
  metode_bayar?: PaymentMethod;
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
  sumber_dana?: DepositFundSource;
  metode_bayar?: PaymentMethod;
  nominal: number;
}

export interface KoreksiTabunganDTO {
  id: string;
  jenis_transaksi: DepositType;
  sumber_dana?: DepositFundSource;
  nominal: number;
  reason: string;
}
