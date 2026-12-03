import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import {
  getMemberAllFundBalance,
  getMemberEmasBalance,
  getSimpananRowTotal,
} from '../../services/calculationEngine';
import { formatGram, formatRp } from '../../utils/formatters';

export const MemberHistoryView: React.FC = () => {
  const anggota = useAppStore((s) => s.anggota);
  const simpanan = useAppStore((s) => s.simpanan);
  const tabungan = useAppStore((s) => s.tabungan);
  const pinjaman = useAppStore((s) => s.pinjaman);
  const tabunganEmas = useAppStore((s) => s.tabungan_emas);
  const selectedMemberHistoryId = useAppStore((s) => s.selectedMemberHistoryId);
  const selectMemberHistory = useAppStore((s) => s.selectMemberHistory);
  const currentUser = useAppStore((s) => s.currentUser);

  const isKetua = currentUser.role === 'Ketua';

  const selectedMember =
    anggota.find((a) => Number(a.id) === Number(selectedMemberHistoryId)) || anggota[0];

  const simpList = simpanan.filter((x) => Number(x.anggota_id) === Number(selectedMember?.id));
  const tabList = tabungan.filter((x) => Number(x.anggota_id) === Number(selectedMember?.id));
  const pinjList = pinjaman.filter((x) => Number(x.anggota_id) === Number(selectedMember?.id));
  const emasList = tabunganEmas.filter(
    (x) => Number(x.anggota_id) === Number(selectedMember?.id)
  );

  if (!selectedMember) return null;

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-ambient border border-sage/15 fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sage/20">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-gold text-forest font-extrabold text-[10px] uppercase">
            Dependensi Wajib UC-06
          </span>
          <h3 className="font-extrabold text-lg text-forest mt-1">
            Pilih Anggota untuk Melihat Riwayat 360°
          </h3>
        </div>
        <select
          value={selectedMember.id}
          onChange={(e) => selectMemberHistory(Number(e.target.value))}
          className="px-4 py-2.5 rounded-full bg-subtle border border-forest text-xs font-extrabold text-forest"
        >
          {anggota.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nomor_anggota} —{' '}
              {isKetua ? 'Anggota Terproteksi (US-11)' : a.nama_anggota} ({a.status})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-forest text-surface">
          <p className="text-[11px] text-gold font-bold uppercase font-mono">
            {selectedMember.nomor_anggota}
          </p>
          <p className="font-extrabold text-base text-surface mt-0.5">
            {isKetua ? 'Anggota Terproteksi (US-11)' : selectedMember.nama_anggota}
          </p>
          <p className="text-xs text-sage-light mt-1">
            {isKetua ? 'Data Alamat & NIK Dilindungi UU PDP' : selectedMember.alamat}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted">Saldo Tabungan Bulanan</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatRp(getMemberAllFundBalance(tabungan, simpanan, selectedMember.id, 'Tabungan Bulanan'))}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-subtle">
          <p className="text-xs text-muted">Kontrak Pinjaman Aktif</p>
          <p className="font-mono font-extrabold text-xl text-forest mt-1">
            {pinjList.filter((p) => p.status !== 'Lunas').length} Kontrak
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-cream/60 border border-gold">
          <p className="text-xs text-forest font-semibold">Saldo Tabungan Emas</p>
          <p className="font-mono font-extrabold text-xl text-forest num-strict mt-1">
            {formatGram(getMemberEmasBalance(tabunganEmas, selectedMember.id))}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-4 rounded-2xl border border-sage/25 space-y-2">
          <h4 className="font-extrabold text-xs uppercase text-forest">
            Riwayat Simpanan ({simpList.length})
          </h4>
          {simpList.length ? (
            simpList.map((s) => (
              <div
                key={s.id}
                className="p-2.5 rounded-xl bg-subtle flex justify-between text-xs"
              >
                <span className="font-mono">
                  {s.id} ({s.tanggal_transaksi})
                </span>
                <strong className="font-mono text-forest num-strict">
                  {formatRp(getSimpananRowTotal(s))}
                </strong>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted italic">Belum ada catatan simpanan.</p>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-sage/25 space-y-2">
          <h4 className="font-extrabold text-xs uppercase text-forest">
            Riwayat Tabungan ({tabList.length})
          </h4>
          {tabList.length ? (
            tabList.map((t) => (
              <div
                key={t.id}
                className="p-2.5 rounded-xl bg-subtle flex justify-between text-xs"
              >
                <span className="font-mono">
                  {t.id} • {t.jenis_transaksi} ({t.tanggal_transaksi})
                </span>
                <strong className="font-mono text-forest num-strict">
                  {formatRp(t.nominal)}
                </strong>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted italic">Belum ada mutasi tabungan.</p>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-sage/25 space-y-2">
          <h4 className="font-extrabold text-xs uppercase text-forest">
            Riwayat Pinjaman ({pinjList.length})
          </h4>
          {pinjList.length ? (
            pinjList.map((p) => (
              <div
                key={p.id}
                className="p-2.5 rounded-xl bg-subtle flex justify-between text-xs"
              >
                <span>
                  <strong className="font-mono">{p.nomor_pinjaman}</strong> ({p.jenis_pinjaman} -{' '}
                  {p.status})
                </span>
                <strong className="font-mono text-forest num-strict">
                  Sisa: {formatRp(p.sisa_saldo_pokok)}
                </strong>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted italic">Tidak memiliki riwayat pinjaman.</p>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-sage/25 space-y-2">
          <h4 className="font-extrabold text-xs uppercase text-forest">
            Riwayat Tabungan Emas ({emasList.length})
          </h4>
          {emasList.length ? (
            emasList.map((e) => (
              <div
                key={e.id}
                className="p-2.5 rounded-xl bg-subtle flex justify-between text-xs"
              >
                <span className="font-mono">
                  {e.id} ({e.tanggal_transaksi})
                </span>
                <strong className="font-mono text-forest num-strict">
                  {formatGram(e.gram_emas)} ({formatRp(e.nilai_konversi_rupiah)})
                </strong>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted italic">Belum memiliki tabungan emas.</p>
          )}
        </div>
      </div>
    </div>
  );
};
