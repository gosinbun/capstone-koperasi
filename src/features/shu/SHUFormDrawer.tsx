import React, { useEffect, useState } from 'react';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';

interface SHUFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SHUFormDrawer: React.FC<SHUFormDrawerProps> = ({ isOpen, onClose }) => {
  const shuMeta = useAppStore((s) => s.shu_meta);
  const showToast = useAppStore((s) => s.showToast);

  const [labaTahunLalu, setLabaTahunLalu] = useState(shuMeta.laba_tahun_lalu);
  const [labaBerjalan, setLabaBerjalan] = useState(shuMeta.laba_rugi_berjalan);
  const [persenModal, setPersenModal] = useState(shuMeta.persen_pemupukan_modal);
  const [tanggalPembagian, setTanggalPembagian] = useState(shuMeta.tanggal_pembagian);

  useEffect(() => {
    if (isOpen) {
      setLabaTahunLalu(shuMeta.laba_tahun_lalu);
      setLabaBerjalan(shuMeta.laba_rugi_berjalan);
      setPersenModal(shuMeta.persen_pemupukan_modal);
      setTanggalPembagian(shuMeta.tanggal_pembagian);
    }
  }, [isOpen, shuMeta]);

  const handleSave = async () => {
    const res = await StubExtendedService.updateSHUMeta({
      laba_tahun_lalu: Number(labaTahunLalu) || 0,
      laba_rugi_berjalan: Number(labaBerjalan) || 0,
      persen_pemupukan_modal: Math.min(80, Math.max(0, Number(persenModal) || 25)),
      tanggal_pembagian: tanggalPembagian,
    });
    showToast('Alokasi SHU Diperbarui', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag="Parameter RAT"
      title="Pengaturan Laba & Alokasi SHU (US-08)"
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
            Hitung Ulang Alokasi SHU
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Laba Ditahan Tahun Lalu (Rp)
          </label>
          <input
            type="number"
            min={0}
            value={labaTahunLalu}
            onChange={(e) => setLabaTahunLalu(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            SHU / Laba Bersih Berjalan (Rp)
          </label>
          <input
            type="number"
            min={0}
            value={labaBerjalan}
            onChange={(e) => setLabaBerjalan(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Porsi Pemupukan Modal (%)
            </label>
            <input
              type="number"
              min={0}
              max={80}
              value={persenModal}
              onChange={(e) => setPersenModal(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Jadwal Pembagian
            </label>
            <input
              type="date"
              value={tanggalPembagian}
              onChange={(e) => setTanggalPembagian(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
};
