import { KoreksiInfo } from './common';
import { DepositType } from './deposit';

export interface TabunganEmasTransaction {
  id: string;
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  gram_emas: number;
  harga_emas_saat_transaksi: number;
  nilai_konversi_rupiah: number;
  total_saldo_emas: number;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface CreateTabunganEmasDTO {
  anggota_id: number;
  tanggal_transaksi: string;
  jenis_transaksi: DepositType;
  harga_emas_saat_transaksi: number;
  nilai_konversi_rupiah: number;
}

export interface KoreksiTabunganEmasDTO {
  id: string;
  jenis_transaksi: DepositType;
  harga_emas_saat_transaksi: number;
  nilai_konversi_rupiah: number;
  reason: string;
}
