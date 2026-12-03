import { KoreksiInfo, PaymentMethod } from './common';

export type ArisanType = 'Reguler' | 'Emas';
export type ArisanMemberStatus = 'Aktif' | 'Pemenang';

export interface ArisanGroup {
  id: number;
  nama_kelompok: string;
  jenis_arisan: ArisanType;
  tanggal_pengundian: string;
  nominal_iuran: number;
  potongan_arisan: number;
}

export interface PesertaArisan {
  id: number;
  arisan_id: number;
  anggota_id: number;
  urutan_pemenang: number | null;
  status: ArisanMemberStatus;
}

export interface PembayaranArisan {
  id: string;
  peserta_arisan_id: number;
  arisan_id: number;
  anggota_id: number;
  tanggal_bayar: string;
  nominal_pembayaran: number;
  metode_bayar?: PaymentMethod;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface PencairanArisan {
  id: string;
  arisan_id: number;
  peserta_arisan_id: number;
  anggota_id: number;
  jenis_arisan: ArisanType;
  urutan_pemenang: number;
  tanggal_cair: string;
  total_pool: number;
  potongan_arisan: number;
  nominal_hadiah_bersih: number;
  metode_bayar: PaymentMethod;
  created_by: string;
}

export interface CreateArisanGroupDTO {
  nama_kelompok: string;
  jenis_arisan: ArisanType;
  tanggal_pengundian: string;
  nominal_iuran: number;
  potongan_arisan: number;
}

export interface AddPesertaArisanDTO {
  arisan_id: number;
  anggota_id: number;
}

export interface CreatePembayaranArisanDTO {
  arisan_id: number;
  peserta_arisan_id: number;
  anggota_id: number;
  tanggal_bayar: string;
  nominal_pembayaran: number;
  metode_bayar?: PaymentMethod;
}

export interface KoreksiPembayaranArisanDTO {
  id: string;
  nominal_pembayaran: number;
  reason: string;
}
