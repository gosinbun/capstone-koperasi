import { KoreksiInfo } from './common';

export interface SimpananTransaction {
  id: string;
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

export interface CreateSimpananDTO {
  anggota_id: number;
  tanggal_transaksi: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
}

export interface KoreksiSimpananDTO {
  id: string;
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  bunga_simpanan_sukarela: number;
  reason: string;
}
