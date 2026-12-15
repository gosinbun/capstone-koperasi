import React, { useEffect, useState } from 'react';
import { User, UserRole } from '../../types';
import { SlideOverDrawer } from '../../components/layout/SlideOverDrawer';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';

interface UserFormDrawerProps {
  isOpen: boolean;
  editingUser: User | null;
  onClose: () => void;
}

export const UserFormDrawer: React.FC<UserFormDrawerProps> = ({
  isOpen,
  editingUser,
  onClose,
}) => {
  const showToast = useAppStore((s) => s.showToast);

  const [username, setUsername] = useState('');
  const [nama, setNama] = useState('');
  const [role, setRole] = useState<UserRole>('Bendahara');

  useEffect(() => {
    if (!isOpen) return;
    if (editingUser) {
      setUsername(editingUser.username);
      setNama(editingUser.nama);
      setRole(editingUser.role);
    } else {
      setUsername('');
      setNama('');
      setRole('Bendahara');
    }
  }, [isOpen, editingUser]);

  const handleSave = async () => {
    if (editingUser) {
      const res = await StubExtendedService.updateUser({
        id: editingUser.id,
        username,
        nama,
        role,
      });
      if (!res.success) {
        showToast('Perubahan Ditolak', res.message, 'error');
        return;
      }
      showToast('Akun Pengurus Diperbarui', res.message, 'success');
      onClose();
      return;
    }

    const res = await StubExtendedService.createUser({
      username,
      nama,
      role,
    });
    if (!res.success) {
      showToast('Data Belum Lengkap / Konflik', res.message, 'error');
      return;
    }
    showToast('Akun Pengurus Ditambahkan', res.message, 'success');
    setUsername('');
    setNama('');
    onClose();
  };

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      tag={editingUser ? 'Edit Akun Pengurus' : 'Akun Pengurus'}
      title={editingUser ? `Edit Pengurus: ${editingUser.nama}` : 'Tambah Akun Pengurus Baru'}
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
            {editingUser ? 'Simpan Perubahan' : 'Simpan Akun'}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-forest uppercase block mb-1">Username Login</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="contoh: ketua_periode2"
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-mono font-bold text-ink"
          />
        </div>
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Nama Lengkap Pengurus
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama lengkap & gelar"
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-semibold text-ink"
          />
        </div>
        <div>
          <label className="font-bold text-forest uppercase block mb-1">
            Peran / Hak Akses
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
          >
            <option value="Bendahara">Bendahara (Akses Penuh)</option>
            <option value="Ketua">Ketua (Hanya Lihat)</option>
          </select>
        </div>
      </div>
    </SlideOverDrawer>
  );
};
