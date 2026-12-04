import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import {
  deriveMonthlyCashbookSummaries,
  getAvailableLedgerYears,
} from '../../services/singleEntryEngine';
import { deriveFinancialStatements } from '../../services/financialReportEngine';
import { exportLedgerToCSV } from '../../services/exportService';
import { formatRp } from '../../utils/formatters';
import { AnnualMonthlyBreakdown } from './AnnualMonthlyBreakdown';
import { BalanceSheetTab } from './BalanceSheetTab';
import { IncomeStatementTab } from './IncomeStatementTab';

type ReportTab = 'arus_kas' | 'neraca' | 'laba_rugi';

export const ReportsView: React.FC = () => {
  const storeState = useAppStore();
  const currentUser = storeState.currentUser;
  const saldoAwalKas = storeState.saldoAwalKas;
  const showToast = storeState.showToast;

  const {
    ledger,
    totalSimpanan,
    totalTabungan,
    totalPiutangPokok,
    totalJasaBungaDenda,
  } = useSingleEntryLedger();

  const availableYears = useMemo(() => getAvailableLedgerYears(ledger, 2024), [ledger]);
  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] || 2024);
  const [activeTab, setActiveTab] = useState<ReportTab>('arus_kas');

  const monthlySummaries = useMemo(
    () => deriveMonthlyCashbookSummaries(ledger, saldoAwalKas, selectedYear),
    [ledger, saldoAwalKas, selectedYear]
  );

  const { incomeStatement, balanceSheet } = useMemo(
    () => deriveFinancialStatements(storeState, selectedYear),
    [storeState, selectedYear]
  );

  const yearlyLedgerEntries = useMemo(
    () => ledger.filter((entry) => entry.tanggal.startsWith(`${selectedYear}-`)),
    [ledger, selectedYear]
  );

  const posisiKasAkhirTahun = monthlySummaries.length
    ? monthlySummaries[monthlySummaries.length - 1].closingBalance
    : saldoAwalKas;

  const handleExportCSV = () => {
    exportLedgerToCSV(
      yearlyLedgerEntries,
      currentUser.role,
      `Laporan_RAT_Koperasi_Maju_Bersama_${selectedYear}.csv`
    );
    showToast(
      `Ekspor Laporan RAT ${selectedYear} Berhasil`,
      `Berkas CSV/Excel rekap tahunan ${selectedYear} berhasil diunduh (US-12).`,
      'success'
    );
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-6 print:shadow-none print:border-0 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sage/20">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-gold text-forest font-extrabold text-[10px] uppercase">
            Rekapitulasi Tahunan RAT (US-12)
          </span>
          <h3 className="font-extrabold text-lg text-forest mt-1">
            Laporan Keuangan & Rekap RAT Tahun Buku {selectedYear}
          </h3>
          <p className="text-xs text-muted">
            Buku Kas dicatat per bulan, sedangkan Laporan RAT ini menyajikan Arus Kas 12 Bulan,
            Neraca, dan Laporan Laba/Rugi secara otomatis per tahun buku.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <select
            aria-label="Pilih Tahun Buku RAT"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-4 py-2.5 rounded-full bg-subtle border border-forest/30 text-xs font-extrabold text-forest font-mono"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Tahun Buku {yr}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-full bg-subtle hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak RAT (PDF)</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        {(
          [
            ['arus_kas', 'Rekap Arus Kas 12 Bulan'],
            ['neraca', 'Neraca (Aktiva & Pasiva)'],
            ['laba_rugi', 'Laporan Laba / Rugi'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              activeTab === key
                ? 'bg-forest text-gold shadow-sm'
                : 'bg-subtle text-forest hover:bg-cream/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">1. Total Simpanan & Dana Khusus</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalSimpanan)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">2. Total Tabungan Bulanan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalTabungan)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">3. Piutang Pinjaman Berjalan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalPiutangPokok)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-cream/60 border border-gold">
          <p className="text-xs text-forest font-semibold">4. Pendapatan Jasa & Denda</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalJasaBungaDenda)}
          </p>
        </div>
      </div>

      {activeTab === 'arus_kas' && (
        <AnnualMonthlyBreakdown year={selectedYear} summaries={monthlySummaries} />
      )}
      {activeTab === 'neraca' && <BalanceSheetTab balanceSheet={balanceSheet} />}
      {activeTab === 'laba_rugi' && <IncomeStatementTab incomeStatement={incomeStatement} />}

      <div className="p-5 rounded-2xl bg-forest text-surface flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-extrabold text-sm text-gold">
            Posisi Saldo Kas Akhir Tahun Buku {selectedYear} ({yearlyLedgerEntries.length} Transaksi)
          </h4>
          <p className="text-xs text-sage-light">
            Tunai: {formatRp(balanceSheet.aktiva.kasTunai)} • Bank:{' '}
            {formatRp(balanceSheet.aktiva.kasBank)} • Laba Bersih:{' '}
            {formatRp(incomeStatement.labaBersih)}
          </p>
        </div>
        <span className="font-mono font-extrabold text-2xl text-cream num-strict">
          {formatRp(posisiKasAkhirTahun)}
        </span>
      </div>
    </div>
  );
};
