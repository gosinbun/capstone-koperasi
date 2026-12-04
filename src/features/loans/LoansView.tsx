import React, { useState } from 'react';
import { CheckCircle2, FilePlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { AngsuranTransaction } from '../../types';
import { formatRp } from '../../utils/formatters';
import { AuditBadgeButton } from '../../components/ui/AuditBadgeButton';
import { LoanFormDrawer } from './LoanFormDrawer';
import { InstallmentFormDrawer } from './InstallmentFormDrawer';
import { MonthlyBillingTab } from './MonthlyBillingTab';

export const LoansView: React.FC = () => {
  const pinjaman = useAppStore((s) => s.pinjaman);
  const angsuran = useAppStore((s) => s.angsuran);
  const anggota = useAppStore((s) => s.anggota);
  const printReceiptForTx = useAppStore((s) => s.printReceiptForTx);

  const [activeTab, setActiveTab] = useState<'kontrak' | 'tagihan'>('kontrak');
  const [loanDrawerOpen, setLoanDrawerOpen] = useState(false);
  const [installmentDrawerOpen, setInstallmentDrawerOpen] = useState(false);
  const [editingAngsuran, setEditingAngsuran] = useState<AngsuranTransaction | null>(null);

  const getMemberName = (anggotaId: number) =>
    anggota.find((a) => Number(a.id) === Number(anggotaId))?.nama_anggota ||
    'Anggota Tidak Dikenal';

  return (
    <div className="space-y-6 fade-in print:space-y-0">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('kontrak')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition ${
            activeTab === 'kontrak'
              ? 'bg-forest text-gold shadow-sm'
              : 'bg-surface border border-sage/20 text-forest hover:bg-cream/60'
          }`}
        >
          Kontrak Pinjaman & Angsuran
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tagihan')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition ${
            activeTab === 'tagihan'
              ? 'bg-forest text-gold shadow-sm'
              : 'bg-surface border border-sage/20 text-forest hover:bg-cream/60'
          }`}
        >
          Tagihan Bulan Ini (Siap Kirim WA)
        </button>
      </div>

      {activeTab === 'tagihan' ? (
        <MonthlyBillingTab />
      ) : (
        <>
      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-ink">
              Daftar Kontrak Pinjaman Anggota (Reguler & Sebrakan)
            </h3>
            <p className="text-xs text-muted">
              Aturan Bisnis US-05: Pengajuan baru ditolak jika anggota berstatus{' '}
              <strong>Menunggak</strong>, dan <strong>Pinjaman Sebrakan</strong> hanya dapat
              dicicil maksimal <strong>3 bulan</strong> (pokok + bunga).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLoanDrawerOpen(true)}
              className="px-5 py-2.5 rounded-full bg-forest hover:bg-forest-hover text-gold text-xs font-bold flex items-center gap-2 transition"
            >
              <FilePlus className="w-4 h-4" />
              <span>Cairkan Pinjaman Baru</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingAngsuran(null);
                setInstallmentDrawerOpen(true);
              }}
              className="px-5 py-2.5 rounded-full bg-gold hover:bg-cream text-forest text-xs font-extrabold flex items-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Bayar Angsuran</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">No. Pinjaman</th>
                <th className="py-3 px-3">Anggota</th>
                <th className="py-3 px-3">Jenis & Tenor</th>
                <th className="py-3 px-3 text-right">Pokok Pinjaman</th>
                <th className="py-3 px-3 text-right">Bunga / Bln</th>
                <th className="py-3 px-3 text-right">Potongan Admin (1%)</th>
                <th className="py-3 px-3 text-right">Sisa Saldo Pokok</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {pinjaman.map((p) => {
                const badgeCls =
                  p.status === 'Lunas'
                    ? 'bg-emerald-100 text-emerald-800'
                    : p.status === 'Menunggak'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800';
                return (
                  <tr key={p.id} className="hover:bg-subtle/60 transition">
                    <td className="py-3.5 px-3 font-mono font-bold text-forest">
                      {p.nomor_pinjaman}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-ink">
                      {getMemberName(p.anggota_id)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-forest">{p.jenis_pinjaman}</span>
                      <span className="text-muted"> ({p.tenor_bulan} bln)</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold num-strict">
                      {formatRp(p.nominal_pinjaman)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono num-strict">
                      {p.bunga_pinjaman}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono num-strict">
                      {formatRp(p.potongan_administrasi)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                      {formatRp(p.sisa_saldo_pokok)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`px-3 py-1 rounded-full font-bold text-[11px] ${badgeCls}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 space-y-4">
        <h3 className="font-extrabold text-base text-ink">
          Riwayat Pembayaran Amortisasi Angsuran
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage/20 text-[11px] font-extrabold uppercase text-sage-dark">
                <th className="py-3 px-3">ID Angsuran</th>
                <th className="py-3 px-3">No. Pinjaman & Anggota</th>
                <th className="py-3 px-3">Angsuran Ke</th>
                <th className="py-3 px-3 text-right">Angsuran Pokok</th>
                <th className="py-3 px-3 text-right">Jasa Bunga</th>
                <th className="py-3 px-3 text-right">Denda</th>
                <th className="py-3 px-3 text-right">Sisa Pokok Pinjaman</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/10 text-xs">
              {angsuran.map((a) => (
                <tr key={a.id} className="hover:bg-subtle/60 transition">
                  <td className="py-3.5 px-3 font-mono font-bold text-forest">{a.id}</td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-ink">{getMemberName(a.anggota_id)}</p>
                    <p className="font-mono text-[11px] text-muted">
                      {a.nomor_pinjaman} • {a.tanggal_bayar}
                    </p>
                    {a.is_koreksi && (
                      <AuditBadgeButton
                        txId={a.id}
                        moduleName="Angsuran Pinjaman"
                        koreksiInfo={a.koreksi_info}
                      />
                    )}
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold">Ke-{a.angsuran_ke}</td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(a.nominal_pokok)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono num-strict">
                    {formatRp(a.nominal_bunga)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-rose-700 num-strict">
                    {formatRp(a.denda)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-extrabold text-forest num-strict">
                    {formatRp(a.sisa_saldo_pinjaman)}
                  </td>
                  <td className="py-3.5 px-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAngsuran(a);
                        setInstallmentDrawerOpen(true);
                      }}
                      className="px-3 py-1 rounded-full bg-cream hover:bg-gold text-forest font-bold text-[11px] transition"
                    >
                      Koreksi
                    </button>
                    <button
                      type="button"
                      onClick={() => printReceiptForTx(a.id)}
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

      <LoanFormDrawer isOpen={loanDrawerOpen} onClose={() => setLoanDrawerOpen(false)} />
      <InstallmentFormDrawer
        isOpen={installmentDrawerOpen}
        editingTx={editingAngsuran}
        onClose={() => setInstallmentDrawerOpen(false)}
      />
        </>
      )}
    </div>
  );
};
