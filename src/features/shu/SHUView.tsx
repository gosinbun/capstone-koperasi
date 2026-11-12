import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calculateSHU } from '../../services/calculationEngine';
import { formatRp } from '../../utils/formatters';
import { SHUFormDrawer } from './SHUFormDrawer';

export const SHUView: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const simpanan = useAppStore((s) => s.simpanan);
  const angsuran = useAppStore((s) => s.angsuran);
  const shuMeta = useAppStore((s) => s.shu_meta);
  const currentUser = useAppStore((s) => s.currentUser);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const isBendahara = currentUser.role === 'Bendahara';
  const isKetua = currentUser.role === 'Ketua';

  const { labaBerjalan, pemupukanModal, poolBagikanAnggota, allocations } = calculateSHU(
    anggota,
    simpanan,
    angsuran,
    shuMeta
  );

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Laba Tahun Lalu (2025)</p>
          <p className="font-mono font-extrabold text-xl text-ink num-strict mt-1">
            {formatRp(shuMeta.laba_tahun_lalu)}
          </p>
        </div>
        <div className="bg-forest rounded-3xl p-5 shadow-ambient text-surface">
          <p className="text-xs font-bold text-gold uppercase">SHU / Laba Berjalan (2026)</p>
          <p className="font-mono font-extrabold text-2xl text-cream num-strict mt-1">
            {formatRp(labaBerjalan)}
          </p>
        </div>
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">
            Pemupukan Modal ({shuMeta.persen_pemupukan_modal}%)
          </p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(pemupukanModal)}
          </p>
        </div>
        <div className="bg-cream/65 rounded-3xl p-5 shadow-ambient border border-gold">
          <p className="text-xs font-bold text-forest uppercase">Total Alokasi SHU Anggota</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(poolBagikanAnggota)}
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Tabel Alokasi Proporsional SHU Per Anggota (US-08)
            </h3>
            <p className="text-xs text-muted">
              Rumus Simulasi Otomatis: Proporsi Simpanan Anggota (4 Komponen) + Kontribusi Jasa
              Bunga Pinjaman yang disetor.
            </p>
          </div>
          {isBendahara && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 transition"
            >
              <Sliders className="w-4 h-4" />
              <span>Sesuaikan Parameter SHU</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">No. Anggota</th>
                <th className="py-3 px-3">Nama Anggota</th>
                <th className="py-3 px-3 text-right">Total Simpanan</th>
                <th className="py-3 px-3 text-right">Kontribusi Jasa Pinjaman</th>
                <th className="py-3 px-3 text-right">Porsi (%)</th>
                <th className="py-3 px-3 text-right">Estimasi SHU Diterima</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {allocations.map((item) => (
                <tr key={item.anggota.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3 font-mono font-bold text-forest">
                    {item.anggota.nomor_anggota}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-ink">
                    {isKetua ? (
                      <span className="px-2.5 py-1 rounded-full bg-subtle text-muted font-mono text-[11px]">
                        Anggota Terproteksi (US-11)
                      </span>
                    ) : (
                      item.anggota.nama_anggota
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(item.totalSimpanan)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(item.totalJasaPinjaman)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-sage-dark num-strict">
                    {item.porsiPersen.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-extrabold text-sm text-forest num-strict">
                    {formatRp(item.estimasiSHU)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <SHUFormDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
};
