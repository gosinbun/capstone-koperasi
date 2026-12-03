import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MonthlyCashbookSummary } from '../../types';
import { formatRp } from '../../utils/formatters';

interface MonthlyLedgerSummaryTableProps {
  year: number;
  summaries: MonthlyCashbookSummary[];
  onSelectMonth: (month: number) => void;
}

export const MonthlyLedgerSummaryTable: React.FC<MonthlyLedgerSummaryTableProps> = ({
  year,
  summaries,
  onSelectMonth,
}) => {
  const yearlyMasuk = summaries.reduce((s, m) => s + m.totalMasuk, 0);
  const yearlyKeluar = summaries.reduce((s, m) => s + m.totalKeluar, 0);
  const yearlyNet = yearlyMasuk - yearlyKeluar;
  const yearlyTx = summaries.reduce((s, m) => s + m.txCount, 0);
  const endingBalance = summaries.length ? summaries[summaries.length - 1].closingBalance : 0;

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Buku Besar (Ledger) Tahun Buku {year} — Dipisahkan per Bulan
          </h3>
          <p className="text-xs text-muted">
            Ringkasan 12 buku kas bulanan tahun {year}. Klik tombol rincian pada bulan tertentu
            untuk membuka jurnal transaksi bulan tersebut.
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-cream text-forest font-extrabold text-xs">
          {yearlyTx} Mutasi di Tahun {year}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3 px-3">Periode Bulan</th>
              <th className="py-3 px-3 text-center">Jumlah Mutasi</th>
              <th className="py-3 px-3 text-right">Saldo Awal Bulan</th>
              <th className="py-3 px-3 text-right">Kas Masuk (Debit)</th>
              <th className="py-3 px-3 text-right">Kas Keluar (Kredit)</th>
              <th className="py-3 px-3 text-right">Arus Kas Bersih</th>
              <th className="py-3 px-3 text-right">Saldo Akhir Bulan</th>
              <th className="py-3 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {summaries.map((m) => (
              <tr
                key={m.monthKey}
                className={`hover:bg-subtle/60 transition ${m.txCount === 0 ? 'opacity-75' : ''}`}
              >
                <td className="py-3 px-3 font-extrabold text-ink">{m.monthLabel}</td>
                <td className="py-3 px-3 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-mono font-bold text-[11px] ${
                      m.txCount > 0 ? 'bg-cream text-forest' : 'bg-subtle text-muted'
                    }`}
                  >
                    {m.txCount} tx
                  </span>
                </td>
                <td className="py-3 px-3 text-right font-mono text-muted num-strict">
                  {formatRp(m.openingBalance)}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 num-strict">
                  {m.totalMasuk > 0 ? `+${formatRp(m.totalMasuk)}` : '-'}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-rose-700 num-strict">
                  {m.totalKeluar > 0 ? `-${formatRp(m.totalKeluar)}` : '-'}
                </td>
                <td
                  className={`py-3 px-3 text-right font-mono font-bold num-strict ${
                    m.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {m.netFlow > 0 ? `+${formatRp(m.netFlow)}` : formatRp(m.netFlow)}
                </td>
                <td className="py-3 px-3 text-right font-mono font-extrabold text-forest num-strict">
                  {formatRp(m.closingBalance)}
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectMonth(m.month)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-subtle hover:bg-forest hover:text-gold text-forest font-bold text-[11px] transition"
                  >
                    <span>Buku Kas</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-forest/20 bg-subtle/60 text-xs font-extrabold text-forest">
              <td className="py-3.5 px-3">TOTAL TAHUN BUKU {year}</td>
              <td className="py-3.5 px-3 text-center font-mono">{yearlyTx} tx</td>
              <td className="py-3.5 px-3 text-right font-mono num-strict">
                {summaries.length ? formatRp(summaries[0].openingBalance) : '-'}
              </td>
              <td className="py-3.5 px-3 text-right font-mono text-emerald-700 num-strict">
                +{formatRp(yearlyMasuk)}
              </td>
              <td className="py-3.5 px-3 text-right font-mono text-rose-700 num-strict">
                -{formatRp(yearlyKeluar)}
              </td>
              <td className="py-3.5 px-3 text-right font-mono num-strict">
                {yearlyNet >= 0 ? `+${formatRp(yearlyNet)}` : formatRp(yearlyNet)}
              </td>
              <td className="py-3.5 px-3 text-right font-mono num-strict">
                {formatRp(endingBalance)}
              </td>
              <td className="py-3.5 px-3" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
