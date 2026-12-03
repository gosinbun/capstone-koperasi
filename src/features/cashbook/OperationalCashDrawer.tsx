import React, { useEffect, useState } from 'react';
import { OperationalCategory, PaymentMethod } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { getTodayDateISO } from '../../utils/formatters';

interface OperationalCashDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OperationalCashDrawer: React.FC<OperationalCashDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const showToast = useAppStore((s) => s.showToast);

  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [kategori, setKategori] = useState<OperationalCategory>('Biaya Umum & Admin');
  const [metode, setMetode] = useState<PaymentMethod>('Tunai');
  const [keterangan, setKeterangan] = useState<string>('');
  const [nominal, setNominal] = useState<number>(50000);

  useEffect(() => {
    if (isOpen) {
      setTanggal(getTodayDateISO());
      setKategori('Biaya Umum & Admin');
      setMetode('Tunai');
      setKeterangan('');
      setNominal(50000);
    }
  }, [isOpen]);

  const handleSave = async () => {
    const res = await StubExtendedService.createOperasionalKas({
      tanggal,
      kategori,
      keterangan,
      nominal: Number(nominal) || 0,
      metode_bayar: metode,
    });
    if (!res.success) {
      showToast('Gagal Mencatat Operasional', res.message, 'error');
      return;
    }
    showToast('Transaksi Operasional Tercatat', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag="Kas Operasional Non-Anggota"
      title="Catat Biaya Umum, Kas Bon, atau Pendapatan Lain"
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
            Simpan ke Buku Kas
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Metode Kas</label>
            <div className="grid grid-cols-2 gap-1.5 bg-subtle p-1 rounded-2xl">
              {(['Tunai', 'Transfer Bank'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetode(m)}
                  className={`py-2 rounded-xl text-[11px] font-bold transition ${
                    metode === m ? 'bg-forest text-gold' : 'text-ink hover:bg-surface'
                  }`}
                >
                  {m === 'Transfer Bank' ? 'Bank' : 'Tunai'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">Kategori Transaksi</label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value as OperationalCategory)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
          >
            <option value="Biaya Umum & Admin">Biaya Umum & Admin (Rapat, ATK, Admin Bank)</option>
            <option value="Kas Bon">Kas Bon Koperasi (Seragam, Kegiatan, dll.)</option>
            <option value="Biaya Arisan Emas">Biaya Arisan Emas Bulanan</option>
            <option value="Pendapatan Lain-lain">Pendapatan Lain-lain (Kas Masuk)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">Uraian / Keterangan</label>
          <input
            type="text"
            placeholder="Contoh: Konsumsi rapat pengurus / Kertas print nota"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-semibold text-ink"
          />
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">Nominal (Rp)</label>
          <input
            type="number"
            min={0}
            value={nominal}
            onChange={(e) => setNominal(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div className="p-3.5 rounded-2xl bg-cream/65 border border-gold text-forest text-[11px] font-semibold">
          Transaksi ini otomatis tercatat di <strong>Buku Kas Bulanan</strong> dan langsung masuk ke{' '}
          <strong>Laporan Laba/Rugi & Neraca RAT</strong> tanpa input ulang.
        </div>
      </div>
    </SlideOverDrawer>
  );
};
