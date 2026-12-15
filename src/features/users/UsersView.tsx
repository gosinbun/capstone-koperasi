import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Pencil, Trash2, UserPlus, X } from 'lucide-react';
import { User } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { StubExtendedService } from '../../services/stubExtendedService';
import { sortNewestFirst } from '../../utils/formatters';
import { UserFormDrawer } from './UserFormDrawer';

export const UsersView: React.FC = () => {
  const users = useAppStore((s) => s.users);
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<User | null>(null);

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

  const handleConfirmDelete = async () => {
    if (!confirmDeleteUser) return;
    const res = await StubExtendedService.deleteUser(confirmDeleteUser.id);
    setConfirmDeleteUser(null);
    if (!res.success) {
      showToast('Penghapusan Ditolak', res.message, 'error');
      return;
    }
    showToast('Akun Dihapus', res.message, 'success');
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Daftar Akun Pengurus Koperasi
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setDrawerOpen(true);
          }}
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
            {sortNewestFirst(
              users,
              (u) => u.created_at,
              (u) => u.id
            ).map((u) => {
              const isSelf = u.id === currentUser.id;
              const sameRoleUsers = users.filter((item) => item.role === u.role);
              const activeSameRoleUsers = sameRoleUsers.filter((item) => item.status === 'Aktif');
              const isLastRoleGuard =
                sameRoleUsers.length <= 1 ||
                (u.status === 'Aktif' && activeSameRoleUsers.length <= 1);
              const deleteDisabled = isSelf || isLastRoleGuard;
              const deleteReason = isSelf
                ? 'Akun yang sedang login tidak dapat dihapus'
                : isLastRoleGuard
                  ? `Minimal harus tersisa 1 akun ${u.role} aktif`
                  : `Hapus akun ${u.nama}`;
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
                  <td className="py-3.5 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser(u);
                          setDrawerOpen(true);
                        }}
                        className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] inline-flex items-center gap-1 transition"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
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
                      <button
                        type="button"
                        disabled={deleteDisabled}
                        onClick={() => setConfirmDeleteUser(u)}
                        title={deleteReason}
                        className="px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-700 hover:text-surface disabled:opacity-35 disabled:hover:bg-rose-50 disabled:hover:text-rose-700 text-rose-700 font-bold text-[11px] inline-flex items-center gap-1 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <UserFormDrawer
        isOpen={drawerOpen}
        editingUser={editingUser}
        onClose={() => {
          setDrawerOpen(false);
          setEditingUser(null);
        }}
      />

      {confirmDeleteUser &&
        createPortal(
          <div
            onClick={() => setConfirmDeleteUser(null)}
            className="fixed inset-0 z-[80] bg-ink/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface w-full max-w-md rounded-3xl p-6 shadow-float border border-rose-200 fade-in space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-base text-ink">Hapus Akun Pengurus?</h4>
                    <p className="text-xs text-muted mt-0.5">
                      Tindakan ini akan menghapus akun dari daftar pengurus.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteUser(null)}
                  className="w-8 h-8 rounded-full bg-subtle hover:bg-rose-100 text-ink hover:text-rose-700 flex items-center justify-center transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-subtle space-y-1 text-xs">
                <p className="font-extrabold text-sm text-forest">{confirmDeleteUser.nama}</p>
                <p className="font-mono text-muted">
                  Username: <strong className="text-ink">{confirmDeleteUser.username}</strong> •
                  Peran: <strong className="text-forest">{confirmDeleteUser.role}</strong>
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteUser(null)}
                  className="px-4 py-2 rounded-full bg-subtle hover:bg-cream text-ink text-xs font-bold transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDelete()}
                  className="px-5 py-2 rounded-full bg-rose-700 hover:bg-rose-800 text-surface text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Ya, Hapus Akun</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
