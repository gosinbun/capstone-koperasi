import React, { useMemo, useState } from 'react';
import { CalendarDays, Download, Layers, Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import {
  deriveMonthlyCashbookSummaries,
  getAvailableLedgerYears,
} from '../../services/singleEntryEngine';
import { exportLedgerToCSV } from '../../services/exportService';
import { formatRp } from '../../utils/formatters';
import { MonthlyLedgerSummaryTable } from './MonthlyLedgerSummaryTable';
import { MonthlyCashbookTable } from './MonthlyCashbookTable';
import { OperationalCashDrawer } from './OperationalCashDrawer';

type CashbookViewMode = 'monthly' | 'yearly_ledger';

export const CashbookView: React.FC = () => {
  const saldoAwalKas = useAppStore((s) => s.saldoAwalKas);
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);
  const { ledger } = useSingleEntryLedger();

  const availableYears = useMemo(() => getAvailableLedgerYears(ledger, 2024), [ledger]);
  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] || 2024);
  const [viewMode, setViewMode] = useState<CashbookViewMode>('monthly');
  const [opsDrawerOpen, setOpsDrawerOpen] = useState(false);

  const monthlySummaries = useMemo(
    () => deriveMonthlyCashbookSummaries(ledger, saldoAwalKas, selectedYear),
    [ledger, saldoAwalKas, selectedYear]
  );

  const defaultActiveMonth = useMemo(() => {
    const withData = monthlySummaries.filter((m) => m.txCount > 0);
    return withData.length ? withData[withData.length - 1].month : 1;
  }, [monthlySummaries]);

  const [selectedMonth, setSelectedMonth] = useState<number>(defaultActiveMonth);

  const activeMonthSummary =
    monthlySummaries.find((m) => m.month === selectedMonth) || monthlySummaries[0];

  const isKetua = currentUser.role === 'Ketua';

  const handleYearChange = (nextYear: number) => {
    setSelectedYear(nextYear);
    const nextSummaries = deriveMonthlyCashbookSummaries(ledger, saldoAwalKas, nextYear);
    const withData = nextSummaries.filter((m) => m.txCount > 0);
    setSelectedMonth(withData.length ? withData[withData.length - 1].month : 1);
  };

  const handleExportMonthlyCSV = () => {
    if (!activeMonthSummary) return;
    exportLedgerToCSV(
      activeMonthSummary.entries,
      currentUser.role,
      `Buku_Kas_Koperasi_Maju_Bersama_${activeMonthSummary.monthKey}.csv`
    );
    showToast(
      'Ekspor Buku Kas Bulanan Berhasil',
      `Buku Kas periode ${activeMonthSummary.monthLabel} berhasil diunduh.`,
      'success'
    );
  };

  const yearlyOpening = monthlySummaries.length ? monthlySummaries[0].openingBalance : saldoAwalKas;
  const yearlyMasuk = monthlySummaries.reduce((sum, m) => sum + m.totalMasuk, 0);
  const yearlyKeluar = monthlySummaries.reduce((sum, m) => sum + m.totalKeluar, 0);
  const yearlyClosing = monthlySummaries.length
    ? monthlySummaries[monthlySummaries.length - 1].closingBalance
    : saldoAwalKas;

  return (
    <div className="space-y-6 fade-in">
      <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('monthly')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
              viewMode === 'monthly'
                ? 'bg-forest text-gold'
                : 'bg-subtle text-forest hover:bg-cream'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Buku Kas Bulanan</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('yearly_ledger')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
              viewMode === 'yearly_ledger'
                ? 'bg-forest text-gold'
                : 'bg-subtle text-forest hover:bg-cream'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Buku Besar Tahun {selectedYear} (per Bulan)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-muted" htmlFor="cashbook-year-select">
            Tahun Buku:
          </label>
          <select
            id="cashbook-year-select"
            value={selectedYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="px-4 py-2 rounded-full bg-subtle border border-forest/30 text-xs font-extrabold text-forest font-mono"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Tahun {yr}
              </option>
            ))}
          </select>
          {!isKetua && (
            <button
              type="button"
              onClick={() => setOpsDrawerOpen(true)}
              className="px-4 py-2 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat Biaya / Kas Bon</span>
            </button>
          )}
          {viewMode === 'monthly' && (
            <button
              type="button"
              onClick={handleExportMonthlyCSV}
              className="px-4 py-2 rounded-full bg-subtle hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === 'yearly_ledger' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-muted uppercase">Saldo Awal {selectedYear}</p>
              <p className="font-mono font-extrabold text-xl text-ink num-strict mt-1">{formatRp(yearlyOpening)}</p>
            </div>
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-emerald-700 uppercase">Kas Masuk {selectedYear}</p>
              <p className="font-mono font-extrabold text-xl text-emerald-700 num-strict mt-1">+{formatRp(yearlyMasuk)}</p>
            </div>
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-rose-700 uppercase">Kas Keluar {selectedYear}</p>
              <p className="font-mono font-extrabold text-xl text-rose-700 num-strict mt-1">-{formatRp(yearlyKeluar)}</p>
            </div>
            <div className="bg-forest rounded-3xl p-5 shadow-ambient text-surface">
              <p className="text-xs font-bold text-gold uppercase">Saldo Akhir {selectedYear}</p>
              <p className="font-mono font-extrabold text-2xl text-cream num-strict mt-1">{formatRp(yearlyClosing)}</p>
            </div>
          </div>

          <MonthlyLedgerSummaryTable
            year={selectedYear}
            summaries={monthlySummaries}
            onSelectMonth={(month) => {
              setSelectedMonth(month);
              setViewMode('monthly');
            }}
          />
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {monthlySummaries.map((m) => {
              const isActive = m.month === activeMonthSummary?.month;
              return (
                <button
                  key={m.monthKey}
                  type="button"
                  onClick={() => setSelectedMonth(m.month)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-forest text-gold shadow-sm'
                      : m.txCount > 0
                        ? 'bg-surface border border-sage/25 text-forest hover:bg-cream/60'
                        : 'bg-subtle text-muted hover:bg-surface'
                  }`}
                >
                  <span>{m.shortLabel}</span>
                  {m.txCount > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
                        isActive ? 'bg-gold text-forest' : 'bg-cream text-forest'
                      }`}
                    >
                      {m.txCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-muted uppercase">
                Saldo Awal {activeMonthSummary?.shortLabel} {selectedYear}
              </p>
              <p className="font-mono font-extrabold text-xl text-ink num-strict mt-1">
                {formatRp(activeMonthSummary?.openingBalance || 0)}
              </p>
            </div>
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-emerald-700 uppercase">Kas Masuk Bulan Ini</p>
              <p className="font-mono font-extrabold text-xl text-emerald-700 num-strict mt-1">
                +{formatRp(activeMonthSummary?.totalMasuk || 0)}
              </p>
            </div>
            <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
              <p className="text-xs font-bold text-rose-700 uppercase">Kas Keluar Bulan Ini</p>
              <p className="font-mono font-extrabold text-xl text-rose-700 num-strict mt-1">
                -{formatRp(activeMonthSummary?.totalKeluar || 0)}
              </p>
            </div>
            <div className="bg-forest rounded-3xl p-5 shadow-ambient text-surface">
              <p className="text-xs font-bold text-gold uppercase">
                Saldo Akhir {activeMonthSummary?.shortLabel} {selectedYear}
              </p>
              <p className="font-mono font-extrabold text-2xl text-cream num-strict mt-1">
                {formatRp(activeMonthSummary?.closingBalance || 0)}
              </p>
              <p className="text-[11px] font-mono text-sage-light num-strict mt-1.5">
                Tunai: {formatRp(activeMonthSummary?.closingCashBalance || 0)} • Bank:{' '}
                {formatRp(activeMonthSummary?.closingBankBalance || 0)}
              </p>
            </div>
          </div>

          <MonthlyCashbookTable summary={activeMonthSummary} isKetua={isKetua} />
        </>
      )}

      <OperationalCashDrawer isOpen={opsDrawerOpen} onClose={() => setOpsDrawerOpen(false)} />
    </div>
  );
};
