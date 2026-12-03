import React from 'react';
import { MonthlyCashbookSummary } from '../../types';
import { formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';

interface MonthlyCashbookTableProps {
  summary: MonthlyCashbookSummary | undefined;
  isKetua: boolean;
}

export const MonthlyCashbookTable: React.FC<MonthlyCashbookTableProps> = ({
  summary,
  isKetua,
}) => {
  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Buku Kas Periode {summary?.monthLabel} (Single-Entry)
          </h3>
          <p className="text-xs text-muted">
            Hanya menampilkan mutasi kas pada bulan {summary?.monthLabel} dengan saldo pindahan
            otomatis dari bulan sebelumnya.
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-cream text-forest font-extrabold text-xs">
          {summary?.txCount || 0} Mutasi Bulan Ini
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3 px-3">Tanggal</th>
              <th className="py-3 px-3">No. Referensi</th>
              <th className="py-3 px-3">Modul Sumber</th>
              <th className="py-3 px-3">Uraian Transaksi</th>
              <th className="py-3 px-3 text-right">Kas Masuk (Debit)</th>
              <th className="py-3 px-3 text-right">Kas Keluar (Kredit)</th>
              <th className="py-3 px-3 text-right">Saldo Kas Berjalan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {summary && summary.entries.length > 0 ? (
              summary.entries.map((row) => (
                <tr key={row.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3 px-3 font-mono text-muted">{row.tanggal}</td>
                  <td className="py-3 px-3 font-mono font-bold text-forest">{row.id}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full bg-subtle text-forest font-bold text-[11px]">
                      {row.modul}
                    </span>
                    <span className="block font-mono text-[10px] text-muted mt-0.5">
                      {row.metode_bayar === 'Transfer Bank' ? 'Transfer Bank' : 'Tunai'}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-medium text-ink">
                    <span>{row.keterangan} — </span>
                    <strong>
                      {isKetua
                        ? `Anggota Terproteksi (US-11) • ${row.nomor_anggota}`
                        : row.anggota}
                    </strong>
                    {row.is_koreksi && (
                      <div className="inline-block ml-2">
                        <AuditBadgeButton
                          txId={row.id}
                          moduleName={row.modul}
                          koreksiInfo={row.koreksi_info}
                          compact
                        />
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 num-strict">
                    {row.jenis === 'Masuk' ? formatRp(row.nominal) : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-rose-700 num-strict">
                    {row.jenis === 'Keluar' ? formatRp(row.nominal) : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-forest num-strict">
                    {formatRp(row.saldo_berjalan)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-muted">
                  Tidak ada transaksi kas pada periode <strong>{summary?.monthLabel}</strong>. Saldo
                  akhir tetap{' '}
                  <span className="font-mono font-bold text-forest">
                    {formatRp(summary?.closingBalance || 0)}
                  </span>
                  .
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
