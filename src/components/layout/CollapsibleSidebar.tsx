import React from 'react';
import {
  Award,
  BookOpenCheck,
  Coins,
  FileSpreadsheet,
  HandCoins,
  Landmark,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Printer,
  Search,
  Shield,
  Users,
  Wallet,
} from 'lucide-react';
import { NAV_ITEMS } from '../../config/navigation';
import { ModuleRouteId } from '../../types';
import { useAppStore } from '../../store/useAppStore';

const ICON_MAP: Record<ModuleRouteId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  anggota: Users,
  riwayat: Search,
  simpanan: Landmark,
  tabungan: Wallet,
  pinjaman: HandCoins,
  arisan: Award,
  emas: Coins,
  bukukas: BookOpenCheck,
  shu: PieChart,
  kwitansi: Printer,
  laporan: FileSpreadsheet,
  pengguna: Shield,
};

export const CollapsibleSidebar: React.FC = () => {
  const currentUser = useAppStore((s) => s.currentUser);
  const currentPage = useAppStore((s) => s.currentPage);
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const navigateTo = useAppStore((s) => s.navigateTo);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setLoginModalOpen = useAppStore((s) => s.setLoginModalOpen);

  const role = currentUser.role;
  const isKetua = role === 'Ketua';

  const allowedItems = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const groups = allowedItems.reduce<Record<string, typeof allowedItems>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <aside
      className={`sidebar-transition print:hidden ${
        sidebarCollapsed ? 'w-[76px]' : 'w-[264px]'
      } bg-surface border-r border-sage/20 flex flex-col shrink-0 select-none z-30 h-screen sticky top-0 self-start overflow-hidden`}
    >
      <div
        className={`h-20 shrink-0 flex items-center border-b border-sage/15 ${
          sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!sidebarCollapsed && (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center font-extrabold text-lg shrink-0 shadow-sm">
              KM
            </div>
            <div className="whitespace-nowrap">
              <p className="font-extrabold text-sm text-forest leading-tight">Maju Bersama</p>
              <p className="text-[11px] font-semibold text-sage-dark">Perum CD Bethesda</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          title="Lipat / Buka Navigasi"
          className="w-9 h-9 rounded-full bg-subtle hover:bg-gold/40 text-forest flex items-center justify-center shrink-0 transition"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 min-h-0 p-3 space-y-1 overflow-y-auto">
        {Object.entries(groups).map(([groupName, items]) => (
          <div key={groupName} className="pt-2 pb-1">
            {!sidebarCollapsed && (
              <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-sage-dark mb-1">
                {groupName}
              </p>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = currentPage === item.id;
                const IconComponent = ICON_MAP[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    title={item.label}
                    className={`w-full flex items-center ${
                      sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                    } py-2.5 rounded-full text-xs font-bold transition ${
                      isActive
                        ? 'bg-forest text-gold shadow-sm'
                        : 'text-ink hover:bg-subtle hover:text-forest'
                    }`}
                  >
                    <IconComponent
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-gold' : 'text-forest'}`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-3 border-t border-sage/15 bg-surface">
        <div
          className={`rounded-2xl bg-subtle flex items-center ${
            sidebarCollapsed ? 'justify-center p-2' : 'justify-between gap-2 p-2.5'
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-forest text-gold font-bold text-xs flex items-center justify-center shrink-0">
                {isKetua ? 'KT' : 'BD'}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-ink truncate">{currentUser.nama}</p>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gold text-forest inline-block">
                  {role}
                </span>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setLoginModalOpen(true)}
            title="Keluar / Ganti Akun (FR-02)"
            className="w-8 h-8 rounded-full hover:bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
