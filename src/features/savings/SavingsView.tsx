import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SimpananTransaction } from '../../types';
import { formatMonthPeriod, formatRp } from '../../utils/formatters';
import { getSimpananRowTotal } from '../../services/calculationEngine';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { SavingsFormDrawer } from './SavingsFormDrawer';

export const SavingsView: React.FC = () => {
  const simpanan = useAppStore((s) => s.simpanan);
  const anggota = useAppStore((s) => s.anggota);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<SimpananTransaction | null>(null);
  const [activeTab, setActiveTab] = useState<'utama' | 'khusus'>('utama');
  const availablePeriods = Array.from(
    new Set(simpanan.map((s) => s.tanggal_transaksi.slice(0, 7)))
  ).sort((a, b) => b.localeCompare(a));
  const [selectedPeriod, setSelectedPeriod] = useState<string>(availablePeriods[0] || 'ALL');
  const getTxSeq = (id: string) => {
    const match = id.match(/(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  };
  const visibleSimpanan = (
    selectedPeriod === 'ALL'
      ? simpanan
      : simpanan.filter((s) => s.tanggal_transaksi.startsWith(selectedPeriod))
  )
    .slice()
    .sort((a, b) => {
      const dateCmp = b.tanggal_transaksi.localeCompare(a.tanggal_transaksi);
      if (dateCmp !== 0) return dateCmp;
      return getTxSeq(b.id) - getTxSeq(a.id);
    });

  const totPokok = simpanan.reduce((s, x) => s + Number(x.simpanan_pokok), 0);
  const totWajib = simpanan.reduce((s, x) => s + Number(x.simpanan_wajib), 0);
  const totSukarela = simpanan.reduce(
    (s, x) => s + Number(x.simpanan_sukarela) + Number(x.bunga_simpanan_sukarela),
    0
  );
  const totKhusus = simpanan.reduce(
    (s, x) =>
      s +
      Number(x.iuran_sosial || 0) +
      Number(x.simpanan_berjangka || 0) +
      Number(x.titipan_ibu_ibu || 0),
    0
  );

  const getMemberName = (anggotaId: number) =>
    anggota.find((a) => Number(a.id) === Number(anggotaId))?.nama_anggota ||
    'Anggota Tidak Dikenal';

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Simpanan Pokok</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totPokok)}
          </p>
        </div>
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Simpanan Wajib</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totWajib)}
          </p>
        </div>
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Sukarela + Bunga</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totSukarela)}
          </p>
        </div>
        <div className="bg-cream/60 rounded-3xl p-5 shadow-ambient border border-gold">
          <p className="text-xs font-bold text-forest uppercase">Sosial, Berjangka & Titipan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(totKhusus)}
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('utama')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                activeTab === 'utama' ? 'bg-forest text-gold' : 'bg-subtle text-forest'
              }`}
            >
              Simpanan & Sosial
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('khusus')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                activeTab === 'khusus' ? 'bg-forest text-gold' : 'bg-subtle text-forest'
              }`}
            >
              Berjangka & Titipan Ibu-ibu
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Periode Simpanan"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2 rounded-full bg-subtle border border-sage/30 text-xs font-bold text-forest"
            >
              <option value="ALL">Semua Periode ({simpanan.length})</option>
              {availablePeriods.map((p) => (
                <option key={p} value={p}>
                  {formatMonthPeriod(p)}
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
              <span>Catat Setoran Simpanan</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID & Tanggal</th>
                <th className="py-3 px-3">Anggota</th>
                {activeTab === 'utama' ? (
                  <>
                    <th className="py-3 px-3 text-right">Pokok</th>
                    <th className="py-3 px-3 text-right">Wajib</th>
                    <th className="py-3 px-3 text-right">Sukarela + Bunga</th>
                    <th className="py-3 px-3 text-right">Iuran Sosial</th>
                  </>
                ) : (
                  <>
                    <th className="py-3 px-3 text-right">Simp. Berjangka</th>
                    <th className="py-3 px-3 text-right">Titipan Ibu-ibu</th>
                    <th className="py-3 px-3 text-right">Iuran Sosial</th>
                  </>
                )}
                <th className="py-3 px-3 text-right">Total Mutasi</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {visibleSimpanan.map((s) => {
                const total = getSimpananRowTotal(s);
                return (
                  <tr key={s.id} className="hover:bg-subtle/60 transition">
                    <td className="py-3.5 px-3">
                      <p className="font-mono font-bold text-forest">{s.id}</p>
                      <p className="font-mono text-[11px] text-muted">
                        {s.tanggal_transaksi} • {s.metode_bayar || 'Tunai'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-ink">{getMemberName(s.anggota_id)}</p>
                      {s.is_koreksi && (
                        <AuditBadgeButton
                          txId={s.id}
                          moduleName="Simpanan"
                          koreksiInfo={s.koreksi_info}
                        />
                      )}
                    </td>
                    {activeTab === 'utama' ? (
                      <>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.simpanan_pokok)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.simpanan_wajib)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.simpanan_sukarela + s.bunga_simpanan_sukarela)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.iuran_sosial || 0)}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.simpanan_berjangka || 0)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.titipan_ibu_ibu || 0)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono num-strict">
                          {formatRp(s.iuran_sosial || 0)}
                        </td>
                      </>
                    )}
                    <td className="py-3.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                      {formatRp(total)}
                    </td>
                    <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTx(s);
                          setDrawerOpen(true);
                        }}
                        className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                      >
                        Koreksi
                      </button>
                      <button
                        type="button"
                        onClick={() => printReceiptForTx(s.id)}
                        className="px-3 py-1 rounded-full bg-subtle hover:bg-forest hover:text-gold text-forest font-bold text-[11px] transition"
                      >
                        Kwitansi
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <SavingsFormDrawer
        isOpen={drawerOpen}
        editingTx={editingTx}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
