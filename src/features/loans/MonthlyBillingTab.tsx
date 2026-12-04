import React, { useMemo } from 'react';
import { Copy, MessageCircle, Printer } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calculateMonthlyBillingRows, MonthlyBillingRow } from '../../services/calculationEngine';
import { formatMonthPeriod, formatRp, getTodayDateISO } from '../../utils/formatters';
import { buildWhatsAppUrl, formatBillingWhatsAppMessage } from '../../utils/whatsappFormatter';

export const MonthlyBillingTab: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const pinjaman = useAppStore((s) => s.pinjaman);
  const angsuran = useAppStore((s) => s.angsuran);
  const arisan = useAppStore((s) => s.arisan);
  const pesertaArisan = useAppStore((s) => s.peserta_arisan);
  const showToast = useAppStore((s) => s.showToast);

  const periodLabel = formatMonthPeriod(getTodayDateISO());

  const rows = useMemo(
    () => calculateMonthlyBillingRows(anggota, pinjaman, angsuran, arisan, pesertaArisan),
    [anggota, pinjaman, angsuran, arisan, pesertaArisan]
  );

  const grandTotal = rows.reduce((s, r) => s + r.totalTagihan, 0);

  const handleCopyWA = async (row: MonthlyBillingRow) => {
    const text = formatBillingWhatsAppMessage(row, periodLabel);
    try {
      await navigator.clipboard.writeText(text);
      showToast(
        'Pesan Tagihan WA Disalin',
        `Tagihan ${row.anggota.nama_anggota} (${formatRp(row.totalTagihan)}) siap ditempel ke WhatsApp.`,
        'success'
      );
    } catch {
      showToast('Teks Siap Dikirim', 'Gunakan tombol WA untuk membuka WhatsApp langsung.', 'warning');
    }
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4 print:shadow-none print:border-0 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-cream text-forest font-extrabold text-[10px] uppercase">
            Otomatis + Asisten WhatsApp 1-Klik
          </span>
          <h3 className="font-extrabold text-base text-ink mt-1">
            Daftar Tagihan Bulanan Anggota — {periodLabel}
          </h3>
          <p className="text-xs text-muted">
            Otomatis menjumlahkan Simpanan Wajib, Iuran Sosial, Arisan, dan Cicilan Pinjaman aktif
            tiap anggota menjelang pertemuan bulanan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-4 py-2 rounded-full bg-subtle font-mono font-extrabold text-xs text-forest num-strict">
            Total Tagihan: {formatRp(grandTotal)}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-1.5 transition print:hidden"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Tagihan</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
              <th className="py-3 px-3">Anggota</th>
              <th className="py-3 px-3 text-right">Wajib + Sosial</th>
              <th className="py-3 px-3 text-right">Arisan</th>
              <th className="py-3 px-3 text-right">Angsuran Reguler</th>
              <th className="py-3 px-3 text-right">Cicilan Sebrakan</th>
              <th className="py-3 px-3 text-right">Total Tagihan</th>
              <th className="py-3 px-3 text-right print:hidden">Kirim ke Anggota</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage/10 text-xs">
            {rows.map((r) => {
              const waUrl = buildWhatsAppUrl(
                r.anggota.nomor_telepon,
                formatBillingWhatsAppMessage(r, periodLabel)
              );
              const regTotal = r.angsuranRegulerPokok + r.angsuranRegulerBunga;
              const sebTotal = r.angsuranSebrakanPokok + r.angsuranSebrakanBunga;
              return (
                <tr key={r.anggota.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3 px-3">
                    <p className="font-bold text-ink">{r.anggota.nama_anggota}</p>
                    <p className="font-mono text-[11px] text-muted">{r.anggota.nomor_anggota}</p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono num-strict">
                    {formatRp(r.simpananWajib + r.iuranSosial)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono num-strict">
                    {r.arisanReguler + r.arisanEmas > 0
                      ? formatRp(r.arisanReguler + r.arisanEmas)
                      : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono num-strict">
                    {regTotal > 0 ? formatRp(regTotal) : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono num-strict">
                    {sebTotal > 0 ? formatRp(sebTotal) : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-forest num-strict">
                    {formatRp(r.totalTagihan)}
                  </td>
                  <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap print:hidden">
                    <button
                      type="button"
                      onClick={() => void handleCopyWA(r)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Salin WA</span>
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-forest hover:bg-forest-hover text-gold font-bold text-[11px] transition"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WA</span>
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
