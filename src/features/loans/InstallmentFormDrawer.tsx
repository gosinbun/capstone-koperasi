import React, { useEffect, useState } from 'react';
import { AngsuranTransaction } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';
import { StubCorrectionService } from '../../services/stubCorrectionService';
import { calculateInstallmentRecommendation } from '../../services/calculationEngine';
import { formatRp, getTodayDateISO } from '../../utils/formatters';

interface InstallmentFormDrawerProps {
  isOpen: boolean;
  editingTx: AngsuranTransaction | null;
  onClose: () => void;
}

export const InstallmentFormDrawer: React.FC<InstallmentFormDrawerProps> = ({
  isOpen,
  editingTx,
  onClose,
}) => {
  const pinjaman = useAppStore((s) => s.pinjaman);
  const angsuran = useAppStore((s) => s.angsuran);
  const anggota = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);

  const activeLoans = pinjaman.filter((p) => p.status !== 'Lunas');

  const [pinjamanId, setPinjamanId] = useState<number>(1);
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [pokok, setPokok] = useState<number>(1000000);
  const [bunga, setBunga] = useState<number>(60000);
  const [denda, setDenda] = useState<number>(0);
  const [reason, setReason] = useState<string>('Koreksi nominal angsuran pinjaman');

  const applyContractDefaults = (loanId: number) => {
    const contract = pinjaman.find((p) => p.id === loanId);
    if (!contract) return;
    const existingCount = angsuran.filter((a) => a.pinjaman_id === loanId).length;
    const rec = calculateInstallmentRecommendation(contract, existingCount);
    setPokok(rec.recommendedPokok);
    setBunga(rec.recommendedBunga);
    setDenda(contract.status === 'Menunggak' ? 15000 : 0);
  };

  useEffect(() => {
    if (editingTx) {
      setPinjamanId(editingTx.pinjaman_id);
      setTanggal(editingTx.tanggal_bayar);
      setPokok(editingTx.nominal_pokok);
      setBunga(editingTx.nominal_bunga);
      setDenda(editingTx.denda);
      setReason('Koreksi nominal angsuran pinjaman');
    } else {
      const firstId = activeLoans[0]?.id || 1;
      setPinjamanId(firstId);
      setTanggal(getTodayDateISO());
      applyContractDefaults(firstId);
    }
  }, [editingTx, isOpen]);

  const handleLoanSelect = (loanId: number) => {
    setPinjamanId(loanId);
    applyContractDefaults(loanId);
  };

  const getMemberName = (anggotaId: number) =>
    anggota.find((a) => a.id === anggotaId)?.nama_anggota || '-';

  const handleSave = async () => {
    if (editingTx) {
      const res = await StubCorrectionService.koreksiAngsuran({
        id: editingTx.id,
        nominal_pokok: Number(pokok) || 0,
        nominal_bunga: Number(bunga) || 0,
        denda: Number(denda) || 0,
        reason,
      });
      if (!res.success) {
        showToast('Koreksi Angsuran Gagal', res.message, 'error');
        return;
      }
      showToast('Koreksi Angsuran Berhasil', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubApiService.createAngsuran({
      pinjaman_id: Number(pinjamanId),
      tanggal_bayar: tanggal,
      nominal_pokok: Number(pokok) || 0,
      nominal_bunga: Number(bunga) || 0,
      denda: Number(denda) || 0,
    });
    if (!res.success) {
      showToast('Gagal Menyimpan Angsuran', res.message, 'error');
      return;
    }
    showToast('Angsuran Berhasil Dicatat', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingTx ? 'Koreksi Angsuran (US-10)' : 'Amortisasi Kredit'}
      title={
        editingTx
          ? `Koreksi Angsuran: ${editingTx.id}`
          : 'Catat Pembayaran Angsuran Pinjaman'
      }
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-subtle text-ink text-xs font-bold"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold transition"
          >
            {editingTx ? 'Simpan Koreksi Angsuran' : 'Simpan Angsuran'}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Pilih Kontrak Pinjaman Aktif
          </label>
          <select
            value={pinjamanId}
            disabled={!!editingTx}
            onChange={(e) => handleLoanSelect(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface disabled:bg-subtle"
          >
            {(editingTx ? pinjaman : activeLoans).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nomor_pinjaman} — {getMemberName(p.anggota_id)} ({p.jenis_pinjaman} • Sisa:{' '}
                {formatRp(p.sisa_saldo_pokok)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">Tanggal Bayar</label>
          <input
            type="date"
            value={tanggal}
            disabled={!!editingTx}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink disabled:bg-subtle"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Angsuran Pokok (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={pokok}
              onChange={(e) => setPokok(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Jasa Bunga (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={bunga}
              onChange={(e) => setBunga(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Denda Keterlambatan (Rp)
          </label>
          <input
            type="number"
            min={0}
            value={denda}
            onChange={(e) => setDenda(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div className="p-3.5 rounded-2xl bg-subtle flex items-center justify-between">
          <span className="font-bold text-muted">Total Kas Masuk Angsuran:</span>
          <span className="font-mono font-extrabold text-sm text-forest num-strict">
            {formatRp((Number(pokok) || 0) + (Number(bunga) || 0) + (Number(denda) || 0))}
          </span>
        </div>

        {editingTx && (
          <div className="p-3.5 rounded-2xl bg-cream/70 border border-gold">
            <label className="font-extrabold text-forest uppercase block mb-1">
              Alasan Koreksi (US-10)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border border-forest/30 bg-surface font-semibold text-ink"
            />
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
};
