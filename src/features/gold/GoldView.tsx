import React, { useState } from 'react';
import { Coins } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TabunganEmasTransaction } from '../../types';
import { formatGram, formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { GoldFormDrawer } from './GoldFormDrawer';

export const GoldView: React.FC = () => {
  const tabunganEmas = useAppStore((s) => s.tabungan_emas);
  const anggota = useAppStore((s) => s.anggota);
  const hargaEmasPerGram = useAppStore((s) => s.hargaEmasPerGram);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TabunganEmasTransaction | null>(null);

  const getMemberName = (anggotaId: number) =>
    anggota.find((a) => Number(a.id) === Number(anggotaId))?.nama_anggota ||
    'Anggota Tidak Dikenal';

  return (
    <div className="space-y-6 fade-in">
      <div className="bg-cream/65 rounded-3xl p-6 shadow-ambient border border-gold flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-forest text-gold text-[10px] font-extrabold uppercase">
            Patokan Konversi Mitra
          </span>
          <h3 className="font-extrabold text-lg text-forest mt-1">
            Harga Acuan Emas Koperasi Saat Ini:{' '}
            <span className="font-mono num-strict">{formatRp(hargaEmasPerGram)} / gram</span>
          </h3>
          <p className="text-xs text-ink">
            Setiap input nominal Rupiah atau Gram Emas dikonversi dengan presisi 4 digit desimal
            sesuai Physical Schema Bab IV.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setDrawerOpen(true);
          }}
          className="px-5 py-3 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 shadow-sm transition"
        >
          <Coins className="w-4 h-4" />
          <span>Catat Setoran / Penarikan Emas</span>
        </button>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <h3 className="font-extrabold text-base text-ink">
          Riwayat Mutasi Tabungan Emas Anggota
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID & Tanggal</th>
                <th className="py-3 px-3">Anggota</th>
                <th className="py-3 px-3">Jenis</th>
                <th className="py-3 px-3 text-right">Gram Emas</th>
                <th className="py-3 px-3 text-right">Harga / Gram Saat Transaksi</th>
                <th className="py-3 px-3 text-right">Nilai Konversi Rupiah</th>
                <th className="py-3 px-3 text-right">Total Saldo Emas</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {tabunganEmas.map((te) => (
                <tr key={te.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3">
                    <p className="font-mono font-bold text-forest">{te.id}</p>
                    <p className="font-mono text-[11px] text-muted">{te.tanggal_transaksi}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-ink">{getMemberName(te.anggota_id)}</p>
                    {te.is_koreksi && (
                      <AuditBadgeButton
                        txId={te.id}
                        moduleName="Tabungan Emas"
                        koreksiInfo={te.koreksi_info}
                      />
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        te.jenis_transaksi === 'Setoran'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {te.jenis_transaksi}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-forest num-strict">
                    {formatGram(te.gram_emas)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(te.harga_emas_saat_transaksi)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-extrabold text-ink num-strict">
                    {formatRp(te.nilai_konversi_rupiah)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                    {formatGram(te.total_saldo_emas)}
                  </td>
                  <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTx(te);
                        setDrawerOpen(true);
                      }}
                      className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                    >
                      Koreksi
                    </button>
                    <button
                      type="button"
                      onClick={() => printReceiptForTx(te.id)}
                      className="px-3 py-1 rounded-full bg-subtle hover:bg-forest hover:text-gold text-forest font-bold text-[11px] transition"
                    >
                      Kwitansi
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <GoldFormDrawer
        isOpen={drawerOpen}
        editingTx={editingTx}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
