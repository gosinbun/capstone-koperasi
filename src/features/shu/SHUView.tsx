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

  const { labaBerjalan, pemupukanModal, poolBagikanAnggota, posSummaries, allocations } =
    calculateSHU(anggota, simpanan, angsuran, shuMeta);

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-surface rounded-3xl p-5 shadow-ambient border border-sage/15">
          <p className="text-xs font-bold text-muted uppercase">Laba Tahun Lalu</p>
          <p className="font-mono font-extrabold text-xl text-ink num-strict mt-1">
            {formatRp(shuMeta.laba_tahun_lalu)}
          </p>
        </div>
        <div className="bg-forest rounded-3xl p-5 shadow-ambient text-surface">
          <p className="text-xs font-bold text-gold uppercase">
            Laba / SHU Dibagi ({shuMeta.tahun_buku})
          </p>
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
          <p className="text-xs font-bold text-forest uppercase">Total Diterima Anggota (50%)</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(poolBagikanAnggota)}
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Rincian 7 Pos Pembagian SHU Resmi Koperasi (RAT)
            </h3>
            <p className="text-xs text-muted">
              Mengikuti format tutup buku koperasi (32% Modal, 40% Anggota, 7% Adm, 10% Pengurus,
              1% Pengawas, 5% PJP, 5% Pendiri).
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

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {posSummaries.map((pos) => (
            <div key={pos.kode} className="p-3.5 rounded-2xl bg-subtle border border-sage/15">
              <p className="text-[10px] font-extrabold uppercase text-sage-dark leading-tight">
                {pos.nama}
              </p>
              <p className="font-mono font-extrabold text-xs text-forest mt-1">{pos.persen}%</p>
              <p className="font-mono font-extrabold text-sm text-ink num-strict mt-0.5">
                {formatRp(pos.nominal)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div>
          <h3 className="font-extrabold text-base text-ink">
            Simulasi Penerimaan SHU Per Anggota (US-08)
          </h3>
          <p className="text-xs text-muted">
            Otomatis menghitung SHU Simpanan Pokok+Wajib (40%), Pengembalian Jasa Pinjaman / PJP
            (5%), dan Jasa Pendiri (5%).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">Anggota</th>
                <th className="py-3 px-3 text-right">Pokok + Wajib</th>
                <th className="py-3 px-3 text-right">SHU Simpanan ({shuMeta.persen_shu_anggota}%)</th>
                <th className="py-3 px-3 text-right">Bunga Pinjaman</th>
                <th className="py-3 px-3 text-right">PJP ({shuMeta.persen_jasa_pinjaman}%)</th>
                <th className="py-3 px-3 text-right">Jasa Pendiri ({shuMeta.persen_jasa_pendiri}%)</th>
                <th className="py-3 px-3 text-right">Total SHU Diterima</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {allocations.map((item) => (
                <tr key={item.anggota.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3">
                    <p className="font-mono text-[11px] font-bold text-forest">
                      {item.anggota.nomor_anggota}
                    </p>
                    {isKetua ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-subtle text-muted font-mono text-[11px]">
                        Anggota Terproteksi (US-11)
                      </span>
                    ) : (
                      <p className="font-bold text-ink">
                        {item.anggota.nama_anggota}
                        {item.anggota.is_pendiri ? (
                          <span className="ml-1.5 px-2 py-0.5 rounded-full bg-cream text-forest text-[10px] font-bold">
                            Pendiri
                          </span>
                        ) : null}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(item.simpananPokokWajib)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-forest num-strict">
                    {formatRp(item.shuSimpanan)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(item.totalJasaPinjaman)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-forest num-strict">
                    {formatRp(item.pjpPinjaman)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {item.jasaPendiri > 0 ? formatRp(item.jasaPendiri) : '-'}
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
