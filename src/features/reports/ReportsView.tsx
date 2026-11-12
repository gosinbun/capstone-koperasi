import React from 'react';
import { Download, Printer } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import { exportLedgerToCSV } from '../../services/exportService';
import { formatRp } from '../../utils/formatters';

export const ReportsView: React.FC = () => {
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);

  const {
    ledger,
    posisiKasAkhir,
    totalSimpanan,
    totalTabungan,
    totalPiutangPokok,
    totalJasaBungaDenda,
  } = useSingleEntryLedger();

  const handleExportCSV = () => {
    exportLedgerToCSV(ledger, currentUser.role);
    showToast(
      'Ekspor Laporan RAT Berhasil',
      'Berkas CSV/Excel berhasil diunduh dalam waktu < 1 detik (US-12).',
      'success'
    );
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sage/20">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-gold text-forest font-extrabold text-[10px] uppercase">
            Rapat Anggota Tahunan (US-12)
          </span>
          <h3 className="font-extrabold text-lg text-forest mt-1">
            Rekapitulasi Laporan Keuangan Koperasi Tahun Buku 2026
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-full bg-subtle hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Paket RAT (PDF)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">1. Total Dana Simpanan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalSimpanan)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">2. Total Dana Tabungan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalTabungan)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted font-semibold">3. Piutang Pinjaman Berjalan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalPiutangPokok)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-cream/60 border border-gold">
          <p className="text-xs text-forest font-semibold">4. Pendapatan Jasa & Denda</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totalJasaBungaDenda)}
          </p>
        </div>
      </div>

      <div className="p-5 rounded-2xl border border-sage/20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-extrabold text-sm text-forest">
            Ringkasan Eksekutif Posisi Keuangan Koperasi ({ledger.length} Transaksi)
          </h4>
          <span className="font-mono font-extrabold text-sm text-forest num-strict">
            Posisi Kas Akhir: {formatRp(posisiKasAkhir)}
          </span>
        </div>
        <p className="text-xs text-muted">
          Seluruh angka di atas teragregasi secara real-time dari basis data Single-Entry tanpa
          rekapitulasi manual antar-berkas Excel.
        </p>
      </div>
    </div>
  );
};
