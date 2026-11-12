import React, { useEffect, useState } from 'react';
import { PembayaranArisan } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { StubCorrectionService } from '../../services/stubCorrectionService';
import { formatRp, getTodayDateISO } from '../../utils/formatters';

interface ArisanPaymentDrawerProps {
  isOpen: boolean;
  editingTx: PembayaranArisan | null;
  onClose: () => void;
}

export const ArisanPaymentDrawer: React.FC<ArisanPaymentDrawerProps> = ({
  isOpen,
  editingTx,
  onClose,
}) => {
  const arisan = useAppStore((s) => s.arisan);
  const pesertaArisan = useAppStore((s) => s.peserta_arisan);
  const anggota = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);

  const [groupId, setGroupId] = useState<number>(1);
  const [pesertaId, setPesertaId] = useState<number>(1);
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [nominal, setNominal] = useState<number>(200000);
  const [reason, setReason] = useState<string>('Koreksi nominal setoran iuran arisan');

  const groupParticipants = pesertaArisan.filter((p) => Number(p.arisan_id) === Number(groupId));

  const syncGroupSelection = (nextGroupId: number) => {
    setGroupId(nextGroupId);
    const group = arisan.find((g) => g.id === nextGroupId);
    if (group) setNominal(group.nominal_iuran);
    const firstPeserta = pesertaArisan.find((p) => p.arisan_id === nextGroupId);
    if (firstPeserta) setPesertaId(firstPeserta.id);
  };

  useEffect(() => {
    if (editingTx) {
      setGroupId(editingTx.arisan_id);
      setPesertaId(editingTx.peserta_arisan_id);
      setTanggal(editingTx.tanggal_bayar);
      setNominal(editingTx.nominal_pembayaran);
      setReason('Koreksi nominal setoran iuran arisan');
    } else {
      const initialGid = arisan[0]?.id || 1;
      syncGroupSelection(initialGid);
      setTanggal(getTodayDateISO());
    }
  }, [editingTx, isOpen]);

  const getMemberLabel = (anggotaId: number) => {
    const m = anggota.find((a) => a.id === anggotaId);
    return m ? `${m.nomor_anggota} — ${m.nama_anggota}` : '-';
  };

  const handleSave = async () => {
    if (editingTx) {
      const res = await StubCorrectionService.koreksiPembayaranArisan({
        id: editingTx.id,
        nominal_pembayaran: Number(nominal) || 0,
        reason,
      });
      if (!res.success) {
        showToast('Koreksi Gagal', res.message, 'error');
        return;
      }
      showToast('Koreksi Iuran Arisan Tersimpan', res.message, 'success');
      onClose();
      return;
    }

    const selectedPeserta = pesertaArisan.find((p) => p.id === Number(pesertaId));
    if (!selectedPeserta) {
      showToast('Peserta Tidak Valid', 'Pilih peserta yang terdaftar pada kelompok ini.', 'error');
      return;
    }

    const res = await StubExtendedService.createPembayaranArisan({
      arisan_id: Number(groupId),
      peserta_arisan_id: selectedPeserta.id,
      anggota_id: selectedPeserta.anggota_id,
      tanggal_bayar: tanggal,
      nominal_pembayaran: Number(nominal) || 0,
    });
    if (!res.success) {
      showToast('Gagal Menyimpan Iuran', res.message, 'error');
      return;
    }
    showToast('Iuran Arisan Tersimpan', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingTx ? 'Koreksi Iuran Arisan (US-10)' : 'Iuran Arisan Warga'}
      title={
        editingTx
          ? `Koreksi Iuran: ${editingTx.id}`
          : 'Catat Pembayaran Iuran Arisan (US-06)'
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
            Simpan Iuran Arisan
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Pilih Kelompok Arisan
          </label>
          <select
            value={groupId}
            disabled={!!editingTx}
            onChange={(e) => syncGroupSelection(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface disabled:bg-subtle"
          >
            {arisan.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nama_kelompok} ({g.jenis_arisan} — {formatRp(g.nominal_iuran)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Pilih Peserta Terdaftar
          </label>
          <select
            value={pesertaId}
            disabled={!!editingTx}
            onChange={(e) => setPesertaId(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface disabled:bg-subtle"
          >
            {groupParticipants.map((ps) => (
              <option key={ps.id} value={ps.id}>
                {getMemberLabel(ps.anggota_id)} ({ps.status})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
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
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Nominal Pembayaran (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={nominal}
              onChange={(e) => setNominal(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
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
