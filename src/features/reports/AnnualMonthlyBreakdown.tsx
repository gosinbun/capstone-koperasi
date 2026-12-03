import React from 'react';
import { MonthlyCashbookSummary } from '../../types';
import { formatRp } from '../../utils/formatters';

interface AnnualMonthlyBreakdownProps {
  year: number;
  summaries: MonthlyCashbookSummary[];
}

export const AnnualMonthlyBreakdown: React.FC<AnnualMonthlyBreakdownProps> = ({
  year,
  summaries,
}) => {
  const totalMasuk = summaries.reduce((sum, m) => sum + m.totalMasuk, 0);
  const totalKeluar = summaries.reduce((sum, m) => sum + m.totalKeluar, 0);
  const totalNet = totalMasuk - totalKeluar;
  const totalTx = summaries.reduce((sum, m) => sum + m.txCount, 0);
  const openingYear = summaries.length ? summaries[0].openingBalance : 0;
  const closingYear = summaries.length ? summaries[summaries.length - 1].closingBalance : 0;

  return (
    <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-extrabold text-sm text-forest">
            Rekapitulasi Buku Kas Bulanan Menuju Laporan RAT Tahun {year}
          </h4>
          <p className="text-xs text-muted">
            Konsolidasi otomatis 12 periode buku kas bulanan menjadi pertanggungjawaban tahunan RAT.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-cream text-forest font-extrabold text-xs">
          {totalTx} Transaksi Tahun {year}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-2.5 px-3">Bulan</th>
              <th className="py-2.5 px-3 text-center">Mutasi</th>
              <th className="py-2.5 px-3 text-right">Saldo Awal</th>
              <th className="py-2.5 px-3 text-right">Kas Masuk</th>
              <th className="py-2.5 px-3 text-right">Kas Keluar</th>
              <th className="py-2.5 px-3 text-right">Surplus / Defisit</th>
              <th className="py-2.5 px-3 text-right">Saldo Akhir</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {summaries.map((m) => (
              <tr key={m.monthKey} className="hover:bg-subtle/50 transition">
                <td className="py-2.5 px-3 font-bold text-ink">{m.monthLabel}</td>
                <td className="py-2.5 px-3 text-center font-mono text-muted">{m.txCount}</td>
                <td className="py-2.5 px-3 text-right font-mono text-muted num-strict">
                  {formatRp(m.openingBalance)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700 num-strict">
                  {m.totalMasuk > 0 ? `+${formatRp(m.totalMasuk)}` : '-'}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700 num-strict">
                  {m.totalKeluar > 0 ? `-${formatRp(m.totalKeluar)}` : '-'}
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-mono font-bold num-strict ${
                    m.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {m.netFlow > 0 ? `+${formatRp(m.netFlow)}` : formatRp(m.netFlow)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                  {formatRp(m.closingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-forest/20 bg-subtle/70 text-xs font-extrabold text-forest">
              <td className="py-3 px-3">TOTAL REKAP RAT {year}</td>
              <td className="py-3 px-3 text-center font-mono">{totalTx}</td>
              <td className="py-3 px-3 text-right font-mono num-strict">
                {formatRp(openingYear)}
              </td>
              <td className="py-3 px-3 text-right font-mono text-emerald-700 num-strict">
                +{formatRp(totalMasuk)}
              </td>
              <td className="py-3 px-3 text-right font-mono text-rose-700 num-strict">
                -{formatRp(totalKeluar)}
              </td>
              <td className="py-3 px-3 text-right font-mono num-strict">
                {totalNet >= 0 ? `+${formatRp(totalNet)}` : formatRp(totalNet)}
              </td>
              <td className="py-3 px-3 text-right font-mono num-strict">
                {formatRp(closingYear)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
