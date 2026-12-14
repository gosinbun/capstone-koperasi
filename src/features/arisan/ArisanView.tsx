import React, { useState } from 'react';
import { Plus, Sparkles, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PembayaranArisan } from '../../types';
import { formatMonthPeriod, formatRp, sortNewestFirst } from '../../utils/formatters';
import { StubExtendedService } from '../../services/stubExtendedService';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { ArisanPaymentDrawer } from './ArisanPaymentDrawer';
import { ArisanGroupDrawer } from './ArisanGroupDrawer';

export const ArisanView: React.FC = () => {
  const arisan = useAppStore((s) => s.arisan);
  const pesertaArisan = useAppStore((s) => s.peserta_arisan);
  const pembayaranArisan = useAppStore((s) => s.pembayaran_arisan);
  const anggota = useAppStore((s) => s.anggota);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);
  const showToast = useAppStore((s) => s.showToast);

  const [paymentDrawerOpen, setPaymentDrawerOpen] = useState(false);
  const [groupDrawerOpen, setGroupDrawerOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PembayaranArisan | null>(null);
  const arisanPeriods = Array.from(
    new Set(pembayaranArisan.map((p) => p.tanggal_bayar.slice(0, 7)))
  ).sort((a, b) => b.localeCompare(a));
  const [selectedPeriod, setSelectedPeriod] = useState<string>(arisanPeriods[0] || 'ALL');
  const visiblePayments = sortNewestFirst(
    selectedPeriod === 'ALL'
      ? pembayaranArisan
      : pembayaranArisan.filter((p) => p.tanggal_bayar.startsWith(selectedPeriod)),
    (p) => p.tanggal_bayar,
    (p) => p.id
  );

  const getMember = (anggotaId: number) =>
    anggota.find((a) => Number(a.id) === Number(anggotaId)) || {
      nama_anggota: 'Anggota Tidak Dikenal',
      nomor_anggota: '-',
    };

  const handleUndi = async (arisanId: number) => {
    const res = await StubExtendedService.undiPemenangArisan(arisanId);
    if (!res.success || !res.data) {
      showToast('Semua Peserta Sudah Menang', res.message, 'warning');
      return;
    }
    const m = getMember(res.data.anggota_id);
    showToast(
      'Pengundian & Pencairan Arisan Berhasil!',
      `${m.nama_anggota} terpilih sebagai Pemenang Ke-${res.data.urutan_pemenang}. ${res.message}`,
      'success'
    );
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {arisan.map((g) => {
          const peserta = pesertaArisan
            .filter((p) => Number(p.arisan_id) === Number(g.id))
            .slice()
            .sort((a, b) => {
              const aWin = a.status === 'Pemenang' ? 0 : 1;
              const bWin = b.status === 'Pemenang' ? 0 : 1;
              if (aWin !== bWin) return aWin - bWin;
              if (aWin === 0 && bWin === 0) {
                return Number(a.urutan_pemenang || 0) - Number(b.urutan_pemenang || 0);
              }
              return a.id - b.id;
            });
          const isEmas = g.jenis_arisan === 'Emas';
          const totalPoolPutaran = peserta.length * Number(g.nominal_iuran);
          const danaBersihPemenang = Math.max(0, totalPoolPutaran - Number(g.potongan_arisan));

          return (
            <div
              key={g.id}
              className={`${
                isEmas ? 'bg-cream/55 border-gold' : 'bg-surface border-sage/15'
              } rounded-3xl p-6 shadow-ambient border space-y-4`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      isEmas ? 'bg-forest text-gold' : 'bg-sage/20 text-forest'
                    }`}
                  >
                    Kategori: Arisan {g.jenis_arisan}
                  </span>
                  <h3 className="font-extrabold text-base text-forest mt-1.5">
                    {g.nama_kelompok}
                  </h3>
                  <p className="text-xs text-muted">
                    Jadwal Undian: <strong className="font-mono">{g.tanggal_pengundian}</strong> •
                    Potongan Admin:{' '}
                    <strong className="font-mono num-strict">
                      {formatRp(g.potongan_arisan)}
                    </strong>{' '}
                    • Terima Bersih:{' '}
                    <strong className="font-mono text-forest num-strict">
                      {formatRp(danaBersihPemenang)}
                    </strong>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-muted">Iuran / Periode</p>
                  <p className="font-mono font-extrabold text-lg text-forest num-strict">
                    {formatRp(g.nominal_iuran)}
                  </p>
                </div>
              </div>

              <div className="bg-surface/90 rounded-2xl p-4 border border-sage/15">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-extrabold text-forest uppercase">
                    Daftar Peserta ({peserta.length}) & Status Undian
                  </p>
                  <button
                    type="button"
                    onClick={() => handleUndi(g.id)}
                    className="px-3.5 py-1.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-[11px] font-bold flex items-center gap-1 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Undi Pemenang Berikutnya</span>
                  </button>
                </div>
                <div className="divide-y divide-sage/10 text-xs max-h-56 overflow-y-auto pr-1">
                  {peserta.map((ps) => {
                    const m = getMember(ps.anggota_id);
                    return (
                      <div key={ps.id} className="py-2 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-ink">{m.nama_anggota}</span>
                          <span className="text-[11px] font-mono text-muted ml-1">({m.nomor_anggota})</span>
                        </div>
                        {ps.status === 'Pemenang' ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-gold text-forest font-extrabold text-[11px]">
                            🏆 Pemenang Ke-{ps.urutan_pemenang}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-subtle text-muted font-semibold text-[11px]">
                            Menunggu Undian
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Riwayat Setoran Iuran Arisan (Reguler & Emas)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Periode Iuran Arisan"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-subtle border border-sage/30 text-xs font-bold text-forest"
            >
              <option value="ALL">Semua ({pembayaranArisan.length})</option>
              {arisanPeriods.map((p) => (
                <option key={p} value={p}>{formatMonthPeriod(p)}</option>
              ))}
            </select>
            <button type="button" onClick={() => setGroupDrawerOpen(true)} className="px-4 py-2.5 rounded-full bg-subtle hover:bg-gold text-forest text-xs font-bold flex items-center gap-1.5 transition">
              <UserPlus className="w-4 h-4" />
              <span>Kelola Kelompok / Peserta</span>
            </button>
            <button type="button" onClick={() => { setEditingPayment(null); setPaymentDrawerOpen(true); }} className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 transition">
              <Plus className="w-4 h-4" />
              <span>Catat Pembayaran Iuran</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID Pembayaran</th>
                <th className="py-3 px-3">Kelompok Arisan</th>
                <th className="py-3 px-3">Peserta</th>
                <th className="py-3 px-3">Tanggal Bayar</th>
                <th className="py-3 px-3 text-right">Nominal Iuran</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {visiblePayments.map((pa) => {
                const g = arisan.find((x) => Number(x.id) === Number(pa.arisan_id)) || {
                  nama_kelompok: '-',
                  jenis_arisan: 'Reguler',
                };
                const m = getMember(pa.anggota_id);
                return (
                  <tr key={pa.id} className="hover:bg-subtle/60 transition">
                    <td className="py-3 px-3 font-mono font-bold text-forest">{pa.id}</td>
                    <td className="py-3 px-3 font-semibold text-ink">
                      {g.nama_kelompok}
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cream text-forest font-bold ml-1.5">
                        {g.jenis_arisan}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-ink">{m.nama_anggota}</p>
                      {pa.is_koreksi && (
                        <AuditBadgeButton
                          txId={pa.id}
                          moduleName="Iuran Arisan"
                          koreksiInfo={pa.koreksi_info}
                        />
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-muted">{pa.tanggal_bayar}</td>
                    <td className="py-3 px-3 text-right font-mono font-extrabold text-forest num-strict">
                      {formatRp(pa.nominal_pembayaran)}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPayment(pa);
                          setPaymentDrawerOpen(true);
                        }}
                        className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                      >
                        Koreksi
                      </button>
                      <button
                        type="button"
                        onClick={() => printReceiptForTx(pa.id)}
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

      <ArisanPaymentDrawer
        isOpen={paymentDrawerOpen}
        editingTx={editingPayment}
        onClose={() => setPaymentDrawerOpen(false)}
      />
      <ArisanGroupDrawer isOpen={groupDrawerOpen} onClose={() => setGroupDrawerOpen(false)} />
    </div>
  );
};
