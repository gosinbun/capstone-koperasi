export type MemberStatus = 'Aktif' | 'Nonaktif' | 'Keluar';

export interface Anggota {
  id: number;
  nomor_anggota: string;
  nama_anggota: string;
  nik: string;
  alamat: string;
  nomor_telepon: string;
  tanggal_bergabung: string;
  status: MemberStatus;
  is_pendiri?: boolean;
}

export interface SaveAnggotaDTO {
  id?: number;
  nomor_anggota: string;
  nama_anggota: string;
  nik: string;
  alamat: string;
  nomor_telepon: string;
  tanggal_bergabung?: string;
  status: MemberStatus;
  is_pendiri?: boolean;
}
