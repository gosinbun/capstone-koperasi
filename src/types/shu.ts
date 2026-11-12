import { Anggota } from './member';

export interface SHUMeta {
  tahun_buku: number;
  laba_tahun_lalu: number;
  laba_rugi_berjalan: number;
  persen_pemupukan_modal: number;
  tanggal_pembagian: string;
}

export interface SHUAllocationRow {
  anggota: Anggota;
  totalSimpanan: number;
  totalJasaPinjaman: number;
  skor: number;
  porsiPersen: number;
  estimasiSHU: number;
}

export interface UpdateSHUMetaDTO {
  laba_tahun_lalu: number;
  laba_rugi_berjalan: number;
  persen_pemupukan_modal: number;
  tanggal_pembagian: string;
}
