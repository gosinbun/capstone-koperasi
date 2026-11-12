import React, { useState } from 'react';
import { ArisanType } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';

interface ArisanGroupDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArisanGroupDrawer: React.FC<ArisanGroupDrawerProps> = ({ isOpen, onClose }) => {
  const arisan = useAppStore((s) => s.arisan);
  const anggota = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);

  const [mode, setMode] = useState<'group' | 'peserta'>('peserta');
  const [targetGroupId, setTargetGroupId] = useState<number>(arisan[0]?.id || 1);
  const [targetAnggotaId, setTargetAnggotaId] = useState<number>(1);

  const [namaKelompok, setNamaKelompok] = useState('Arisan Warga Blok C-D Gelombang V');
  const [jenisArisan, setJenisArisan] = useState<ArisanType>('Reguler');
  const [tanggalUndian, setTanggalUndian] = useState('2026-04-25');
  const [nominalIuran, setNominalIuran] = useState(250000);
  const [potonganArisan, setPotonganArisan] = useState(25000);

  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const handleSave = async () => {
    if (mode === 'peserta') {
      const res = await StubExtendedService.addPesertaArisan({
        arisan_id: Number(targetGroupId),
        anggota_id: Number(targetAnggotaId),
      });
      if (!res.success) {
        showToast('Gagal Menambah Peserta', res.message, 'error');
        return;
      }
      showToast('Peserta Arisan Terdaftar', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubExtendedService.createArisanGroup({
      nama_kelompok: namaKelompok,
      jenis_arisan: jenisArisan,
      tanggal_pengundian: tanggalUndian,
      nominal_iuran: Number(nominalIuran) || 200000,
      potongan_arisan: Number(potonganArisan) || 0,
    });
    showToast('Kelompok Arisan Dibuat', res.message, 'success');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag="Manajemen Kelompok & Peserta"
      title="Kelola Kelompok / Peserta Arisan"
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
            className="px-6 py-2.5 rounded-full bg-forest text-gold text-xs font-bold"
          >
            Simpan Data Arisan
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-subtle">
          <button
            type="button"
            onClick={() => setMode('peserta')}
            className={`py-2 rounded-full font-bold transition ${
              mode === 'peserta' ? 'bg-forest text-gold' : 'text-ink'
            }`}
          >
            + Daftarkan Peserta
          </button>
          <button
            type="button"
            onClick={() => setMode('group')}
            className={`py-2 rounded-full font-bold transition ${
              mode === 'group' ? 'bg-forest text-gold' : 'text-ink'
            }`}
          >
            + Kelompok Baru
          </button>
        </div>

        {mode === 'peserta' ? (
          <>
            <div>
              <label className="font-bold text-forest uppercase block mb-1">
                Pilih Kelompok Arisan
              </label>
              <select
                value={targetGroupId}
                onChange={(e) => setTargetGroupId(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
              >
                {arisan.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nama_kelompok} ({g.jenis_arisan})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-forest uppercase block mb-1">
                Pilih Anggota Aktif
              </label>
              <select
                value={targetAnggotaId}
                onChange={(e) => setTargetAnggotaId(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
              >
                {activeMembers.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nomor_anggota} — {a.nama_anggota}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="font-bold text-forest uppercase block mb-1">Nama Kelompok</label>
              <input
                type="text"
                value={namaKelompok}
                onChange={(e) => setNamaKelompok(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-semibold text-ink"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-forest uppercase block mb-1">Jenis Arisan</label>
                <select
                  value={jenisArisan}
                  onChange={(e) => setJenisArisan(e.target.value as ArisanType)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
                >
                  <option value="Reguler">Reguler</option>
                  <option value="Emas">Emas</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-forest uppercase block mb-1">
                  Jadwal Undian
                </label>
                <input
                  type="date"
                  value={tanggalUndian}
                  onChange={(e) => setTanggalUndian(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono text-ink"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-forest uppercase block mb-1">
                  Nominal Iuran (Rp)
                </label>
                <input
                  type="number"
                  value={nominalIuran}
                  onChange={(e) => setNominalIuran(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
                />
              </div>
              <div>
                <label className="font-bold text-forest uppercase block mb-1">
                  Potongan Admin (Rp)
                </label>
                <input
                  type="number"
                  value={potonganArisan}
                  onChange={(e) => setPotonganArisan(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono text-ink"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </SlideOverDrawer>
  );
};
