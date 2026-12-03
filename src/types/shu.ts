import { Anggota } from './member';

export interface SHUMeta {
  tahun_buku: number;
  laba_tahun_lalu: number;
  laba_rugi_berjalan: number;
  persen_pemupukan_modal: number;
  persen_shu_anggota: number;
  persen_administrasi: number;
  persen_jasa_pengurus: number;
  persen_jasa_pengawas: number;
  persen_jasa_pinjaman: number;
  persen_jasa_pendiri: number;
  tanggal_pembagian: string;
}

export interface SHUPosSummary {
  kode: string;
  nama: string;
  persen: number;
  nominal: number;
  keterangan: string;
}

export interface SHUAllocationRow {
  anggota: Anggota;
  totalSimpanan: number;
  simpananPokokWajib: number;
  totalJasaPinjaman: number;
  skor: number;
  porsiPersen: number;
  shuSimpanan: number;
  pjpPinjaman: number;
  jasaPendiri: number;
  estimasiSHU: number;
}

export interface UpdateSHUMetaDTO {
  laba_tahun_lalu: number;
  laba_rugi_berjalan: number;
  persen_pemupukan_modal: number;
  persen_shu_anggota?: number;
  persen_administrasi?: number;
  persen_jasa_pengurus?: number;
  persen_jasa_pengawas?: number;
  persen_jasa_pinjaman?: number;
  persen_jasa_pendiri?: number;
  tanggal_pembagian: string;
}
