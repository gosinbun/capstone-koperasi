import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { CooperativeHealthReport, HealthSeverity } from '../../services/financialReportEngine';

interface CooperativeHealthCardProps {
  health: CooperativeHealthReport;
  onOpenReports: () => void;
}

const SEVERITY_STYLE: Record<HealthSeverity, { badge: string; label: string }> = {
  sehat: { badge: 'bg-emerald-100 text-emerald-800', label: 'SEHAT' },
  waspada: { badge: 'bg-amber-100 text-amber-800', label: 'WASPADA' },
  kritis: { badge: 'bg-rose-100 text-rose-800', label: 'PERLU TINDAKAN' },
};

export const CooperativeHealthCard: React.FC<CooperativeHealthCardProps> = ({
  health,
  onOpenReports,
}) => {
  const overall = SEVERITY_STYLE[health.overallStatus];
  const liq = SEVERITY_STYLE[health.liquidityStatus];
  const npl = SEVERITY_STYLE[health.nplStatus];

  return (
    <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-cream text-forest flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-ink">
              Indikator Kesehatan Koperasi (Early Warning Pulse)
            </h3>
            <p className="text-xs text-muted">
              Pemantauan otomatis likuiditas kas, kolektibilitas pinjaman, dan integritas Neraca.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${overall.badge}`}>
            Status Umum: {overall.label}
          </span>
          <button
            type="button"
            onClick={onOpenReports}
            className="px-3.5 py-1.5 rounded-full bg-subtle hover:bg-forest hover:text-gold text-forest text-xs font-bold transition"
          >
            Lihat Neraca →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-subtle flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-muted uppercase text-[10px]">1. Rasio Likuiditas Kas</p>
            <p className="font-mono font-extrabold text-xl text-forest num-strict mt-0.5">
              {health.liquidityRatioPercent}%
            </p>
            <p className="text-[11px] text-muted mt-0.5">Kas tersedia vs dana likuid anggota</p>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${liq.badge}`}>
            {liq.label}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-subtle flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-muted uppercase text-[10px]">
              2. Kolektibilitas Kredit (NPL)
            </p>
            <p className="font-mono font-extrabold text-xl text-forest num-strict mt-0.5">
              {health.nplRatioPercent}%
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              {health.arrearsCount} menunggak • {health.activeSebrakanCount} Sebrakan (maks 3 bln)
            </p>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${npl.badge}`}>
            {health.nplStatus === 'sehat' ? (
              <CheckCircle2 className="w-3.5 h-3.5 inline mr-0.5" />
            ) : health.nplStatus === 'waspada' ? (
              <AlertTriangle className="w-3.5 h-3.5 inline mr-0.5" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 inline mr-0.5" />
            )}
            {npl.label}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-subtle flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-muted uppercase text-[10px]">
              3. Integritas Pembukuan & Audit
            </p>
            <p className="font-extrabold text-base text-forest mt-1">
              {health.isBalanceSheetBalanced ? 'Neraca Seimbang ✓' : 'Perlu Cek Neraca'}
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              {health.correctedTxCount} transaksi berjejak audit koreksi (US-10)
            </p>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${
              health.isBalanceSheetBalanced
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {health.isBalanceSheetBalanced ? 'VALID' : 'CEK'}
          </span>
        </div>
      </div>
    </div>
  );
};
