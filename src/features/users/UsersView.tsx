import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { UserFormDrawer } from './UserFormDrawer';

export const UsersView: React.FC = () => {
  const users = useAppStore((s) => s.users);
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleToggleStatus = async (userId: number) => {
    const res = await StubExtendedService.toggleUserStatus(userId);
    if (!res.success) {
      showToast('Aksi Ditolak', res.message, 'error');
      return;
    }
    showToast(
      'Status Akun Diperbarui',
      `Akun ${res.data?.username} kini berstatus ${res.data?.status}.`,
      'success'
    );
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Daftar Akun Pengurus Koperasi (Tabel Users)
          </h3>
          <p className="text-xs text-muted">
            Pemisahan otoritas tegas antara Bendahara (Operasional) dan Ketua (Executive
            Monitoring).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Akun Pengurus</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3 px-3">ID</th>
              <th className="py-3 px-3">Username</th>
              <th className="py-3 px-3">Nama Pengurus</th>
              <th className="py-3 px-3">Role / Hak Akses</th>
              <th className="py-3 px-3">Status Akun</th>
              <th className="py-3 px-3">Dibuat Pada</th>
              <th className="py-3 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              return (
                <tr key={u.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3 font-mono font-bold">#{u.id}</td>
                  <td className="py-3.5 px-3 font-mono font-bold text-forest">{u.username}</td>
                  <td className="py-3.5 px-3 font-bold text-ink">{u.nama}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-3 py-1 rounded-full font-extrabold text-[11px] ${
                        u.role === 'Bendahara'
                          ? 'bg-forest text-gold'
                          : 'bg-cream text-forest'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        u.status === 'Aktif'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-muted">{u.created_at}</td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleToggleStatus(u.id)}
                      className="px-3 py-1 rounded-full bg-subtle hover:bg-gold disabled:opacity-40 text-forest font-bold text-[11px] transition"
                    >
                      {isSelf
                        ? 'Sedang Aktif'
                        : u.status === 'Aktif'
                          ? 'Nonaktifkan'
                          : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <UserFormDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
};
