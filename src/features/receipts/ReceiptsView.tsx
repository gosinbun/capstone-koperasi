import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSingleEntryLedger } from '../../hooks/useSingleEntryLedger';
import { formatRp } from '../../utils/formatters';
import { MonthlyMemberReceipt } from './MonthlyMemberReceipt';

export const ReceiptsView: React.FC = () => {
  const currentUser = useAppStore((s) => s.currentUser);
  const selectedReceiptTxId = useAppStore((s) => s.selectedReceiptTxId);
  const updateStoreData = useAppStore((s) => s.updateStoreData);
  const { ledger } = useSingleEntryLedger();
  const [mode, setMode] = useState<'nota_bulanan' | 'per_transaksi'>('nota_bulanan');

  const selected =
    ledger.find((x) => x.id === selectedReceiptTxId) || ledger[ledger.length - 1];

  return (
    <div className="space-y-5 fade-in print:space-y-0">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setMode('nota_bulanan')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition ${
            mode === 'nota_bulanan'
              ? 'bg-forest text-gold shadow-sm'
              : 'bg-surface border border-sage/20 text-forest hover:bg-cream/60'
          }`}
        >
          Nota Bulanan Anggota (Gabungan + WA)
        </button>
        <button
          type="button"
          onClick={() => setMode('per_transaksi')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition ${
            mode === 'per_transaksi'
              ? 'bg-forest text-gold shadow-sm'
              : 'bg-surface border border-sage/20 text-forest hover:bg-cream/60'
          }`}
        >
          Kwitansi per Transaksi Satuan
        </button>
      </div>

      {mode === 'nota_bulanan' ? (
        <MonthlyMemberReceipt />
      ) : !selected ? null : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
      <div className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4 print:hidden">
        <h3 className="font-extrabold text-base text-ink">Pilih Transaksi Tersimpan</h3>
        <p className="text-xs text-muted">
          Bukti pembayaran di-generate otomatis dari metadata transaksi tanpa membuat pencatatan
          ganda (BR-12).
        </p>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {ledger
            .slice()
            .reverse()
            .map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateStoreData({ selectedReceiptTxId: item.id })}
                  className={`w-full p-3 rounded-2xl text-left border transition ${
                    isSelected
                      ? 'bg-forest text-gold border-forest'
                      : 'bg-subtle/60 hover:bg-cream/50 text-ink border-sage/20'
                  }`}
                >
                  <div className="flex justify-between text-xs font-mono font-bold">
                    <span>{item.id}</span>
                    <span>{item.tanggal}</span>
                  </div>
                  <p
                    className={`text-xs font-extrabold mt-1 ${
                      isSelected ? 'text-surface' : 'text-forest'
                    }`}
                  >
                    {item.anggota}
                  </p>
                  <p className="text-[11px] opacity-80 num-strict">
                    {item.keterangan} • {formatRp(item.nominal)}
                  </p>
                </button>
              );
            })}
        </div>
      </div>

      <div className="lg:col-span-8 space-y-4 print:space-y-0 print-receipt-stage">
        <div className="flex justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Kwitansi / Simpan PDF (US-09)</span>
          </button>
        </div>

        <div
          id="printableReceiptArea"
          className="bg-surface rounded-3xl p-8 shadow-ambient border-2 border-forest space-y-6"
        >
          <div className="flex items-start justify-between border-b-2 border-forest pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-forest text-gold flex items-center justify-center font-extrabold text-xl">
                KM
              </div>
              <div>
                <h2 className="font-extrabold text-lg text-forest uppercase">
                  Koperasi Maju Bersama
                </h2>
                <p className="text-xs font-semibold text-muted">
                  Perum CD Bethesda • Yogyakarta
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 rounded-full bg-cream text-forest font-extrabold text-xs uppercase">
                Bukti Pembayaran Sah
              </span>
              <p className="font-mono font-bold text-xs text-forest mt-1">
                No. Ref: {selected.id}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-subtle">
              <p className="text-muted font-semibold">Telah Diterima Dari / Kepada:</p>
              <p className="font-extrabold text-sm text-ink mt-0.5">{selected.anggota}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-subtle">
              <p className="text-muted font-semibold">Tanggal & Modul Transaksi:</p>
              <p className="font-mono font-bold text-sm text-forest mt-0.5">
                {selected.tanggal} ({selected.modul})
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-cream/60 border border-gold flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-forest uppercase">Uraian Pembayaran</p>
              <p className="text-sm font-bold text-ink mt-0.5">{selected.keterangan}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs font-bold text-forest uppercase">Total Nominal</p>
              <p className="font-mono font-extrabold text-2xl text-forest num-strict">
                {formatRp(selected.nominal)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-sage/20 text-xs text-muted">
            <div>
              <p>Dicetak otomatis melalui Sistem Single-Entry Koperasi Maju Bersama.</p>
              <p className="font-mono text-[11px]">
                Status Verifikasi: SAH & TERCATAT DI BUKU KAS
              </p>
            </div>
            <div className="text-center">
              <p className="font-semibold text-ink">Bendahara Koperasi,</p>
              <p className="font-extrabold text-forest mt-6 underline">{currentUser.nama}</p>
            </div>
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
