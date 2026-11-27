import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import { formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';

export const CashbookView: React.FC = () => {
  const saldoAwalKas = useAppStore((s) => s.saldoAwalKas);
  const currentUser = useAppStore((s) => s.currentUser);
  const { ledger, posisiKasAkhir } = useSingleEntryLedger();

  const totalMasuk = ledger
    .filter((x) => x.jenis === 'Masuk')
    .reduce((s, x) => s + x.nominal, 0);
  const totalKeluar = ledger
    .filter((x) => x.jenis === 'Keluar')
    .reduce((s, x) => s + x.nominal, 0);

  const isKetua = currentUser.role === 'Ketua';

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Saldo Kas Awal Tahun</p>
          <p className="font-mono font-extrabold text-xl text-ink num-strict mt-1">
            {formatRp(saldoAwalKas)}
          </p>
        </div>
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-emerald-700 uppercase">Total Kas Masuk (Debit)</p>
          <p className="font-mono font-extrabold text-xl text-emerald-700 num-strict mt-1">
            +{formatRp(totalMasuk)}
          </p>
        </div>
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-rose-700 uppercase">Total Kas Keluar (Kredit)</p>
          <p className="font-mono font-extrabold text-xl text-rose-700 num-strict mt-1">
            -{formatRp(totalKeluar)}
          </p>
        </div>
        <div className="bg-forest rounded-3xl p-5 shadow-ambient text-surface">
          <p className="text-xs font-bold text-gold uppercase">Posisi Saldo Kas Akhir</p>
          <p className="font-mono font-extrabold text-2xl text-cream num-strict mt-1">
            {formatRp(posisiKasAkhir)}
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Jurnal Umum Buku Kas Koperasi (Otomatis via Single-Entry)
            </h3>
            <p className="text-xs text-muted">
              Seluruh baris di bawah ini terbentuk otomatis dari transaksi modul Simpanan,
              Tabungan, Pinjaman, Angsuran, Arisan, dan Emas tanpa input ulang.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-cream text-forest font-extrabold text-xs">
            {ledger.length} Mutasi Terkonsolidasi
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
              {ledger.map((row) => (
                <tr key={row.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3 px-3 font-mono text-muted">{row.tanggal}</td>
                  <td className="py-3 px-3 font-mono font-bold text-forest">{row.id}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full bg-subtle text-forest font-bold text-[11px]">
                      {row.modul}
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
