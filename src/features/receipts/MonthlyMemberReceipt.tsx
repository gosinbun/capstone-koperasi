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

  // Format 13 pos resmi sesuai nota fisik Koperasi Maju Bersama
  const coreNotaLines: Array<[number, string, number, string?]> = [
    [1, 'Arisan', nota.arisanReguler],
    [2, 'Arisan Emas', nota.arisanEmas],
    [3, 'Simpanan Pokok', nota.simpananPokok],
    [4, 'Simpanan Wajib', nota.simpananWajib],
    [5, 'Simpanan Sukarela', nota.simpananSukarela],
    [6, 'Simpanan Berjangka', nota.simpananBerjangka],
    [7, 'Sosial', nota.iuranSosial],
    [
      8,
      'Angsuran Reguler',
      nota.angsuranReguler,
      nota.angsuranRegulerKe ? `ke-${nota.angsuranRegulerKe}` : undefined,
    ],
    [9, 'Bunga Reguler', nota.bungaReguler],
    [10, 'Denda Reguler', nota.dendaReguler],
    [11, 'Sebrakan', nota.angsuranSebrakan],
    [12, 'Bunga Sebrakan', nota.bungaSebrakan],
    [13, 'Denda Sebrakan', nota.dendaSebrakan],
  ];

  // Tampilkan pos tambahan hanya jika ada nominal di bulan terpilih agar nota tetap ringkas
  const extraLines: Array<[string, number]> = [
    ['Titipan Ibu-ibu', nota.titipanIbuIbu],
    ['Setoran Tabungan Bulanan', nota.setoranTabungan],
    ['Setoran Tabungan Emas', nota.setoranEmas],
  ].filter(([, amount]) => Number(amount) > 0) as Array<[string, number]>;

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
      {/* Ukuran kertas nota kecil sesuai format cetak fisik Koperasi Maju Bersama (127mm x 203mm / 5x8 in) */}
      <style>{`@media print { @page { size: 127mm 203mm; margin: 5mm; } }`}</style>

      <div className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4 print:hidden self-start">
        <h3 className="font-extrabold text-base text-ink">Pilih Anggota & Bulan</h3>
        <p className="text-xs text-muted">
          Merangkum seluruh transaksi anggota dalam satu bulan menjadi 1 lembar Nota Kecil resmi
          koperasi (ukuran 5×8 inci / 127×203 mm) beserta rincian sisa tabungan.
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

      <div className="lg:col-span-8 space-y-4 print:space-y-0 print-receipt-small-stage">
        <div className="flex flex-wrap justify-end gap-2 print:hidden">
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
            <span>Cetak Nota Kecil (PDF)</span>
          </button>
        </div>

        {/* Kartu Nota Kecil terpusat (format slip Koperasi Maju Bersama) */}
        <div
          id="printableReceiptArea"
          className="w-full max-w-[430px] mx-auto bg-surface rounded-2xl p-5 shadow-ambient border-2 border-forest space-y-3 print:rounded-xl print:p-3.5 print:space-y-2 print:border-[1.5px]"
        >
          {/* Kop Mini Center */}
          <div className="text-center border-b border-forest/30 pb-2 print:pb-1.5">
            <div className="inline-flex items-center justify-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-forest text-gold font-extrabold text-[11px] flex items-center justify-center">
                KM
              </span>
              <span className="font-extrabold text-base text-forest tracking-tight print:text-sm">
                Maju Bersama
              </span>
            </div>
            <p className="text-[10px] font-semibold text-muted tracking-wide">
              Arisan & Simpan Pinjam • Perum CD Bethesda
            </p>
            <p className="text-xs font-extrabold text-forest uppercase underline underline-offset-4 mt-1.5 print:text-[11px] print:mt-1">
              Nota Pembayaran
            </p>
          </div>

          {/* Info Anggota 3 Baris Rapi */}
          <div className="grid grid-cols-[88px_10px_1fr] gap-y-0.5 text-[11px] leading-snug print:text-[10px]">
            <span className="font-bold text-ink">Bulan</span>
            <span className="font-bold text-muted">:</span>
            <span className="font-bold text-forest">{nota.periodLabel}</span>

            <span className="font-bold text-ink">No. Anggota</span>
            <span className="font-bold text-muted">:</span>
            <span className="font-mono font-bold text-ink">{nota.memberNumber}</span>

            <span className="font-bold text-ink">Nama</span>
            <span className="font-bold text-muted">:</span>
            <span className="font-extrabold text-ink">{nota.memberName}</span>
          </div>

          {/* Tabel 13 Pos Resmi */}
          <table className="w-full text-[11px] border-collapse print:text-[10px]">
            <thead>
              <tr className="border-y border-forest/30 text-[10px] font-extrabold text-forest print:text-[9.5px]">
                <th className="py-1 text-left w-7">No</th>
                <th className="py-1 text-left">Uraian</th>
                <th className="py-1 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10">
              {coreNotaLines.map(([no, label, amount, note]) => (
                <tr key={no} className={amount === 0 ? 'opacity-55' : ''}>
                  <td className="py-[2.5px] font-mono text-muted print:py-[1.5px]">{no}</td>
                  <td className="py-[2.5px] font-semibold text-ink print:py-[1.5px]">
                    <span>{label}</span>
                    {note && (
                      <span className="ml-1.5 font-mono text-[9.5px] font-bold text-sage-dark">
                        ({note})
                      </span>
                    )}
                  </td>
                  <td className="py-[2.5px] text-right font-mono font-bold text-forest num-strict print:py-[1.5px]">
                    {amount > 0 ? formatRp(amount) : '-'}
                  </td>
                </tr>
              ))}
              {extraLines.map(([label, amount], i) => (
                <tr key={label}>
                  <td className="py-[2.5px] font-mono text-muted print:py-[1.5px]">{14 + i}</td>
                  <td className="py-[2.5px] font-semibold text-ink print:py-[1.5px]">{label}</td>
                  <td className="py-[2.5px] text-right font-mono font-bold text-forest num-strict print:py-[1.5px]">
                    {formatRp(amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Ringkasan Total & Bayar Tunai */}
          <div className="border-t border-forest/30 pt-1.5 space-y-1 text-[11px] print:text-[10px] print:pt-1">
            <div className="flex justify-between">
              <span className="font-bold text-ink pl-7">Total</span>
              <strong className="font-mono font-extrabold text-forest num-strict">
                {formatRp(nota.totalSetoran)}
              </strong>
            </div>
            <div className="flex justify-between text-muted">
              <span>Ambil Tabungan</span>
              <span className="font-mono font-semibold text-rose-700 num-strict">
                {nota.pengambilanTabunganBulanan > 0
                  ? `-${formatRp(nota.pengambilanTabunganBulanan)}`
                  : '-'}
              </span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Ambil Simp. Berjangka</span>
              <span className="font-mono font-semibold text-rose-700 num-strict">
                {nota.pengambilanSimpananBerjangka > 0
                  ? `-${formatRp(nota.pengambilanSimpananBerjangka)}`
                  : '-'}
              </span>
            </div>
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded-xl bg-cream/70 border border-gold text-xs print:py-1 print:text-[11px]">
              <span className="font-extrabold text-forest">Bayar Tunai / Bersih</span>
              <strong className="font-mono font-extrabold text-sm text-forest num-strict print:text-xs">
                {formatRp(nota.totalBayarBersih)}
              </strong>
            </div>
          </div>

          {/* Garis Pembatas Bagian Nota Pengambilan / Sisa Saldo */}
          <div className="border-t-2 border-dashed border-sage/40 pt-2 space-y-1.5 print:pt-1.5 print:space-y-1">
            <p className="text-center text-[11px] font-extrabold text-forest uppercase underline underline-offset-4 print:text-[10px]">
              Nota Pengambilan & Sisa Saldo
            </p>
            <div className="space-y-0.5 text-[11px] print:text-[10px]">
              <div className="flex justify-between">
                <span className="text-ink font-semibold">Saldo Tabungan</span>
                <span className="font-mono font-bold text-ink num-strict">
                  {nota.saldoTabunganSebelum > 0 ? formatRp(nota.saldoTabunganSebelum) : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Saldo Simp. Berjangka</span>
                <span className="font-mono font-semibold text-muted num-strict">
                  {nota.saldoBerjangkaSebelum > 0 ? formatRp(nota.saldoBerjangkaSebelum) : '-'}
                </span>
              </div>
              <div className="flex justify-between italic text-muted pt-0.5">
                <span>Ambil Tabungan</span>
                <span className="font-mono num-strict">
                  {nota.pengambilanTabunganBulanan > 0
                    ? formatRp(nota.pengambilanTabunganBulanan)
                    : '-'}
                </span>
              </div>
              <div className="flex justify-between italic text-muted">
                <span>Ambil Simp. Berjangka</span>
                <span className="font-mono num-strict">
                  {nota.pengambilanSimpananBerjangka > 0
                    ? formatRp(nota.pengambilanSimpananBerjangka)
                    : '-'}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-sage/25 font-extrabold text-forest">
                <span>SISA Saldo Tabungan</span>
                <span className="font-mono num-strict">
                  {nota.sisaSaldoTabungan > 0 ? formatRp(nota.sisaSaldoTabungan) : '-'}
                </span>
              </div>
              <div className="flex justify-between text-ink font-bold">
                <span>SISA Simp. Berjangka</span>
                <span className="font-mono num-strict">
                  {nota.sisaSaldoBerjangka > 0 ? formatRp(nota.sisaSaldoBerjangka) : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Ringkas */}
          <div className="flex items-end justify-between pt-1.5 border-t border-sage/25 text-[10px] text-muted print:text-[9px] print:pt-1">
            <span className="font-mono">SAH • TERCATAT DI BUKU KAS</span>
            <div className="text-right">
              <p className="text-ink font-semibold">Bendahara,</p>
              <p className="font-extrabold text-forest underline mt-2 print:mt-3">
                {currentUser.nama}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
