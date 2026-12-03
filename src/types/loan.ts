import { KoreksiInfo, PaymentMethod } from './common';

export type LoanType = 'Reguler' | 'Sebrakan';
export type LoanStatus = 'Aktif' | 'Lunas' | 'Menunggak';

export interface PinjamanContract {
  id: number;
  nomor_pinjaman: string;
  anggota_id: number;
  jenis_pinjaman: LoanType;
  tanggal_pinjam: string;
  nominal_pinjaman: number;
  tenor_bulan: number;
  bunga_pinjaman: number;
  potongan_administrasi: number;
  sisa_saldo_pokok: number;
  status: LoanStatus;
  metode_bayar?: PaymentMethod;
  created_by: string;
}

export interface AngsuranTransaction {
  id: string;
  pinjaman_id: number;
  nomor_pinjaman: string;
  anggota_id: number;
  angsuran_ke: number;
  tanggal_bayar: string;
  nominal_pokok: number;
  nominal_bunga: number;
  denda: number;
  sisa_saldo_pinjaman: number;
  metode_bayar?: PaymentMethod;
  created_by: string;
  is_koreksi: boolean;
  koreksi_info: KoreksiInfo | null;
}

export interface CreatePinjamanDTO {
  anggota_id: number;
  jenis_pinjaman: LoanType;
  tanggal_pinjam: string;
  nominal_pinjaman: number;
  tenor_bulan: number;
  bunga_pinjaman: number;
  potongan_administrasi: number;
  metode_bayar?: PaymentMethod;
}

export interface CreateAngsuranDTO {
  pinjaman_id: number;
  tanggal_bayar: string;
  nominal_pokok: number;
  nominal_bunga: number;
  denda: number;
  metode_bayar?: PaymentMethod;
}

export interface KoreksiAngsuranDTO {
  id: string;
  nominal_pokok: number;
  nominal_bunga: number;
  denda: number;
  reason: string;
}
