import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BalanceSheetSummary } from '../../services/financialReportEngine';
import { formatRp } from '../../utils/formatters';

interface BalanceSheetTabProps {
  balanceSheet: BalanceSheetSummary;
}

export const BalanceSheetTab: React.FC<BalanceSheetTabProps> = ({ balanceSheet }) => {
  const { aktiva, pasiva, isBalanced, year } = balanceSheet;

  const aktivaRows: Array<[string, number]> = [
    ['1. Kas Tunai (Cash)', aktiva.kasTunai],
    ['2. Simpanan / Saldo di Bank', aktiva.kasBank],
    ['3. Piutang Pinjaman Reguler', aktiva.piutangReguler],
    ['4. Piutang Pinjaman Sebrakan', aktiva.piutangSebrakan],
    ['5. Kas Bon Operasional', aktiva.kasBon],
  ];

  const pasivaRows: Array<[string, number]> = [
    ['1. Simpanan Pokok', pasiva.simpananPokok],
    ['2. Simpanan Wajib', pasiva.simpananWajib],
    ['3. Simpanan Sukarela & Tabungan Bulanan', pasiva.simpananSukarelaDanTabungan],
    ['4. Simpanan Berjangka', pasiva.simpananBerjangka],
    ['5. Titipan Ibu-ibu', pasiva.titipanIbuIbu],
    ['6. Dana / Iuran Sosial', pasiva.danaSosial],
    ['7. Dana Tabungan Emas & Arisan Berjalan', pasiva.danaEmasDanArisan],
    ['8. Pemupukan Modal & Ekuitas Awal', pasiva.pemupukanModal],
    ['9. Laba Tahun Lalu', pasiva.labaTahunLalu],
    ['10. Laba / Rugi Tahun Berjalan', pasiva.labaRugiBerjalan],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-subtle">
        <div>
          <h4 className="font-extrabold text-sm text-forest">
            NERACA KOPERASI MAJU BERSAMA — Per Desember {year}
          </h4>
          <p className="text-xs text-muted">
            Disusun otomatis dari seluruh transaksi Single-Entry tanpa penjurnalan ulang.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
            isBalanced ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isBalanced ? 'SEIMBANG (Aktiva = Pasiva)' : 'Perlu Pemeriksaan'}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
          <h5 className="font-extrabold text-xs uppercase tracking-wider text-forest border-b border-sage/20 pb-2">
            AKTIVA (Harta & Piutang)
          </h5>
          <div className="divide-y divide-sage/10 text-xs">
            {aktivaRows.map(([label, value]) => (
              <div key={label} className="py-2 flex justify-between gap-2">
                <span className="font-semibold text-ink">{label}</span>
                <span className="font-mono font-bold text-forest num-strict">{formatRp(value)}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t-2 border-forest/25 flex justify-between text-sm font-extrabold text-forest">
            <span>TOTAL AKTIVA</span>
            <span className="font-mono num-strict">{formatRp(aktiva.totalAktiva)}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
          <h5 className="font-extrabold text-xs uppercase tracking-wider text-forest border-b border-sage/20 pb-2">
            PASIVA (Kewajiban & Modal)
          </h5>
          <div className="divide-y divide-sage/10 text-xs">
            {pasivaRows.map(([label, value]) => (
              <div key={label} className="py-2 flex justify-between gap-2">
                <span className="font-semibold text-ink">{label}</span>
                <span className="font-mono font-bold text-forest num-strict">{formatRp(value)}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t-2 border-forest/25 flex justify-between text-sm font-extrabold text-forest">
            <span>TOTAL PASIVA</span>
            <span className="font-mono num-strict">{formatRp(pasiva.totalPasiva)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
