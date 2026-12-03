import { KoreksiInfo, PaymentMethod } from './common';

export interface SimpananTransaction {
  id: string;
  anggota_id: number;
  tanggal_transaksi: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
  iuran_sosial?: number;
  simpanan_berjangka?: number;
  titipan_ibu_ibu?: number;
  metode_bayar?: PaymentMethod;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface CreateSimpananDTO {
  anggota_id: number;
  tanggal_transaksi: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
  iuran_sosial?: number;
  simpanan_berjangka?: number;
  titipan_ibu_ibu?: number;
  metode_bayar?: PaymentMethod;
}

export interface KoreksiSimpananDTO {
  id: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
  iuran_sosial?: number;
  simpanan_berjangka?: number;
  titipan_ibu_ibu?: number;
  reason: string;
}
