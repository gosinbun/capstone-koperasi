import React from 'react';
import { BukuKasEntry } from '../../types';
import { formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';

interface DashboardRecentMutationsProps {
  recentLedger: BukuKasEntry[];
  isKetua: boolean;
  onNavigateBukuKas: () => void;
}

export const DashboardRecentMutations: React.FC<DashboardRecentMutationsProps> = ({
  recentLedger,
  isKetua,
  onNavigateBukuKas,
}) => {
  return (
    <div className="lg:col-span-8 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Jurnal Mutasi Terakhir (Single-Entry Stream)
          </h3>
          <p className="text-xs text-muted">
            {isKetua
              ? 'Mode Eksekutif Ketua (US-11): Nama individu disamarkan untuk melindungi privasi transaksi anggota.'
              : 'Seluruh mutasi langsung terkonsolidasi ke Buku Kas dan Kwitansi PDF.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateBukuKas}
          className="px-4 py-2 rounded-full bg-subtle hover:bg-gold/50 text-forest text-xs font-bold transition"
        >
          Lihat Semua Jurnal →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3 px-3">ID & Modul</th>
              <th className="py-3 px-3">Anggota</th>
              <th className="py-3 px-3">Tanggal</th>
              <th className="py-3 px-3">Aliran Kas</th>
              <th className="py-3 px-3 text-right">Nominal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {recentLedger.map((item) => (
              <tr key={item.id} className="hover:bg-subtle/60 transition">
                <td className="py-3.5 px-3">
                  <p className="font-mono font-bold text-forest">{item.id}</p>
                  <p className="text-[11px] text-muted">{item.modul}</p>
                </td>
                <td className="py-3.5 px-3 font-bold text-ink">
                  {isKetua ? (
                    <span className="px-2.5 py-1 rounded-full bg-subtle text-muted font-mono text-[11px]">
                      Anggota Terproteksi (US-11) • {item.nomor_anggota}
                    </span>
                  ) : (
                    item.anggota
                  )}
                </td>
                <td className="py-3.5 px-3 font-mono text-muted">{item.tanggal}</td>
                <td className="py-3.5 px-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        item.jenis === 'Masuk'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      ● Kas {item.jenis}
                    </span>
                    {item.is_koreksi && (
                      <AuditBadgeButton
                        txId={item.id}
                        moduleName={item.modul}
                        koreksiInfo={item.koreksi_info}
                        compact
                      />
                    )}
                  </div>
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono font-extrabold text-sm num-strict ${
                    item.jenis === 'Masuk' ? 'text-forest' : 'text-rose-700'
                  }`}
                >
                  {item.jenis === 'Masuk' ? '+' : '-'}
                  {formatRp(item.nominal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
