import { AppStoreState, BukuKasEntry } from '../../types';
import { deriveBukuKasLedger } from '../../services/singleEntryEngine';
import {
  getMemberAllFundBalance,
  getMemberEmasBalance,
  getSimpananRowTotal,
} from '../../services/calculationEngine';

export function selectBukuKasLedger(state: AppStoreState): BukuKasEntry[] {
  return deriveBukuKasLedger(state);
}

export function selectDashboardSummary(state: AppStoreState) {
  const ledger = deriveBukuKasLedger(state);
  const posisiKasAkhir = ledger.length
    ? ledger[ledger.length - 1].saldo_berjalan
    : state.saldoAwalKas;

  const totalSimpanan = state.simpanan.reduce((acc, s) => acc + getSimpananRowTotal(s), 0);
  const totalTabungan = state.anggota.reduce(
    (acc, a) => acc + getMemberAllFundBalance(state.tabungan, state.simpanan, a.id, 'Tabungan Bulanan'),
    0
  );
  const totalPiutangPokok = state.pinjaman
    .filter((p) => p.status !== 'Lunas')
    .reduce((acc, p) => acc + Number(p.sisa_saldo_pokok), 0);
  const totalEmasGram = state.anggota.reduce(
    (acc, a) => acc + getMemberEmasBalance(state.tabungan_emas, a.id),
    0
  );
  const anggotaAktif = state.anggota.filter((a) => a.status === 'Aktif').length;
  const totalJasaBungaDenda = state.angsuran.reduce(
    (acc, a) => acc + Number(a.nominal_bunga) + Number(a.denda),
    0
  );

  return {
    ledger,
    posisiKasAkhir,
    totalSimpanan,
    totalTabungan,
    totalPiutangPokok,
    totalEmasGram: Number(totalEmasGram.toFixed(4)),
    anggotaAktif,
    totalJasaBungaDenda,
  };
}
