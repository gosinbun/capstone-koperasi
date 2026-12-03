import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, CreditCard, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import { deriveMonthlyCashbookSummaries } from '../../services/singleEntryEngine';
import {
  deriveCooperativeHealth,
  deriveFinancialStatements,
} from '../../services/financialReportEngine';
import { formatGram, formatRp } from '../../utils/formatters';
import { CashflowBarChart, PortfolioDoughnutChart } from './DashboardCharts';
import { DashboardRecentMutations } from './DashboardRecentMutations';
import { CooperativeHealthCard } from './CooperativeHealthCard';

export const DashboardView: React.FC = () => {
  const storeState = useAppStore();
  const { currentUser, saldoAwalKas, hargaEmasPerGram, goldPriceStatus, shu_meta: shuMeta, navigateTo } = storeState;
  const [chartRange, setChartRange] = useState<'semester1' | 'fullYear'>('semester1');
  const { ledger, posisiKasAkhir, totalSimpanan, totalTabungan, totalPiutangPokok, totalEmasGram, anggotaAktif } = useSingleEntryLedger();

  const activeYear = shuMeta.tahun_buku || 2024;
  const monthly2026 = useMemo(
    () => deriveMonthlyCashbookSummaries(ledger, saldoAwalKas, activeYear),
    [ledger, saldoAwalKas, activeYear]
  );

  const healthReport = useMemo(() => {
    const { balanceSheet } = deriveFinancialStatements(storeState, activeYear);
    return deriveCooperativeHealth(storeState, ledger, balanceSheet);
  }, [storeState, ledger, activeYear]);

  const isKetua = currentUser.role === 'Ketua';
  const recentLedger = ledger.slice(-5).reverse();

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-base text-ink">Posisi Kas Utama</h3>
                <p className="text-xs text-muted">Saldo Buku Kas Terintegrasi (Single-Entry)</p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('bukukas')}
                className="w-9 h-9 rounded-full bg-subtle hover:bg-gold/50 text-forest flex items-center justify-center transition"
                title="Buka Buku Kas"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-forest p-5 text-surface relative overflow-hidden shadow-md">
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gold/15" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-gold">
                  KAS AKTIF KOPERASI
                </span>
                <ShieldCheck className="w-5 h-5 text-gold" />
              </div>
              <p className="text-[11px] text-sage-light mt-1">Saldo Berjalan Saat Ini</p>
              <p className="font-mono font-extrabold text-2xl sm:text-3xl text-cream num-strict mt-1">
                {formatRp(posisiKasAkhir)}
              </p>
              <div className="flex items-center justify-between mt-5 pt-3 border-t border-sage/30 text-[11px] font-mono text-gold">
                <span>SINGLE-ENTRY LEDGER</span>
                <span>RAT {activeYear} READY</span>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-subtle flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">Total Akumulasi Simpanan</p>
                <p className="font-mono font-extrabold text-lg text-forest num-strict mt-0.5">
                  {formatRp(totalSimpanan)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-forest text-gold font-bold text-xs">
                +100% Terpusat
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-subtle text-forest flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-ink">Arus Kas Masuk vs Keluar</h3>
                <p className="text-xs text-muted">Mutasi Kas Koperasi (Juta Rupiah)</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-subtle p-1 rounded-full text-xs font-bold">
              <button
                type="button"
                onClick={() => setChartRange('semester1')}
                className={`px-3 py-1 rounded-full transition ${
                  chartRange === 'semester1' ? 'bg-forest text-gold' : 'text-muted'
                }`}
              >
                Semester I
              </button>
              <button
                type="button"
                onClick={() => setChartRange('fullYear')}
                className={`px-3 py-1 rounded-full transition ${
                  chartRange === 'fullYear' ? 'bg-forest text-gold' : 'text-muted'
                }`}
              >
                1 Tahun ({shuMeta.tahun_buku || 2026})
              </button>
            </div>
          </div>

          <CashflowBarChart monthlySummaries={monthly2026} range={chartRange} />
        </div>

        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-cream/65 rounded-3xl p-6 shadow-ambient border border-gold flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-forest text-gold">
                  Instrumen Emas
                </span>
                <h3 className="font-extrabold text-base text-forest mt-1">Saldo Tabungan Emas</h3>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('emas')}
                className="w-8 h-8 rounded-full bg-surface text-forest flex items-center justify-center"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <div className="my-3">
              <p className="text-xs font-semibold text-sage-dark">Total Akumulasi Fisik</p>
              <p className="font-mono font-extrabold text-2xl text-forest num-strict">
                {formatGram(totalEmasGram)}
              </p>
              <p className="text-xs font-mono font-bold text-ink num-strict mt-1">
                ≈ {formatRp(totalEmasGram * hargaEmasPerGram)}
              </p>
              <p className="text-[11px] font-mono text-sage-dark num-strict mt-0.5">
                @ {formatRp(hargaEmasPerGram)}/gr ({goldPriceStatus === 'live' ? 'Live' : 'Acuan'})
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('emas')}
                className="py-2 px-3 rounded-full bg-forest text-gold text-xs font-bold flex items-center justify-center gap-1"
              >
                <span>Setor ↑</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('arisan')}
                className="py-2 px-3 rounded-full bg-surface text-forest border border-forest/20 text-xs font-bold flex items-center justify-center gap-1"
              >
                <span>Arisan Emas</span>
              </button>
            </div>
          </div>

          <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-forest" />
                <h4 className="font-extrabold text-sm text-ink">Sisa Piutang Pinjaman</h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                Aktif
              </span>
            </div>
            <p className="font-mono font-extrabold text-2xl text-forest num-strict mt-2">
              {formatRp(totalPiutangPokok)}
            </p>
            <p className="text-xs text-muted mt-1">
              Tabungan Anggota:{' '}
              <strong className="font-mono text-ink num-strict">{formatRp(totalTabungan)}</strong>
            </p>
          </div>
        </div>
      </div>

      <CooperativeHealthCard health={healthReport} onOpenReports={() => navigateTo('laporan')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <DashboardRecentMutations
          recentLedger={recentLedger}
          isKetua={isKetua}
          onNavigateBukuKas={() => navigateTo('bukukas')}
        />

        <div className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-base text-ink">Kesehatan Koperasi & RAT</h3>
              <span className="px-2.5 py-1 rounded-full bg-cream text-forest font-extrabold text-xs">
                {anggotaAktif} Anggota Aktif
              </span>
            </div>
            <p className="text-xs text-muted mb-4">
              Komposisi portofolio dana kelolaan Koperasi Maju Bersama.
            </p>
            <PortfolioDoughnutChart
              totalSimpanan={totalSimpanan}
              totalTabungan={totalTabungan}
              totalPiutang={totalPiutangPokok}
            />
          </div>

          <div className="mt-4 pt-4 border-t border-sage/15 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted">Estimasi SHU Berjalan ({activeYear})</p>
              <p className="font-mono font-extrabold text-lg text-forest num-strict">
                {formatRp(shuMeta.laba_rugi_berjalan)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('laporan')}
              className="px-4 py-2 rounded-full bg-forest text-gold text-xs font-bold"
            >
              Rekap RAT →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
