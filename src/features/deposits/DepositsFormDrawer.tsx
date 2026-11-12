import React, { useEffect, useState } from 'react';
import { DepositType, TabunganTransaction } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';
import { StubCorrectionService } from '../../services/stubCorrectionService';
import { getMemberTabunganBalance } from '../../services/calculationEngine';
import { formatRp, getTodayDateISO } from '../../utils/formatters';

interface DepositsFormDrawerProps {
  isOpen: boolean;
  editingTx: TabunganTransaction | null;
  onClose: () => void;
}

export const DepositsFormDrawer: React.FC<DepositsFormDrawerProps> = ({
  isOpen,
  editingTx,
  onClose,
}) => {
  const anggota = useAppStore((s) => s.anggota);
  const tabungan = useAppStore((s) => s.tabungan);
  const showToast = useAppStore((s) => s.showToast);

  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const [anggotaId, setAnggotaId] = useState<number>(1);
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [jenis, setJenis] = useState<DepositType>('Setoran');
  const [nominal, setNominal] = useState<number>(500000);
  const [reason, setReason] = useState<string>('Koreksi input nominal tabungan harian');

  useEffect(() => {
    if (editingTx) {
      setAnggotaId(editingTx.anggota_id);
      setTanggal(editingTx.tanggal_transaksi);
      setJenis(editingTx.jenis_transaksi);
      setNominal(editingTx.nominal);
      setReason('Koreksi input nominal tabungan harian');
    } else {
      setAnggotaId(activeMembers[0]?.id || 1);
      setTanggal(getTodayDateISO());
      setJenis('Setoran');
      setNominal(500000);
    }
  }, [editingTx, isOpen]);

  const currentMemberBal = getMemberTabunganBalance(tabungan, anggotaId);

  const handleSave = async () => {
    if (editingTx) {
      const res = await StubCorrectionService.koreksiTabungan({
        id: editingTx.id,
        jenis_transaksi: jenis,
        nominal: Number(nominal) || 0,
        reason,
      });
      if (!res.success) {
        showToast('Koreksi Ditolak (US-04)', res.message, 'error');
        return;
      }
      showToast('Koreksi Tabungan Berhasil', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubApiService.createTabungan({
      anggota_id: Number(anggotaId),
      tanggal_transaksi: tanggal,
      jenis_transaksi: jenis,
      nominal: Number(nominal) || 0,
    });
    if (!res.success) {
      showToast('Penarikan Diblokir (US-04)', res.message, 'error');
      return;
    }
    showToast('Mutasi Tabungan Tersimpan', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingTx ? 'Koreksi Mutasi Tabungan' : 'Single-Entry Tabungan'}
      title={
        editingTx
          ? `Koreksi Tabungan: ${editingTx.id}`
          : 'Catat Setoran / Penarikan Tabungan (US-04)'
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
            Proses Mutasi Tabungan
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Pilih Anggota Aktif
            </label>
            <select
              value={anggotaId}
              disabled={!!editingTx}
              onChange={(e) => setAnggotaId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface disabled:bg-subtle"
            >
              {activeMembers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nomor_anggota} — {a.nama_anggota}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Tanggal Transaksi
            </label>
            <input
              type="date"
              value={tanggal}
              disabled={!!editingTx}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink disabled:bg-subtle"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-subtle flex items-center justify-between">
          <span className="font-bold text-muted">Saldo Tabungan Tersedia Saat Ini:</span>
          <span className="font-mono font-extrabold text-sm text-forest num-strict">
            {formatRp(currentMemberBal)}
          </span>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">Jenis Transaksi</label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as DepositType)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
          >
            <option value="Setoran">Setoran Kas Masuk</option>
            <option value="Penarikan">Penarikan (Withdrawal)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Nominal Transaksi (Rp)
          </label>
          <input
            type="number"
            min={0}
            value={nominal}
            onChange={(e) => setNominal(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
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
