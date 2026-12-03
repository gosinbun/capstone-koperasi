export type UIStateMode = 'normal' | 'loading' | 'empty' | 'error';

export type PaymentMethod = 'Tunai' | 'Transfer Bank';

export type ModuleRouteId =
  | 'dashboard'
  | 'anggota'
  | 'riwayat'
  | 'simpanan'
  | 'tabungan'
  | 'pinjaman'
  | 'arisan'
  | 'emas'
  | 'bukukas'
  | 'shu'
  | 'kwitansi'
  | 'laporan'
  | 'pengguna';

export interface KoreksiInfo {
  old_summary: string;
  new_summary: string;
  reason: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors?: Record<string, string>;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error';
}

export interface AuditModalData {
  isOpen: boolean;
  txId: string;
  moduleName: string;
  koreksiInfo: KoreksiInfo | null;
}
