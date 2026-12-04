import React from 'react';
import { Calendar, PlusCircle, Search } from 'lucide-react';
import { NAV_ITEMS } from '../../config/navigation';
import { useAppStore } from '../../store/useAppStore';

interface AppHeaderProps {
  onQuickTransaction: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onQuickTransaction }) => {
  const currentPage = useAppStore((s) => s.currentPage);
  const currentUser = useAppStore((s) => s.currentUser);
  const tahunBuku = useAppStore((s) => s.shu_meta.tahun_buku);
  const navigateTo = useAppStore((s) => s.navigateTo);

  const navConfig = NAV_ITEMS.find((item) => item.id === currentPage) || NAV_ITEMS[0];
  const isKetua = currentUser.role === 'Ketua';

  return (
    <header className="h-20 px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-sage/15 bg-canvas/90 backdrop-blur-sm sticky top-0 z-20 print:hidden">
      <div className="min-w-0">
        <h2 className="text-xl lg:text-2xl font-extrabold text-forest tracking-tight truncate">
          {navConfig.title}
        </h2>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => navigateTo('riwayat')}
          className="hidden md:flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border border-sage/30 hover:border-forest text-xs font-semibold text-muted shadow-sm transition"
        >
          <Search className="w-4 h-4 text-forest" />
          <span>Cari Anggota & Riwayat (UC-06)...</span>
          <kbd className="px-2 py-0.5 text-[10px] rounded-full bg-subtle text-forest font-mono">
            Klik
          </kbd>
        </button>

        <div className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-sage/25 text-xs font-bold text-forest shadow-sm">
          <Calendar className="w-4 h-4 text-sage-dark" />
          <span>Tahun Buku {tahunBuku || 2024}</span>
        </div>

        {!isKetua && (
          <button
            type="button"
            onClick={onQuickTransaction}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Catat Transaksi Cepat</span>
          </button>
        )}
      </div>
    </header>
  );
};
