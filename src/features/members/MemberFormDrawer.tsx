import React, { useEffect, useState } from 'react';
import { Anggota, MemberStatus } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';
import { generateEntityId } from '../../utils/formatters';

interface MemberFormDrawerProps {
  isOpen: boolean;
  editingMember: Anggota | null;
  onClose: () => void;
}

export const MemberFormDrawer: React.FC<MemberFormDrawerProps> = ({
  isOpen,
  editingMember,
  onClose,
}) => {
  const anggotaList = useAppStore((s) => s.anggota);
  const showToast = useAppStore((s) => s.showToast);

  const [nomorAnggota, setNomorAnggota] = useState('');
  const [namaAnggota, setNamaAnggota] = useState('');
  const [nik, setNik] = useState('');
  const [alamat, setAlamat] = useState('');
  const [nomorTelepon, setNomorTelepon] = useState('');
  const [status, setStatus] = useState<MemberStatus>('Aktif');

  useEffect(() => {
    if (editingMember) {
      setNomorAnggota(editingMember.nomor_anggota);
      setNamaAnggota(editingMember.nama_anggota);
      setNik(editingMember.nik);
      setAlamat(editingMember.alamat);
      setNomorTelepon(editingMember.nomor_telepon);
      setStatus(editingMember.status);
    } else {
      setNomorAnggota(
        generateEntityId(
          'KMB-2026',
          anggotaList.map((a) => a.nomor_anggota)
        )
      );
      setNamaAnggota('');
      setNik('3404011505800009');
      setAlamat('Perum CD Bethesda Blok E No. 07');
      setNomorTelepon('081234567899');
      setStatus('Aktif');
    }
  }, [editingMember, anggotaList, isOpen]);

  const handleSave = async () => {
    const res = await StubApiService.saveAnggota({
      id: editingMember?.id,
      nomor_anggota: nomorAnggota,
      nama_anggota: namaAnggota,
      nik,
      alamat,
      nomor_telepon: nomorTelepon,
      status,
    });
    if (!res.success) {
      showToast('Validasi Gagal', res.message, 'error');
      return;
    }
    showToast(
      editingMember ? 'Data Anggota Diperbarui' : 'Anggota Baru Tersimpan',
      res.message,
      'success'
    );
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingMember ? 'Ubah Master Data' : 'Master Anggota Baru'}
      title={
        editingMember
          ? `Edit Anggota: ${editingMember.nama_anggota}`
          : 'Tambah Anggota Koperasi (US-02)'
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
            Simpan Data Anggota
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Nomor Anggota (Unik - BR-01)
          </label>
          <input
            type="text"
            value={nomorAnggota}
            onChange={(e) => setNomorAnggota(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 bg-subtle font-mono font-bold text-ink"
          />
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Nama Lengkap Anggota
          </label>
          <input
            type="text"
            value={namaAnggota}
            onChange={(e) => setNamaAnggota(e.target.value)}
            placeholder="Contoh: Drs. Suryo Wibowo"
            required
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-semibold text-ink"
          />
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            NIK KTP (16 Digit - Dilindungi UU PDP)
          </label>
          <input
            type="text"
            maxLength={16}
            value={nik}
            onChange={(e) => setNik(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono text-ink"
          />
        </div>

        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Alamat Rumah (Perum CD Bethesda)
          </label>
          <input
            type="text"
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              No. Telepon / WA
            </label>
            <input
              type="text"
              value={nomorTelepon}
              onChange={(e) => setNomorTelepon(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono text-ink"
            />
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">
              Status Keanggotaan
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as MemberStatus)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
              <option value="Keluar">Keluar</option>
            </select>
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
};
