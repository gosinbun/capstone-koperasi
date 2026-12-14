import React, { useState } from 'react';
import { Repeat, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { UIStateMode } from '../../types';
import { APP_CONFIG } from '../../config/constants';

export const FloatingDemoToolbar: React.FC = () => {
  const currentUser = useAppStore((s) => s.currentUser);
  const uiStateMode = useAppStore((s) => s.uiStateMode);
  const quickSwitchRole = useAppStore((s) => s.quickSwitchRole);
  const setUIStateMode = useAppStore((s) => s.setUIStateMode);
  const resetDemoDatabase = useAppStore((s) => s.resetDemoDatabase);
  const [isHovered, setIsHovered] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  if (!APP_CONFIG.ENABLE_FLOATING_DEMO_TOOLBAR) return null;

  const isKetua = currentUser.role === 'Ketua';
  const isExpanded = isHovered || isSelectOpen;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`fixed bottom-4 right-4 z-40 print:hidden bg-forest text-surface border-2 border-gold rounded-full shadow-float flex items-center max-w-[calc(100vw-2rem)] transition-all duration-300 ease-out ${
        isExpanded ? 'pl-4 pr-1 gap-2' : 'px-0 gap-0 hover:scale-105'
      }`}
    >
      <div
        className={`grid transition-[grid-template-columns,opacity] duration-300 ease-out ${
          isExpanded
            ? 'grid-cols-[1fr] opacity-100'
            : 'grid-cols-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden flex items-center gap-2.5 whitespace-nowrap text-xs py-1">
          <div className="flex items-center gap-1.5 pr-2 border-r border-sage/40">
            <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
            <span className="font-extrabold text-gold uppercase tracking-wider text-[11px]">
              Demo Panel:
            </span>
          </div>

          <button
            type="button"
            onClick={quickSwitchRole}
            className="px-3 py-1.5 rounded-full bg-gold hover:bg-cream text-forest font-extrabold transition flex items-center gap-1.5"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{isKetua ? 'Switch ke Bendahara' : 'Switch ke Ketua'}</span>
          </button>

          <select
            value={uiStateMode}
            onFocus={() => setIsSelectOpen(true)}
            onBlur={() => setIsSelectOpen(false)}
            onChange={(e) => {
              setUIStateMode(e.target.value as UIStateMode);
              setIsSelectOpen(false);
            }}
            className="select-dark px-2.5 py-1.5 rounded-full bg-forest-light text-cream font-semibold border border-gold/40 focus:outline-none text-[11px]"
          >
            <option value="normal">Tampilan: Normal</option>
            <option value="loading">Tampilan: Memuat Data</option>
            <option value="empty">Tampilan: Data Kosong</option>
            <option value="error">Tampilan: Peringatan Error</option>
          </select>

          <button
            type="button"
            onClick={resetDemoDatabase}
            title="Kembalikan seluruh data ke kondisi awal"
            className="px-3 py-1.5 rounded-full bg-rose-700 hover:bg-rose-600 text-surface font-bold transition flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsHovered((prev) => !prev)}
        title="Demo Panel (Arahkan kursor untuk membuka)"
        aria-label="Demo Panel"
        aria-expanded={isExpanded}
        className="relative w-11 h-11 shrink-0 rounded-full text-gold flex items-center justify-center transition-transform duration-300"
      >
        <SlidersHorizontal
          className={`w-5 h-5 transition-transform duration-300 ${
            isExpanded ? 'rotate-90 scale-90' : 'rotate-0 scale-100'
          }`}
        />
        <span
          className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-gold border border-forest transition-all duration-300 ${
            isExpanded ? 'opacity-0 scale-0' : 'opacity-100 scale-100 animate-pulse'
          }`}
        />
      </button>
    </div>
  );
};
