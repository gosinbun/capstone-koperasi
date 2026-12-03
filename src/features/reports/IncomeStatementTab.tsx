import React from 'react';
import { IncomeStatementSummary } from '../../services/financialReportEngine';
import { formatRp } from '../../utils/formatters';

interface IncomeStatementTabProps {
  incomeStatement: IncomeStatementSummary;
}

export const IncomeStatementTab: React.FC<IncomeStatementTabProps> = ({ incomeStatement }) => {
  const pendapatanRows: Array<[string, number]> = [
    ['1. Bunga Pinjaman Reguler', incomeStatement.bungaReguler],
    ['2. Bunga Pinjaman Sebrakan', incomeStatement.bungaSebrakan],
    ['3. Denda Pinjaman Reguler', incomeStatement.dendaReguler],
    ['4. Denda Pinjaman Sebrakan', incomeStatement.dendaSebrakan],
    ['5. Potongan Adm Pinjaman Reguler', incomeStatement.adminReguler],
    ['6. Potongan Adm Pinjaman Sebrakan', incomeStatement.adminSebrakan],
    ['7. Potongan Arisan', incomeStatement.potonganArisan],
    ['8. Pendapatan Lain-lain', incomeStatement.pendapatanLain],
  ];

  const biayaRows: Array<[string, number]> = [
    ['1. Biaya Administrasi & Umum', incomeStatement.biayaUmumAdmin],
    ['2. Biaya Bunga Simpanan Sukarela', incomeStatement.biayaBungaSukarela],
    ['3. Biaya Arisan Emas', incomeStatement.biayaArisanEmas],
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
          <h5 className="font-extrabold text-xs uppercase tracking-wider text-emerald-800 border-b border-sage/20 pb-2">
            PENDAPATAN TAHUN BUKU {incomeStatement.year}
          </h5>
          <div className="divide-y divide-sage/10 text-xs">
            {pendapatanRows.map(([label, value]) => (
              <div key={label} className="py-2 flex justify-between gap-2">
                <span className="font-semibold text-ink">{label}</span>
                <span className="font-mono font-bold text-emerald-700 num-strict">
                  {formatRp(value)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t-2 border-emerald-700/25 flex justify-between text-sm font-extrabold text-emerald-800">
            <span>JUMLAH PENDAPATAN</span>
            <span className="font-mono num-strict">
              {formatRp(incomeStatement.totalPendapatan)}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
          <h5 className="font-extrabold text-xs uppercase tracking-wider text-rose-800 border-b border-sage/20 pb-2">
            BIAYA-BIAYA TAHUN BUKU {incomeStatement.year}
          </h5>
          <div className="divide-y divide-sage/10 text-xs">
            {biayaRows.map(([label, value]) => (
              <div key={label} className="py-2 flex justify-between gap-2">
                <span className="font-semibold text-ink">{label}</span>
                <span className="font-mono font-bold text-rose-700 num-strict">
                  {formatRp(value)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t-2 border-rose-700/25 flex justify-between text-sm font-extrabold text-rose-800">
            <span>JUMLAH BIAYA</span>
            <span className="font-mono num-strict">{formatRp(incomeStatement.totalBiaya)}</span>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-cream/70 border border-gold flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase text-forest">
            LABA / RUGI BERSIH TAHUN BUKU {incomeStatement.year}
          </p>
          <p className="text-xs text-ink">
            Jumlah Pendapatan ({formatRp(incomeStatement.totalPendapatan)}) − Jumlah Biaya (
            {formatRp(incomeStatement.totalBiaya)})
          </p>
        </div>
        <span className="font-mono font-extrabold text-2xl text-forest num-strict">
          {formatRp(incomeStatement.labaBersih)}
        </span>
      </div>
    </div>
  );
};
