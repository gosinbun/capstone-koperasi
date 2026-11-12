import React, { useEffect, useState } from 'react';
import { LoanType } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';
import { calculateLoanDisbursement } from '../../services/calculationEngine';
import { formatRp, getTodayDateISO } from '../../utils/formatters';
import { APP_CONFIG } from '../../config/constants';

interface LoanFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoanFormDrawer: React.FC<LoanFormDrawerProps> = ({ isOpen, onClose }) => {
  const anggota = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);

  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const [anggotaId, setAnggotaId] = useState<number>(1);
  const [jenis, setJenis] = useState<LoanType>('Reguler');
  const [tanggal, setTanggal] = useState<string>(getTodayDateISO());
  const [tenor, setTenor] = useState<number>(6);
  const [nominal, setNominal] = useState<number>(5000000);
  const [bunga, setBunga] = useState<number>(APP_CONFIG.DEFAULT_LOAN_INTEREST_FLAT);

  useEffect(() => {
    if (isOpen) {
      setAnggotaId(activeMembers[0]?.id || 1);
      setJenis('Reguler');
      setTanggal(getTodayDateISO());
      setTenor(6);
      setNominal(5000000);
      setBunga(APP_CONFIG.DEFAULT_LOAN_INTEREST_FLAT);
    }
  }, [isOpen]);

  const handleJenisChange = (nextJenis: LoanType) => {
    setJenis(nextJenis);
    setBunga(
      nextJenis === 'Sebrakan'
        ? APP_CONFIG.DEFAULT_SEBRAKAN_INTEREST
        : APP_CONFIG.DEFAULT_LOAN_INTEREST_FLAT
    );
    if (nextJenis === 'Sebrakan' && tenor > 3) {
      setTenor(3);
    }
  };

  const calc = calculateLoanDisbursement(nominal, tenor, jenis, bunga);

  const handleSave = async () => {
    const res = await StubApiService.createPinjaman({
      anggota_id: Number(anggotaId),
      jenis_pinjaman: jenis,
      tanggal_pinjam: tanggal,
      nominal_pinjaman: Number(nominal) || 0,
      tenor_bulan: Number(tenor) || 1,
      bunga_pinjaman: Number(bunga) || 1.0,
      potongan_administrasi: calc.potonganAdministrasi,
    });
    if (!res.success) {
      showToast('Pengajuan Ditolak Sistem (US-05)', res.message, 'error');
      return;
    }
    showToast('Pinjaman Dicairkan', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag="Pencairan Kredit Koperasi"
      title="Form Pengajuan & Pencairan Pinjaman (US-05)"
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
            Validasi & Cairkan Pinjaman
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Pilih Anggota Peminjam
            </label>
            <select
              value={anggotaId}
              onChange={(e) => setAnggotaId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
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
              Tanggal Pencairan
            </label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Jenis Pinjaman</label>
            <select
              value={jenis}
              onChange={(e) => handleJenisChange(e.target.value as LoanType)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
            >
              <option value="Reguler">Reguler (Cicilan Pokok+Bunga)</option>
              <option value="Sebrakan">Sebrakan (Pokok Akhir Tenor)</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Tenor (Bulan)</label>
            <input
              type="number"
              min={1}
              max={36}
              value={tenor}
              onChange={(e) => setTenor(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Nominal Pokok Pinjaman (Rp)
          </label>
          <input
            type="number"
            min={0}
            value={nominal}
            onChange={(e) => setNominal(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Bunga Flat (% / Bulan)
            </label>
            <input
              type="number"
              step="0.1"
              value={bunga}
              onChange={(e) => setBunga(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Potongan Admin Otomatis (1%)
            </label>
            <input
              type="text"
              readOnly
              value={formatRp(calc.potonganAdministrasi)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 bg-subtle font-mono font-bold text-forest num-strict"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-cream/65 border border-gold space-y-1">
          <div className="flex justify-between">
            <span className="text-forest font-semibold">Dana Bersih Diterima Anggota:</span>
            <strong className="font-mono text-forest num-strict">
              {formatRp(calc.danaBersihCair)}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-forest font-semibold">Estimasi Jasa Bunga / Bulan:</span>
            <strong className="font-mono text-forest num-strict">
              {formatRp(calc.estimasiBungaBulanan)}
            </strong>
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
};
