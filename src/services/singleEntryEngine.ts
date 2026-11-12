import { AppStoreState, BukuKasEntry } from '../types';
import { formatGram } from '../utils/formatters';
import { getSimpananRowTotal } from './calculationEngine';

export function deriveBukuKasLedger(
  state: Pick<
    AppStoreState,
    | 'saldoAwalKas'
    | 'anggota'
    | 'simpanan'
    | 'tabungan'
    | 'pinjaman'
    | 'angsuran'
    | 'pembayaran_arisan'
    | 'tabungan_emas'
  >
): BukuKasEntry[] {
  const entries: Omit<BukuKasEntry, 'saldo_berjalan'>[] = [];

  const findMember = (anggotaId: number) => {
    const m = state.anggota.find((a) => Number(a.id) === Number(anggotaId));
    return {
      nama: m ? m.nama_anggota : 'Anggota Tidak Dikenal',
      nomor: m ? m.nomor_anggota : '-',
    };
  };

  state.simpanan.forEach((s) => {
    const m = findMember(s.anggota_id);
    const total = getSimpananRowTotal(s);
    entries.push({
      id: s.id,
      tanggal: s.tanggal_transaksi,
      modul: 'Simpanan',
      anggota_id: s.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: 'Setoran Simpanan (Pokok/Wajib/Sukarela/Bunga)',
      jenis: 'Masuk',
      nominal: total,
      is_koreksi: s.is_koreksi,
      koreksi_info: s.koreksi_info,
    });
  });

  state.tabungan.forEach((t) => {
    const m = findMember(t.anggota_id);
    entries.push({
      id: t.id,
      tanggal: t.tanggal_transaksi,
      modul: 'Tabungan',
      anggota_id: t.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `${t.jenis_transaksi} Tabungan Harian`,
      jenis: t.jenis_transaksi === 'Setoran' ? 'Masuk' : 'Keluar',
      nominal: Number(t.nominal),
      is_koreksi: t.is_koreksi,
      koreksi_info: t.koreksi_info,
    });
  });

  state.pinjaman.forEach((p) => {
    const m = findMember(p.anggota_id);
    entries.push({
      id: p.nomor_pinjaman,
      tanggal: p.tanggal_pinjam,
      modul: 'Pinjaman',
      anggota_id: p.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `Pencairan Pinjaman ${p.jenis_pinjaman} (${p.tenor_bulan} bln)`,
      jenis: 'Keluar',
      nominal: Number(p.nominal_pinjaman),
      is_koreksi: false,
      koreksi_info: null,
    });

    if (Number(p.potongan_administrasi) > 0) {
      entries.push({
        id: `${p.nomor_pinjaman}-ADM`,
        tanggal: p.tanggal_pinjam,
        modul: 'Admin Pinjaman',
        anggota_id: p.anggota_id,
        anggota: m.nama,
        nomor_anggota: m.nomor,
        keterangan: `Potongan Admin Pinjaman ${p.nomor_pinjaman} (1%)`,
        jenis: 'Masuk',
        nominal: Number(p.potongan_administrasi),
        is_koreksi: false,
        koreksi_info: null,
      });
    }
  });

  state.angsuran.forEach((a) => {
    const m = findMember(a.anggota_id);
    const total = Number(a.nominal_pokok) + Number(a.nominal_bunga) + Number(a.denda);
    entries.push({
      id: a.id,
      tanggal: a.tanggal_bayar,
      modul: 'Angsuran',
      anggota_id: a.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `Angsuran Ke-${a.angsuran_ke} (${a.nomor_pinjaman})`,
      jenis: 'Masuk',
      nominal: total,
      is_koreksi: a.is_koreksi,
      koreksi_info: a.koreksi_info,
    });
  });

  state.pembayaran_arisan.forEach((pa) => {
    const m = findMember(pa.anggota_id);
    entries.push({
      id: pa.id,
      tanggal: pa.tanggal_bayar,
      modul: 'Arisan',
      anggota_id: pa.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: 'Setoran Iuran Arisan',
      jenis: 'Masuk',
      nominal: Number(pa.nominal_pembayaran),
      is_koreksi: pa.is_koreksi,
      koreksi_info: pa.koreksi_info,
    });
  });

  state.tabungan_emas.forEach((te) => {
    const m = findMember(te.anggota_id);
    entries.push({
      id: te.id,
      tanggal: te.tanggal_transaksi,
      modul: 'Tabungan Emas',
      anggota_id: te.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `${te.jenis_transaksi} Emas (${formatGram(te.gram_emas)})`,
      jenis: te.jenis_transaksi === 'Setoran' ? 'Masuk' : 'Keluar',
      nominal: Number(te.nilai_konversi_rupiah),
      is_koreksi: te.is_koreksi,
      koreksi_info: te.koreksi_info,
    });
  });

  entries.sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  let runningSaldo = Number(state.saldoAwalKas) || 25000000;
  return entries.map((item) => {
    runningSaldo += item.jenis === 'Masuk' ? item.nominal : -item.nominal;
    return {
      ...item,
      saldo_berjalan: runningSaldo,
    };
  });
}
