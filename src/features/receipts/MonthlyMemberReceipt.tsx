import React, { useMemo, useState } from 'react';
import { Copy, MessageCircle, Printer } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatMonthPeriod, formatRp } from '../../utils/formatters';
import {
  buildMonthlyMemberNota,
  buildWhatsAppUrl,
  formatMonthlyNotaWhatsAppMessage,
} from '../../utils/whatsappFormatter';

export const MonthlyMemberReceipt: React.FC = () => {
  const storeState = useAppStore();
  const currentUser = storeState.currentUser;
  const showToast = storeState.showToast;

  const activeMembers = storeState.anggota.filter((a) => a.status === 'Aktif');
  const [selectedMemberId, setSelectedMemberId] = useState<number>(activeMembers[0]?.id || 1);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2024-12');

  const monthOptions = [
    '2024-01',
    '2024-02',
    '2024-03',
    '2024-04',
    '2024-05',
    '2024-06',
    '2024-07',
    '2024-08',
    '2024-09',
    '2024-10',
    '2024-11',
    '2024-12',
  ];

  const nota = useMemo(
    () => buildMonthlyMemberNota(storeState, selectedMemberId, selectedMonthKey),
    [storeState, selectedMemberId, selectedMonthKey]
  );

  const notaLines: Array<[string, number]> = [
    ['Arisan Reguler', nota.arisanReguler],
    ['Arisan Emas', nota.arisanEmas],
    ['Simpanan Pokok', nota.simpananPokok],
    ['Simpanan Wajib', nota.simpananWajib],
    ['Simpanan Sukarela', nota.simpananSukarela],
    ['Simpanan Berjangka', nota.simpananBerjangka],
    ['Iuran Sosial', nota.iuranSosial],
    ['Titipan Ibu-ibu', nota.titipanIbuIbu],
    ['Setoran Tabungan Bulanan', nota.setoranTabungan],
    ['Setoran Tabungan Emas', nota.setoranEmas],
    ['Angsuran Reguler', nota.angsuranReguler],
    ['Bunga Reguler', nota.bungaReguler],
    ['Denda Reguler', nota.dendaReguler],
    ['Cicilan Sebrakan', nota.angsuranSebrakan],
    ['Bunga Sebrakan', nota.bungaSebrakan],
    ['Denda Sebrakan', nota.dendaSebrakan],
  ];

  const handleCopyWA = async () => {
    try {
      await navigator.clipboard.writeText(formatMonthlyNotaWhatsAppMessage(nota));
      showToast(
        'Nota WA Disalin',
        `Nota ${nota.memberName} (${nota.periodLabel}) siap ditempel ke WhatsApp.`,
        'success'
      );
    } catch {
      showToast('Gunakan Tombol WA', 'Klik tombol Kirim WA untuk membuka WhatsApp langsung.', 'warning');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <h3 className="font-extrabold text-base text-ink">Pilih Anggota & Bulan</h3>
        <p className="text-xs text-muted">
          Merangkum seluruh transaksi anggota dalam satu bulan menjadi 1 lembar Nota Pembayaran
          resmi koperasi.
        </p>
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Periode Bulan</label>
            <select
              value={selectedMonthKey}
              onChange={(e) => setSelectedMonthKey(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
            >
              {monthOptions.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthPeriod(mk)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-bold text-forest uppercase block mb-1">Anggota</label>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-2xl border border-sage/40 font-bold text-ink bg-surface"
            >
              {activeMembers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nomor_anggota} — {a.nama_anggota}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => void handleCopyWA()}
            className="px-4 py-2.5 rounded-full bg-cream hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Copy className="w-4 h-4" />
            <span>Salin Pesan WA</span>
          </button>
          <a
            href={buildWhatsAppUrl(nota.memberPhone, formatMonthlyNotaWhatsAppMessage(nota))}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-full bg-subtle hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Kirim via WA</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Nota Bulanan (PDF)</span>
          </button>
        </div>

        <div
          id="printableReceiptArea"
          className="bg-surface rounded-3xl p-7 shadow-ambient border-2 border-forest space-y-5"
        >
          <div className="flex items-start justify-between border-b-2 border-forest pb-4">
            <div>
              <h2 className="font-extrabold text-lg text-forest uppercase">
                Nota Pembayaran Bulanan
              </h2>
              <p className="text-xs font-semibold text-muted">
                Koperasi Maju Bersama • Perum CD Bethesda Yogyakarta
              </p>
            </div>
            <div className="text-right text-xs">
              <span className="px-3 py-1 rounded-full bg-cream text-forest font-extrabold uppercase">
                {nota.periodLabel}
              </span>
              <p className="font-mono font-bold text-forest mt-1">
                {nota.memberNumber} — {nota.memberName}
              </p>
            </div>
          </div>

          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-sage/25 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-2 text-left">Uraian Setoran / Pembayaran</th>
                <th className="py-2 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10">
              {notaLines.map(([label, amount]) => (
                <tr key={label} className={amount === 0 ? 'opacity-50' : ''}>
                  <td className="py-1.5 font-semibold text-ink">{label}</td>
                  <td className="py-1.5 text-right font-mono font-bold text-forest num-strict">
                    {amount > 0 ? formatRp(amount) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-4 rounded-2xl bg-cream/60 border border-gold space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-forest">Total Setoran Bulan Ini</span>
              <strong className="font-mono text-forest num-strict">
                {formatRp(nota.totalSetoran)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-rose-700">Ambil Tabungan / Pencairan Dana</span>
              <strong className="font-mono text-rose-700 num-strict">
                -{formatRp(nota.pengambilanTabungan)}
              </strong>
            </div>
            <div className="flex justify-between pt-2 border-t border-gold text-sm">
              <span className="font-extrabold text-forest uppercase">Total Bayar Bersih</span>
              <strong className="font-mono font-extrabold text-lg text-forest num-strict">
                {formatRp(nota.totalBayarBersih)}
              </strong>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-sage/20 text-xs text-muted">
            <p className="font-mono text-[11px]">SAH & TERCATAT OTOMATIS DI BUKU KAS BULANAN</p>
            <div className="text-center">
              <p className="font-semibold text-ink">Bendahara Koperasi,</p>
              <p className="font-extrabold text-forest mt-4 underline">{currentUser.nama}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
