import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { DepositType, TabunganEmasTransaction } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { StubCorrectionService } from '../../services/stubCorrectionService';
import { calculateGoldGram, getMemberEmasBalance } from '../../services/calculationEngine';
import { formatGram, getTodayDateISO } from '../../utils/formatters';

interface GoldFormDrawerProps {
  isOpen: boolean;
  editingTx: TabunganEmasTransaction | null;
  onClose: () => void;
}

export const GoldFormDrawer: React.FC<GoldFormDrawerProps> = ({
  isOpen,
  editingTx,
  onClose,
}) => {
  const anggota = useAppStore((s) => s.anggota);
  const tabunganEmas = useAppStore((s) => s.tabungan_emas);
  const hargaEmasPerGram = useAppStore((s) => s.hargaEmasPerGram);
  const goldPriceStatus = useAppStore((s) => s.goldPriceStatus);
  const refreshLiveGoldPrice = useAppStore((s) => s.refreshLiveGoldPrice);
  const showToast = useAppStore((s) => s.showToast);

  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const [anggotaId, setAnggotaId] = useState<number>(2);
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [jenis, setJenis] = useState<DepositType>('Setoran');
  const [harga, setHarga] = useState<number>(hargaEmasPerGram);
  const [rupiah, setRupiah] = useState<number>(1350000);
  const [reason, setReason] = useState<string>('Koreksi nominal konversi tabungan emas');

  useEffect(() => {
    if (editingTx) {
      setAnggotaId(editingTx.anggota_id);
      setTanggal(editingTx.tanggal_transaksi);
      setJenis(editingTx.jenis_transaksi);
      setHarga(editingTx.harga_emas_saat_transaksi);
      setRupiah(editingTx.nilai_konversi_rupiah);
      setReason('Koreksi nominal konversi tabungan emas');
    } else {
      setAnggotaId(activeMembers[1]?.id || activeMembers[0]?.id || 1);
      setTanggal(getTodayDateISO());
      setJenis('Setoran');
      setHarga(hargaEmasPerGram);
      setRupiah(hargaEmasPerGram);
    }
  }, [editingTx, isOpen, hargaEmasPerGram]);

  const equivalentGram = calculateGoldGram(Number(rupiah) || 0, Number(harga) || hargaEmasPerGram);
  const currentEmasBal = getMemberEmasBalance(tabunganEmas, anggotaId);

  const handleSave = async () => {
    if (editingTx) {
      const res = await StubCorrectionService.koreksiTabunganEmas({
        id: editingTx.id,
        jenis_transaksi: jenis,
        harga_emas_saat_transaksi: Number(harga) || hargaEmasPerGram,
        nilai_konversi_rupiah: Number(rupiah) || 0,
        reason,
      });
      if (!res.success) {
        showToast('Koreksi Emas Ditolak', res.message, 'error');
        return;
      }
      showToast('Koreksi Emas Berhasil', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubExtendedService.createTabunganEmas({
      anggota_id: Number(anggotaId),
      tanggal_transaksi: tanggal,
      jenis_transaksi: jenis,
      harga_emas_saat_transaksi: Number(harga) || hargaEmasPerGram,
      nilai_konversi_rupiah: Number(rupiah) || 0,
    });
    if (!res.success) {
      showToast('Saldo Emas Tidak Cukup', res.message, 'error');
      return;
    }
    showToast('Tabungan Emas Tercatat', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingTx ? 'Koreksi Emas (US-10)' : 'Konversi Mulia (US-07)'}
      title={
        editingTx
          ? `Koreksi Tabungan Emas: ${editingTx.id}`
          : 'Catat Transaksi Tabungan Emas'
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
            Simpan Transaksi Emas
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Pilih Anggota</label>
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
          <span className="font-bold text-muted">Saldo Emas Anggota Saat Ini:</span>
          <span className="font-mono font-extrabold text-sm text-forest num-strict">
            {formatGram(currentEmasBal)}
          </span>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Jenis Transaksi Emas
          </label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as DepositType)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
          >
            <option value="Setoran">Setoran (Beli / Tabung Emas)</option>
            <option value="Penarikan">Penarikan (Buyback / Cairkan)</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-bold text-forest uppercase block">
              Harga Emas Saat Transaksi (Rp / Gram)
            </label>
            <button
              type="button"
              disabled={goldPriceStatus === 'loading'}
              onClick={() => void refreshLiveGoldPrice(true)}
              className="text-[11px] font-bold text-forest hover:underline flex items-center gap-1 disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3 h-3 ${goldPriceStatus === 'loading' ? 'animate-spin' : ''}`}
              />
              <span>Ambil Harga Live</span>
            </button>
          </div>
          <input
            type="number"
            min={1}
            value={harga}
            onChange={(e) => setHarga(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Nilai Konversi (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={rupiah}
              onChange={(e) => setRupiah(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Ekuivalen Gram (4 Desimal)
            </label>
            <input
              type="text"
              readOnly
              value={equivalentGram.toFixed(4)}
              className="w-full px-4 py-2.5 rounded-2xl border border-gold bg-cream/60 font-mono font-extrabold text-forest num-strict"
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
