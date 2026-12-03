import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TabunganTransaction } from '../../types';
import { getMemberAllFundBalance } from '../../services/calculationEngine';
import { formatMonthPeriod, formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { DepositsFormDrawer } from './DepositsFormDrawer';

export const DepositsView: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const tabungan = useAppStore((s) => s.tabungan);
  const simpanan = useAppStore((s) => s.simpanan);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TabunganTransaction | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');

  const topBalanceMembers = anggota
    .filter((a) => a.status === 'Aktif')
    .map((a) => ({
      anggota: a,
      saldo: getMemberAllFundBalance(tabungan, simpanan, a.id, 'Tabungan Bulanan'),
    }))
    .sort((a, b) => b.saldo - a.saldo)
    .slice(0, 4);
  const availablePeriods = Array.from(
    new Set(tabungan.map((t) => t.tanggal_transaksi.slice(0, 7)))
  ).sort((a, b) => b.localeCompare(a));

  const filteredTabungan =
    selectedPeriod === 'ALL'
      ? tabungan
      : tabungan.filter((t) => t.tanggal_transaksi.startsWith(selectedPeriod));

  const getMemberName = (anggotaId: number) => {
    return (
      anggota.find((a) => Number(a.id) === Number(anggotaId))?.nama_anggota ||
      'Anggota Tidak Dikenal'
    );
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topBalanceMembers.map(({ anggota: a, saldo }) => (
          <div
            key={a.id}
            className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15"
          >
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-subtle text-forest">
              {a.nomor_anggota}
            </span>
            <p className="font-extrabold text-sm text-ink mt-1.5">{a.nama_anggota}</p>
            <p className="text-[11px] text-muted mt-1">Saldo Tabungan / Sukarela:</p>
            <p className="font-mono font-extrabold text-xl text-forest num-strict">
              {formatRp(saldo)}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Mutasi Setoran & Penarikan Tabungan Bulanan (US-04)
            </h3>
            <p className="text-xs text-muted">
              Pencatatan mutasi tabungan bulanan anggota per periode pertemuan. Sistem otomatis
              memblokir penarikan apabila saldo berjalan tidak mencukupi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Periode Bulan Tabungan"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2.5 rounded-full bg-subtle border border-sage/30 text-xs font-bold text-forest"
            >
              <option value="ALL">Semua Periode Bulan</option>
              {availablePeriods.map((period) => (
                <option key={period} value={period}>
                  {formatMonthPeriod(period)}
                </option>
              ))}
            </select>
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID Transaksi</th>
                <th className="py-3 px-3">Periode & Tanggal</th>
                <th className="py-3 px-3">Anggota</th>
                <th className="py-3 px-3">Jenis Mutasi</th>
                <th className="py-3 px-3 text-right">Nominal Transaksi</th>
                <th className="py-3 px-3 text-right">Snapshot Sisa Saldo</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {filteredTabungan.length > 0 ? (
                filteredTabungan.map((t) => (
                  <tr key={t.id} className="hover:bg-subtle/60 transition">
                    <td className="py-3.5 px-3 font-mono font-bold text-forest">{t.id}</td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-ink">{formatMonthPeriod(t.tanggal_transaksi)}</p>
                      <p className="font-mono text-[11px] text-muted">{t.tanggal_transaksi}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-ink">{getMemberName(t.anggota_id)}</p>
                      {t.is_koreksi && (
                        <AuditBadgeButton
                          txId={t.id}
                          moduleName="Tabungan Bulanan"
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
                      <p className="text-[10px] font-semibold text-muted mt-1">
                        {t.sumber_dana || 'Tabungan Bulanan'} • {t.metode_bayar || 'Tunai'}
                      </p>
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
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-muted">
                    Belum ada mutasi tabungan bulanan pada periode ini.
                  </td>
                </tr>
              )}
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
