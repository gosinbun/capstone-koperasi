import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Search, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useDebounce } from '../../hooks/useDebounce';
import { maskNIK } from '../../utils/formatters';
import { Anggota } from '../../types';
import { MemberFormDrawer } from './MemberFormDrawer';

export const MembersView: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const revealedNIKs = useAppStore((s) => s.revealedNIKs);
  const toggleRevealNIK = useAppStore((s) => s.toggleRevealNIK);
  const selectMemberHistory = useAppStore((s) => s.selectMemberHistory);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 150);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Anggota | null>(null);

  const filtered = anggota.filter(
    (a) =>
      a.nama_anggota.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      a.nomor_anggota.toLowerCase().includes(debouncedQuery.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingMember(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (member: Anggota) => {
    setEditingMember(member);
    setDrawerOpen(true);
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-4 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau Nomor Anggota (misal: KMB-2024-001)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-subtle border border-sage/30 text-xs font-semibold text-ink focus:outline-none focus:border-forest"
            />
          </div>
          <span className="px-3 py-1.5 rounded-full bg-cream text-forest font-bold text-xs flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>UU PDP: NIK Disensor Default</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Anggota Baru</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3.5 px-3">Nomor Anggota</th>
              <th className="py-3.5 px-3">Nama Lengkap</th>
              <th className="py-3.5 px-3">NIK (UU PDP Protected)</th>
              <th className="py-3.5 px-3">Alamat & Telepon</th>
              <th className="py-3.5 px-3">Tgl Gabung</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {filtered?.length > 0 ? (
              filtered.map((a) => {
                const isRevealed = !!revealedNIKs[a.id];
                return (
                  <tr key={a.id} className="hover:bg-subtle/60 transition">
                    <td className="py-3.5 px-3 font-mono font-bold text-forest">
                      {a.nomor_anggota}
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-ink">{a.nama_anggota}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold px-2.5 py-1 rounded-lg bg-subtle text-ink">
                          {maskNIK(a.nik, isRevealed)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRevealNIK(a.id)}
                          className="w-7 h-7 rounded-full hover:bg-gold/50 text-forest flex items-center justify-center transition"
                          title="Tampilkan / Sembunyikan NIK"
                        >
                          {isRevealed ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-ink">{a.alamat}</p>
                      <p className="font-mono text-[11px] text-muted">{a.nomor_telepon}</p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-muted">{a.tanggal_bergabung}</td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-3 py-1 rounded-full font-bold text-[11px] ${
                          a.status === 'Aktif'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => selectMemberHistory(a.id)}
                        className="px-3 py-1.5 rounded-full bg-subtle hover:bg-gold text-forest font-bold text-[11px] transition"
                      >
                        Riwayat 360°
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(a)}
                        className="px-3 py-1.5 rounded-full bg-forest hover:bg-forest-hover text-gold font-bold text-[11px] transition"
                      >
                        Ubah
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted font-semibold">
                  Tidak ada anggota yang cocok dengan kata kunci pencarian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <MemberFormDrawer
        isOpen={drawerOpen}
        editingMember={editingMember}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
