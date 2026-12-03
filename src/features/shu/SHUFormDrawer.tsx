import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { deriveFinancialStatements } from '../../services/financialReportEngine';
import { formatRp } from '../../utils/formatters';

interface SHUFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SHUFormDrawer: React.FC<SHUFormDrawerProps> = ({ isOpen, onClose }) => {
  const storeState = useAppStore();
  const shuMeta = storeState.shu_meta;
  const showToast = storeState.showToast;

  const [labaTahunLalu, setLabaTahunLalu] = useState(shuMeta.laba_tahun_lalu);
  const [labaBerjalan, setLabaBerjalan] = useState(shuMeta.laba_rugi_berjalan);
  const [pctModal, setPctModal] = useState(shuMeta.persen_pemupukan_modal);
  const [pctAnggota, setPctAnggota] = useState(shuMeta.persen_shu_anggota);
  const [pctAdm, setPctAdm] = useState(shuMeta.persen_administrasi);
  const [pctPengurus, setPctPengurus] = useState(shuMeta.persen_jasa_pengurus);
  const [pctPengawas, setPctPengawas] = useState(shuMeta.persen_jasa_pengawas);
  const [pctPjp, setPctPjp] = useState(shuMeta.persen_jasa_pinjaman);
  const [pctPendiri, setPctPendiri] = useState(shuMeta.persen_jasa_pendiri);
  const [tanggalPembagian, setTanggalPembagian] = useState(shuMeta.tanggal_pembagian);

  useEffect(() => {
    if (isOpen) {
      setLabaTahunLalu(shuMeta.laba_tahun_lalu);
      setLabaBerjalan(shuMeta.laba_rugi_berjalan);
      setPctModal(shuMeta.persen_pemupukan_modal);
      setPctAnggota(shuMeta.persen_shu_anggota);
      setPctAdm(shuMeta.persen_administrasi);
      setPctPengurus(shuMeta.persen_jasa_pengurus);
      setPctPengawas(shuMeta.persen_jasa_pengawas);
      setPctPjp(shuMeta.persen_jasa_pinjaman);
      setPctPendiri(shuMeta.persen_jasa_pendiri);
      setTanggalPembagian(shuMeta.tanggal_pembagian);
    }
  }, [isOpen, shuMeta]);

  const totalPct =
    Number(pctModal) +
    Number(pctAnggota) +
    Number(pctAdm) +
    Number(pctPengurus) +
    Number(pctPengawas) +
    Number(pctPjp) +
    Number(pctPendiri);

  const handlePullIncomeProfit = () => {
    const { incomeStatement } = deriveFinancialStatements(storeState, shuMeta.tahun_buku);
    const pulled = Math.max(0, incomeStatement.labaBersih);
    setLabaBerjalan(pulled);
    showToast(
      'Laba Bersih Ditarik Otomatis',
      `Menggunakan Laba Bersih Laporan Laba/Rugi ${shuMeta.tahun_buku}: ${formatRp(pulled)}.`,
      'success'
    );
  };

  const handleSave = async () => {
    if (totalPct !== 100) {
      showToast(
        'Total Persentase Belum 100%',
        `Jumlah 7 pos saat ini ${totalPct}%. Mohon sesuaikan agar tepat 100%.`,
        'error'
      );
      return;
    }
    const res = await StubExtendedService.updateSHUMeta({
      laba_tahun_lalu: Number(labaTahunLalu) || 0,
      laba_rugi_berjalan: Number(labaBerjalan) || 0,
      persen_pemupukan_modal: Number(pctModal) || 0,
      persen_shu_anggota: Number(pctAnggota) || 0,
      persen_administrasi: Number(pctAdm) || 0,
      persen_jasa_pengurus: Number(pctPengurus) || 0,
      persen_jasa_pengawas: Number(pctPengawas) || 0,
      persen_jasa_pinjaman: Number(pctPjp) || 0,
      persen_jasa_pendiri: Number(pctPendiri) || 0,
      tanggal_pembagian: tanggalPembagian,
    });
    showToast('Alokasi SHU Diperbarui', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag="Parameter 7 Pos RAT"
      title="Pengaturan Laba & Alokasi SHU (US-08)"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-full bg-subtle text-ink text-xs font-bold">
            Batal
          </button>
          <button type="button" onClick={handleSave} className="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold transition">
            Hitung Ulang Alokasi SHU
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Laba Tahun Lalu (Rp)</label>
            <input type="number" min={0} value={labaTahunLalu} onChange={(e) => setLabaTahunLalu(Number(e.target.value))} className="w-full px-3 py-2 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Jadwal Pembagian</label>
            <input type="date" value={tanggalPembagian} onChange={(e) => setTanggalPembagian(e.target.value)} className="w-full px-3 py-2 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-bold text-forest uppercase">Laba / SHU Dibagi (Rp)</label>
            <button type="button" onClick={handlePullIncomeProfit} className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline">
              <Sparkles className="w-3 h-3" />
              <span>Ambil dari Laba/Rugi</span>
            </button>
          </div>
          <input type="number" min={0} value={labaBerjalan} onChange={(e) => setLabaBerjalan(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink" />
        </div>

        <div className="p-3.5 rounded-2xl bg-subtle space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-forest uppercase text-[11px]">Proporsi 7 Pos SHU (%)</span>
            <span className={`font-mono font-extrabold text-xs ${totalPct === 100 ? 'text-emerald-700' : 'text-rose-700'}`}>
              Total: {totalPct}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div><label className="text-[11px] font-bold text-muted">Pemupukan Modal</label><input type="number" min={0} max={100} value={pctModal} onChange={(e) => setPctModal(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div><label className="text-[11px] font-bold text-muted">SHU Anggota</label><input type="number" min={0} max={100} value={pctAnggota} onChange={(e) => setPctAnggota(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div><label className="text-[11px] font-bold text-muted">Administrasi</label><input type="number" min={0} max={100} value={pctAdm} onChange={(e) => setPctAdm(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div><label className="text-[11px] font-bold text-muted">Jasa Pengurus</label><input type="number" min={0} max={100} value={pctPengurus} onChange={(e) => setPctPengurus(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div><label className="text-[11px] font-bold text-muted">Jasa Pengawas</label><input type="number" min={0} max={100} value={pctPengawas} onChange={(e) => setPctPengawas(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div><label className="text-[11px] font-bold text-muted">Jasa Pinjaman (PJP)</label><input type="number" min={0} max={100} value={pctPjp} onChange={(e) => setPctPjp(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
            <div className="col-span-2"><label className="text-[11px] font-bold text-muted">Jasa Pendiri</label><input type="number" min={0} max={100} value={pctPendiri} onChange={(e) => setPctPendiri(Number(e.target.value))} className="w-full px-3 py-1.5 rounded-xl border border-sage/30 bg-surface font-mono font-bold" /></div>
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
};
