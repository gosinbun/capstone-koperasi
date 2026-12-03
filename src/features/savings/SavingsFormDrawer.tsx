import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PaymentMethod, SimpananTransaction } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';
import { StubCorrectionService } from '../../services/stubCorrectionService';
import { APP_CONFIG } from '../../config/constants';
import { formatRp, getTodayDateISO } from '../../utils/formatters';

interface SavingsFormDrawerProps {
  isOpen: boolean;
  editingTx: SimpananTransaction | null;
  onClose: () => void;
}

export const SavingsFormDrawer: React.FC<SavingsFormDrawerProps> = ({
  isOpen,
  editingTx,
  onClose,
}) => {
  const anggota = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);
  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const [anggotaId, setAnggotaId] = useState<number>(1);
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [metode, setMetode] = useState<PaymentMethod>('Tunai');
  const [pokok, setPokok] = useState<number>(0);
  const [wajib, setWajib] = useState<number>(APP_CONFIG.DEFAULT_SIMPANAN_WAJIB);
  const [sukarela, setSukarela] = useState<number>(500000);
  const [bunga, setBunga] = useState<number>(10000);
  const [sosial, setSosial] = useState<number>(APP_CONFIG.DEFAULT_IURAN_SOSIAL);
  const [berjangka, setBerjangka] = useState<number>(0);
  const [titipanIbu, setTitipanIbu] = useState<number>(0);
  const [showSpecialFunds, setShowSpecialFunds] = useState<boolean>(false);
  const [reason, setReason] = useState<string>('Koreksi nominal sesuai bukti transfer anggota');

  useEffect(() => {
    if (editingTx) {
      setAnggotaId(editingTx.anggota_id);
      setTanggal(editingTx.tanggal_transaksi);
      setMetode(editingTx.metode_bayar || 'Tunai');
      setPokok(editingTx.simpanan_pokok);
      setWajib(editingTx.simpanan_wajib);
      setSukarela(editingTx.simpanan_sukarela);
      setBunga(editingTx.bunga_simpanan_sukarela);
      setSosial(Number(editingTx.iuran_sosial || 0));
      setBerjangka(Number(editingTx.simpanan_berjangka || 0));
      setTitipanIbu(Number(editingTx.titipan_ibu_ibu || 0));
      setShowSpecialFunds(
        Number(editingTx.simpanan_berjangka || 0) > 0 || Number(editingTx.titipan_ibu_ibu || 0) > 0
      );
      setReason('Koreksi nominal sesuai bukti transfer anggota');
    } else {
      setAnggotaId(activeMembers[0]?.id || 1);
      setTanggal(getTodayDateISO());
      setMetode('Tunai');
      setPokok(0);
      setWajib(APP_CONFIG.DEFAULT_SIMPANAN_WAJIB);
      setSukarela(500000);
      setBunga(10000);
      setSosial(APP_CONFIG.DEFAULT_IURAN_SOSIAL);
      setBerjangka(0);
      setTitipanIbu(0);
      setShowSpecialFunds(false);
    }
  }, [editingTx, isOpen]);

  const totalPreview =
    (Number(pokok) || 0) +
    (Number(wajib) || 0) +
    (Number(sukarela) || 0) +
    (Number(bunga) || 0) +
    (Number(sosial) || 0) +
    (Number(berjangka) || 0) +
    (Number(titipanIbu) || 0);

  const handleSave = async () => {
    if (editingTx) {
      const res = await StubCorrectionService.koreksiSimpanan({
        id: editingTx.id,
        simpanan_pokok: Number(pokok) || 0,
        simpanan_wajib: Number(wajib) || 0,
        simpanan_sukarela: Number(sukarela) || 0,
        bunga_simpanan_sukarela: Number(bunga) || 0,
        iuran_sosial: Number(sosial) || 0,
        simpanan_berjangka: Number(berjangka) || 0,
        titipan_ibu_ibu: Number(titipanIbu) || 0,
        reason,
      });
      if (!res.success) {
        showToast('Koreksi Ditolak', res.message, 'error');
        return;
      }
      showToast('Koreksi Transaksi Tersimpan (US-10)', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubApiService.createSimpanan({
      anggota_id: Number(anggotaId),
      tanggal_transaksi: tanggal,
      simpanan_pokok: Number(pokok) || 0,
      simpanan_wajib: Number(wajib) || 0,
      simpanan_sukarela: Number(sukarela) || 0,
      bunga_simpanan_sukarela: Number(bunga) || 0,
      iuran_sosial: Number(sosial) || 0,
      simpanan_berjangka: Number(berjangka) || 0,
      titipan_ibu_ibu: Number(titipanIbu) || 0,
      metode_bayar: metode,
    });
    if (!res.success) {
      showToast('Simpanan Ditolak', res.message, 'error');
      return;
    }
    showToast('Simpanan Tercatat (Single-Entry)', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingTx ? 'Prosedur Koreksi Transaksi (US-10)' : 'Single-Entry Simpanan'}
      title={editingTx ? `Koreksi Simpanan: ${editingTx.id}` : 'Catat Setoran Simpanan & Sosial'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-full bg-subtle text-ink text-xs font-bold">
            Batal
          </button>
          <button type="button" onClick={handleSave} className="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold transition">
            {editingTx ? 'Simpan Koreksi & Perbarui Buku Kas' : 'Simpan Transaksi Single-Entry'}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Pilih Anggota Aktif</label>
            <select value={anggotaId} disabled={!!editingTx} onChange={(e) => setAnggotaId(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface disabled:bg-subtle">
              {activeMembers.map((a) => (
                <option key={a.id} value={a.id}>{a.nomor_anggota} — {a.nama_anggota}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Tanggal Transaksi</label>
            <input type="date" value={tanggal} disabled={!!editingTx} onChange={(e) => setTanggal(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink disabled:bg-subtle" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Simpanan Pokok (Rp)</label>
            <input type="number" min={0} value={pokok} onChange={(e) => setPokok(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Simpanan Wajib (Rp)</label>
            <input type="number" min={0} value={wajib} onChange={(e) => setWajib(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Simpanan Sukarela (Rp)</label>
            <input type="number" min={0} value={sukarela} onChange={(e) => setSukarela(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Bunga Sukarela (Rp)</label>
            <input type="number" min={0} value={bunga} onChange={(e) => setBunga(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Iuran Sosial (Rp)</label>
            <input type="number" min={0} value={sosial} onChange={(e) => setSosial(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Metode Bayar</label>
            <div className="grid grid-cols-2 gap-1 bg-subtle p-1 rounded-2xl">
              {(['Tunai', 'Transfer Bank'] as const).map((m) => (
                <button key={m} type="button" disabled={!!editingTx} onClick={() => setMetode(m)} className={`py-2 rounded-xl text-[11px] font-bold transition ${metode === m ? 'bg-forest text-gold' : 'text-ink'}`}>
                  {m === 'Transfer Bank' ? 'Bank' : 'Tunai'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-sage/30 overflow-hidden">
          <button type="button" onClick={() => setShowSpecialFunds((v) => !v)} className="w-full px-4 py-2.5 bg-subtle/70 flex items-center justify-between text-forest font-bold text-[11px]">
            <span>Pos Dana Khusus: Berjangka & Titipan Ibu-ibu (Opsional)</span>
            {showSpecialFunds ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showSpecialFunds && (
            <div className="p-3.5 grid grid-cols-2 gap-3 bg-surface">
              <div>
                <label className="font-bold text-forest uppercase block mb-1">Simp. Berjangka (Rp)</label>
                <input type="number" min={0} value={berjangka} onChange={(e) => setBerjangka(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-sage/40 font-mono font-bold text-ink" />
              </div>
              <div>
                <label className="font-bold text-forest uppercase block mb-1">Titipan Ibu-ibu (Rp)</label>
                <input type="number" min={0} value={titipanIbu} onChange={(e) => setTitipanIbu(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-sage/40 font-mono font-bold text-ink" />
              </div>
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-subtle flex items-center justify-between">
          <span className="font-bold text-muted">Total Setoran Masuk Buku Kas:</span>
          <span className="font-mono font-extrabold text-base text-forest num-strict">{formatRp(totalPreview)}</span>
        </div>

        {editingTx && (
          <div className="p-3.5 rounded-2xl bg-cream/70 border border-gold">
            <label className="font-extrabold text-forest uppercase block mb-1">Alasan Koreksi (US-10)</label>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} required className="w-full px-3 py-2 rounded-xl border border-forest/30 bg-surface font-semibold text-ink" />
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
};
