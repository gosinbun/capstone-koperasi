import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TabunganTransaction } from '../../types';
import { getMemberTabunganBalance } from '../../services/calculationEngine';
import { formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { DepositsFormDrawer } from './DepositsFormDrawer';

export const DepositsView: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const tabungan = useAppStore((s) => s.tabungan);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TabunganTransaction | null>(null);

  const activeMembers = anggota.filter((a) => a.status === 'Aktif');

  const getMemberName = (anggotaId: number) => {
    return (
      anggota.find((a) => Number(a.id) === Number(anggotaId))?.nama_anggota ||
      'Anggota Tidak Dikenal'
    );
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeMembers.map((a) => (
          <div
            key={a.id}
            className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15"
          >
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-subtle text-forest">
              {a.nomor_anggota}
            </span>
            <p className="font-extrabold text-sm text-ink mt-1.5">{a.nama_anggota}</p>
            <p className="text-[11px] text-muted mt-1">Saldo Berjalan:</p>
            <p className="font-mono font-extrabold text-xl text-forest num-strict">
              {formatRp(getMemberTabunganBalance(tabungan, a.id))}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Mutasi Setoran & Penarikan Tabungan (US-04)
            </h3>
            <p className="text-xs text-muted">
              Sistem otomatis memblokir penarikan apabila saldo berjalan anggota tidak mencukupi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setDrawerOpen(true);
            }}
            className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Setoran / Penarikan</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID Transaksi</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Anggota</th>
                <th className="py-3 px-3">Jenis Mutasi</th>
                <th className="py-3 px-3 text-right">Nominal Transaksi</th>
                <th className="py-3 px-3 text-right">Snapshot Sisa Saldo</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {tabungan.map((t) => (
                <tr key={t.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3 font-mono font-bold text-forest">{t.id}</td>
                  <td className="py-3.5 px-3 font-mono text-muted">{t.tanggal_transaksi}</td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-ink">{getMemberName(t.anggota_id)}</p>
                    {t.is_koreksi && (
                      <AuditBadgeButton
                        txId={t.id}
                        moduleName="Tabungan"
                        koreksiInfo={t.koreksi_info}
                      />
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-3 py-1 rounded-full font-bold text-[11px] ${
                        t.jenis_transaksi === 'Setoran'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.jenis_transaksi}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold num-strict">
                    {formatRp(t.nominal)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                    {formatRp(t.sisa_saldo)}
                  </td>
                  <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTx(t);
                        setDrawerOpen(true);
                      }}
                      className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                    >
                      Koreksi
                    </button>
                    <button
                      type="button"
                      onClick={() => printReceiptForTx(t.id)}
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

      <DepositsFormDrawer
        isOpen={drawerOpen}
        editingTx={editingTx}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
