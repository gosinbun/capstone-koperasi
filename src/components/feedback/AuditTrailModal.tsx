import React from 'react';
import { History, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const AuditTrailModal: React.FC = () => {
  const auditModal = useAppStore((s) => s.auditModal);
  const closeAuditModal = useAppStore((s) => s.closeAuditModal);

  if (!auditModal.isOpen || !auditModal.koreksiInfo) return null;

  const { txId, moduleName, koreksiInfo } = auditModal;

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface w-full max-w-lg rounded-3xl p-6 shadow-float border border-gold fade-in">
        <div className="flex items-center justify-between pb-4 border-b border-sage/20">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-cream text-forest flex items-center justify-center font-bold">
              <History className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-extrabold text-base text-forest">
                Jejak Audit Koreksi Transaksi (US-10)
              </h4>
              <p className="text-xs text-muted">
                Perbandingan nilai sebelum & sesudah koreksi oleh Bendahara
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuditModal}
            className="w-8 h-8 rounded-full bg-subtle flex items-center justify-center text-ink hover:bg-rose-100 hover:text-rose-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 space-y-3 text-sm">
          <div className="p-3.5 rounded-2xl bg-subtle flex items-center justify-between">
            <span className="text-xs font-bold text-muted">ID Referensi Transaksi</span>
            <span className="font-mono font-bold text-xs text-forest">
              {txId} ({moduleName})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
              <p className="text-[10px] font-extrabold uppercase text-rose-700">
                Nilai Sebelum Koreksi
              </p>
              <p className="font-mono font-bold text-sm text-rose-900 mt-1 num-strict">
                {koreksiInfo.old_summary}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-extrabold uppercase text-emerald-700">
                Nilai Sesudah Koreksi (Aktif)
              </p>
              <p className="font-mono font-bold text-sm text-emerald-900 mt-1 num-strict">
                {koreksiInfo.new_summary}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cream/60 border border-gold">
            <p className="text-xs font-bold text-forest">Alasan Koreksi Bendahara:</p>
            <p className="text-xs text-ink mt-0.5">
              "{koreksiInfo.reason || 'Perbaikan salah ketik nominal transaksi bulanan'}"
            </p>
            <p className="text-[11px] text-muted mt-2">
              Waktu Koreksi:{' '}
              <span className="font-mono font-semibold">{koreksiInfo.timestamp}</span>
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-sage/20 flex justify-end">
          <button
            type="button"
            onClick={closeAuditModal}
            className="px-5 py-2 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold transition"
          >
            Tutup Riwayat
          </button>
        </div>
      </div>
    </div>
  );
};
