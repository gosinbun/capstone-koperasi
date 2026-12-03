import {
  AngsuranTransaction,
  AppStoreState,
  LoanStatus,
  PinjamanContract,
  TabunganEmasTransaction,
  TabunganTransaction,
} from '../types';
import { INITIAL_SEED_DATA } from '../services/mockData';
import { APP_CONFIG } from '../config/constants';

export function cloneSeedData(): AppStoreState {
  return JSON.parse(JSON.stringify(INITIAL_SEED_DATA)) as AppStoreState;
}

export function loadPersistedState(): AppStoreState {
  const seed = cloneSeedData();
  if (typeof localStorage === 'undefined') {
    return seed;
  }
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppStoreState>;
      if (parsed && Array.isArray(parsed.anggota) && Array.isArray(parsed.simpanan)) {
        return {
          ...seed,
          ...parsed,
          pencairan_arisan: Array.isArray(parsed.pencairan_arisan)
            ? parsed.pencairan_arisan
            : seed.pencairan_arisan,
          operasional_kas: Array.isArray(parsed.operasional_kas)
            ? parsed.operasional_kas
            : seed.operasional_kas,
          shu_meta: {
            ...seed.shu_meta,
            ...(parsed.shu_meta || {}),
          },
        };
      }
    }
  } catch (error) {
    console.warn('Gagal memuat localStorage, memulihkan data seed:', error);
  }
  return seed;
}

export function savePersistedState(state: AppStoreState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const payload: AppStoreState = {
      currentUser: state.currentUser,
      saldoAwalKas: state.saldoAwalKas,
      hargaEmasPerGram: state.hargaEmasPerGram,
      selectedReceiptTxId: state.selectedReceiptTxId,
      selectedMemberHistoryId: state.selectedMemberHistoryId,
      users: state.users,
      anggota: state.anggota,
      simpanan: state.simpanan,
      tabungan: state.tabungan,
      pinjaman: state.pinjaman,
      angsuran: state.angsuran,
      arisan: state.arisan,
      peserta_arisan: state.peserta_arisan,
      pembayaran_arisan: state.pembayaran_arisan,
      pencairan_arisan: state.pencairan_arisan,
      tabungan_emas: state.tabungan_emas,
      operasional_kas: state.operasional_kas,
      shu_meta: state.shu_meta,
    };
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('Gagal menyimpan ke localStorage:', error);
  }
}

export function recalculateTabunganSnapshots(
  tabunganList: TabunganTransaction[],
  anggotaId: number
): TabunganTransaction[] {
  let running = 0;
  return tabunganList.map((t) => {
    if (Number(t.anggota_id) !== Number(anggotaId)) return t;
    running += t.jenis_transaksi === 'Setoran' ? Number(t.nominal) : -Number(t.nominal);
    return {
      ...t,
      sisa_saldo: running,
    };
  });
}

export function recalculateEmasSnapshots(
  emasList: TabunganEmasTransaction[],
  anggotaId: number
): TabunganEmasTransaction[] {
  let running = 0;
  return emasList.map((t) => {
    if (Number(t.anggota_id) !== Number(anggotaId)) return t;
    running = Number(
      (
        running +
        (t.jenis_transaksi === 'Setoran' ? Number(t.gram_emas) : -Number(t.gram_emas))
      ).toFixed(4)
    );
    return {
      ...t,
      total_saldo_emas: running,
    };
  });
}

export function recalculatePinjamanAndAngsuran(
  pinjamanList: PinjamanContract[],
  angsuranList: AngsuranTransaction[],
  pinjamanId: number
): {
  updatedPinjaman: PinjamanContract[];
  updatedAngsuran: AngsuranTransaction[];
} {
  const targetLoan = pinjamanList.find((p) => Number(p.id) === Number(pinjamanId));
  if (!targetLoan) {
    return { updatedPinjaman: pinjamanList, updatedAngsuran: angsuranList };
  }

  let runningPrincipal = Number(targetLoan.nominal_pinjaman);
  let seq = 0;

  const updatedAngsuran = angsuranList.map((a) => {
    if (Number(a.pinjaman_id) !== Number(pinjamanId)) return a;
    seq += 1;
    runningPrincipal = Math.max(0, runningPrincipal - Number(a.nominal_pokok));
    return {
      ...a,
      angsuran_ke: seq,
      sisa_saldo_pinjaman: runningPrincipal,
    };
  });

  const updatedPinjaman = pinjamanList.map((p) => {
    if (Number(p.id) !== Number(pinjamanId)) return p;
    const nextStatus: LoanStatus =
      runningPrincipal === 0
        ? 'Lunas'
        : p.status === 'Lunas'
          ? 'Aktif'
          : p.status;
    return {
      ...p,
      sisa_saldo_pokok: runningPrincipal,
      status: nextStatus,
    };
  });

  return { updatedPinjaman, updatedAngsuran };
}
