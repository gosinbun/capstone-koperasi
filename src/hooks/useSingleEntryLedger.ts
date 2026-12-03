import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { selectDashboardSummary } from '../store/selectors/ledgerSelectors';

export function useSingleEntryLedger() {
  const saldoAwalKas = useAppStore((s) => s.saldoAwalKas);
  const anggota = useAppStore((s) => s.anggota);
  const simpanan = useAppStore((s) => s.simpanan);
  const tabungan = useAppStore((s) => s.tabungan);
  const pinjaman = useAppStore((s) => s.pinjaman);
  const angsuran = useAppStore((s) => s.angsuran);
  const arisan = useAppStore((s) => s.arisan);
  const peserta_arisan = useAppStore((s) => s.peserta_arisan);
  const pembayaran_arisan = useAppStore((s) => s.pembayaran_arisan);
  const pencairan_arisan = useAppStore((s) => s.pencairan_arisan);
  const tabungan_emas = useAppStore((s) => s.tabungan_emas);
  const operasional_kas = useAppStore((s) => s.operasional_kas);
  const shu_meta = useAppStore((s) => s.shu_meta);
  const currentUser = useAppStore((s) => s.currentUser);
  const hargaEmasPerGram = useAppStore((s) => s.hargaEmasPerGram);
  const selectedReceiptTxId = useAppStore((s) => s.selectedReceiptTxId);
  const selectedMemberHistoryId = useAppStore((s) => s.selectedMemberHistoryId);
  const users = useAppStore((s) => s.users);

  return useMemo(
    () =>
      selectDashboardSummary({
        currentUser,
        saldoAwalKas,
        hargaEmasPerGram,
        selectedReceiptTxId,
        selectedMemberHistoryId,
        users,
        anggota,
        simpanan,
        tabungan,
        pinjaman,
        angsuran,
        arisan,
        peserta_arisan,
        pembayaran_arisan,
        pencairan_arisan,
        tabungan_emas,
        operasional_kas,
        shu_meta,
      }),
    [
      currentUser,
      saldoAwalKas,
      hargaEmasPerGram,
      selectedReceiptTxId,
      selectedMemberHistoryId,
      users,
      anggota,
      simpanan,
      tabungan,
      pinjaman,
      angsuran,
      arisan,
      peserta_arisan,
      pembayaran_arisan,
      pencairan_arisan,
      tabungan_emas,
      operasional_kas,
      shu_meta,
    ]
  );
}
