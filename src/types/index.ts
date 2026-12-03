export * from './common';
export * from './auth';
export * from './member';
export * from './savings';
export * from './deposit';
export * from './loan';
export * from './arisan';
export * from './gold';
export * from './cashbook';
export * from './shu';

import { User } from './auth';
import { Anggota } from './member';
import { SimpananTransaction } from './savings';
import { TabunganTransaction } from './deposit';
import { PinjamanContract, AngsuranTransaction } from './loan';
import { ArisanGroup, PesertaArisan, PembayaranArisan, PencairanArisan } from './arisan';
import { TabunganEmasTransaction } from './gold';
import { OperasionalKasTransaction } from './cashbook';
import { SHUMeta } from './shu';

export interface AppStoreState {
  currentUser: User;
  saldoAwalKas: number;
  hargaEmasPerGram: number;
  selectedReceiptTxId: string;
  selectedMemberHistoryId: number;
  users: User[];
  anggota: Anggota[];
  simpanan: SimpananTransaction[];
  tabungan: TabunganTransaction[];
  pinjaman: PinjamanContract[];
  angsuran: AngsuranTransaction[];
  arisan: ArisanGroup[];
  peserta_arisan: PesertaArisan[];
  pembayaran_arisan: PembayaranArisan[];
  pencairan_arisan: PencairanArisan[];
  tabungan_emas: TabunganEmasTransaction[];
  operasional_kas: OperasionalKasTransaction[];
  shu_meta: SHUMeta;
}
