import React from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const UIStateBanner: React.FC = () => {
  const uiStateMode = useAppStore((s) => s.uiStateMode);
  const setUIStateMode = useAppStore((s) => s.setUIStateMode);

  if (uiStateMode === 'normal') return null;

  return (
    <div className="px-6 lg:px-8 pt-6 print:hidden">
      {uiStateMode === 'loading' && (
        <div className="bg-surface rounded-3xl p-6 border border-sage/30 shadow-ambient space-y-4 fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-cream text-forest">
              Simulasi UI State: Loading Skeleton
            </span>
            <button
              type="button"
              onClick={() => setUIStateMode('normal')}
              className="text-xs font-bold text-forest underline"
            >
              Kembali ke Live Data
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            <div className="h-32 rounded-2xl bg-sage/20" />
            <div className="h-32 rounded-2xl bg-sage/20" />
            <div className="h-32 rounded-2xl bg-sage/20" />
          </div>
        </div>
      )}

      {uiStateMode === 'empty' && (
        <div className="bg-surface rounded-3xl p-8 border border-sage/30 shadow-ambient text-center fade-in">
          <div className="w-14 h-14 rounded-2xl bg-cream text-forest flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-7 h-7" />
          </div>
          <h4 className="font-extrabold text-base text-forest">
            Simulasi Empty State (Belum Ada Transaksi Tercatat)
          </h4>
          <p className="text-xs text-muted max-w-md mx-auto mt-1">
            State ini ditampilkan ketika modul koperasi belum memiliki entri pada periode yang
            dipilih.
          </p>
          <button
            type="button"
            onClick={() => setUIStateMode('normal')}
            className="mt-4 px-5 py-2 rounded-full bg-forest text-gold text-xs font-bold"
          >
            Tampilkan Kembali Data Simulasi
          </button>
        </div>
      )}

      {uiStateMode === 'error' && (
        <div className="bg-rose-50 rounded-3xl p-5 border-2 border-rose-300 flex items-center justify-between gap-4 fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-700 text-surface flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-rose-900">
                Simulasi Error / Guardrail Validasi Sistem (NFR-03)
              </h4>
              <p className="text-xs text-rose-800">
                Contoh penolakan sistem: Penarikan melebihi sisa saldo berjalan atau pengajuan
                pinjaman bagi anggota berstatus Menunggak.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUIStateMode('normal')}
            className="px-4 py-2 rounded-full bg-rose-800 text-surface text-xs font-bold shrink-0"
          >
            Tutup Simulasi
          </button>
        </div>
      )}
    </div>
  );
};
