import { AppStoreState, BukuKasEntry, MonthlyCashbookSummary } from '../types';
import {
  formatGram,
  INDONESIAN_MONTH_NAMES,
  INDONESIAN_MONTH_SHORT_NAMES,
} from '../utils/formatters';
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
    | 'pencairan_arisan'
    | 'tabungan_emas'
    | 'operasional_kas'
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
    const extras: string[] = [];
    if (Number(s.iuran_sosial || 0) > 0) extras.push('Sosial');
    if (Number(s.simpanan_berjangka || 0) > 0) extras.push('Berjangka');
    if (Number(s.titipan_ibu_ibu || 0) > 0) extras.push('Titipan Ibu-ibu');
    const extraLabel = extras.length ? ` + ${extras.join('/')}` : '';

    entries.push({
      id: s.id,
      tanggal: s.tanggal_transaksi,
      modul: 'Simpanan',
      anggota_id: s.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `Setoran Simpanan (Pokok/Wajib/Sukarela${extraLabel})`,
      jenis: 'Masuk',
      metode_bayar: s.metode_bayar || 'Tunai',
      nominal: total,
      is_koreksi: s.is_koreksi,
      koreksi_info: s.koreksi_info,
    });
  });

  state.tabungan.forEach((t) => {
    const m = findMember(t.anggota_id);
    const sourceLabel = t.sumber_dana || 'Tabungan Bulanan';
    entries.push({
      id: t.id,
      tanggal: t.tanggal_transaksi,
      modul: 'Tabungan',
      anggota_id: t.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `${t.jenis_transaksi} ${sourceLabel}`,
      jenis: t.jenis_transaksi === 'Setoran' ? 'Masuk' : 'Keluar',
      metode_bayar: t.metode_bayar || 'Tunai',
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
      metode_bayar: p.metode_bayar || 'Tunai',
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
        metode_bayar: p.metode_bayar || 'Tunai',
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
      metode_bayar: a.metode_bayar || 'Tunai',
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
      metode_bayar: pa.metode_bayar || 'Tunai',
      nominal: Number(pa.nominal_pembayaran),
      is_koreksi: pa.is_koreksi,
      koreksi_info: pa.koreksi_info,
    });
  });

  (state.pencairan_arisan || []).forEach((par) => {
    const m = findMember(par.anggota_id);
    entries.push({
      id: par.id,
      tanggal: par.tanggal_cair,
      modul: 'Pencairan Arisan',
      anggota_id: par.anggota_id,
      anggota: m.nama,
      nomor_anggota: m.nomor,
      keterangan: `Pencairan Arisan ${par.jenis_arisan} (Pemenang Ke-${par.urutan_pemenang})`,
      jenis: 'Keluar',
      metode_bayar: par.metode_bayar || 'Tunai',
      nominal: Number(par.total_pool),
      is_koreksi: false,
      koreksi_info: null,
    });

    if (Number(par.potongan_arisan) > 0) {
      entries.push({
        id: `${par.id}-POT`,
        tanggal: par.tanggal_cair,
        modul: 'Potongan Arisan',
        anggota_id: par.anggota_id,
        anggota: m.nama,
        nomor_anggota: m.nomor,
        keterangan: `Potongan Admin Arisan ${par.jenis_arisan} (Pemenang Ke-${par.urutan_pemenang})`,
        jenis: 'Masuk',
        metode_bayar: par.metode_bayar || 'Tunai',
        nominal: Number(par.potongan_arisan),
        is_koreksi: false,
        koreksi_info: null,
      });
    }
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
      metode_bayar: te.metode_bayar || 'Tunai',
      nominal: Number(te.nilai_konversi_rupiah),
      is_koreksi: te.is_koreksi,
      koreksi_info: te.koreksi_info,
    });
  });

  (state.operasional_kas || []).forEach((op) => {
    const isIncome = op.kategori === 'Pendapatan Lain-lain';
    const modul =
      op.kategori === 'Kas Bon'
        ? 'Kas Bon'
        : isIncome
          ? 'Pendapatan Lain'
          : 'Biaya Operasional';
    entries.push({
      id: op.id,
      tanggal: op.tanggal,
      modul,
      anggota_id: 0,
      anggota: 'Operasional Koperasi',
      nomor_anggota: 'INTERNAL',
      keterangan: `${op.kategori}: ${op.keterangan}`,
      jenis: isIncome ? 'Masuk' : 'Keluar',
      metode_bayar: op.metode_bayar || 'Tunai',
      nominal: Number(op.nominal),
      is_koreksi: op.is_koreksi,
      koreksi_info: op.koreksi_info,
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

export function getAvailableLedgerYears(ledger: BukuKasEntry[], defaultYear = 2026): number[] {
  const yearSet = new Set<number>([defaultYear]);
  ledger.forEach((entry) => {
    const parsedYear = parseInt(entry.tanggal.slice(0, 4), 10);
    if (!Number.isNaN(parsedYear) && parsedYear >= 2000) {
      yearSet.add(parsedYear);
    }
  });
  return Array.from(yearSet).sort((a, b) => b - a);
}

export function deriveMonthlyCashbookSummaries(
  ledger: BukuKasEntry[],
  saldoAwalKas: number,
  year: number
): MonthlyCashbookSummary[] {
  const baseCash = Number(saldoAwalKas) || 25000000;
  const yearStartDate = `${year}-01-01`;

  let runningCash = baseCash;
  let runningBank = 0;

  ledger
    .filter((entry) => entry.tanggal < yearStartDate)
    .forEach((entry) => {
      const delta = entry.jenis === 'Masuk' ? entry.nominal : -entry.nominal;
      if (entry.metode_bayar === 'Transfer Bank') {
        runningBank += delta;
      } else {
        runningCash += delta;
      }
    });

  let runningBalance = runningCash + runningBank;
  const summaries: MonthlyCashbookSummary[] = [];

  for (let month = 1; month <= 12; month += 1) {
    const mm = String(month).padStart(2, '0');
    const monthKey = `${year}-${mm}`;
    const monthEntries = ledger.filter((entry) => entry.tanggal.startsWith(monthKey));
    const openingBalance = runningBalance;

    let totalMasuk = 0;
    let totalKeluar = 0;

    monthEntries.forEach((entry) => {
      const delta = entry.jenis === 'Masuk' ? entry.nominal : -entry.nominal;
      if (entry.jenis === 'Masuk') totalMasuk += entry.nominal;
      else totalKeluar += entry.nominal;

      if (entry.metode_bayar === 'Transfer Bank') runningBank += delta;
      else runningCash += delta;
    });

    const netFlow = totalMasuk - totalKeluar;
    const closingBalance = openingBalance + netFlow;

    summaries.push({
      year,
      month,
      monthKey,
      monthLabel: `${INDONESIAN_MONTH_NAMES[month - 1]} ${year}`,
      shortLabel: INDONESIAN_MONTH_SHORT_NAMES[month - 1],
      openingBalance,
      totalMasuk,
      totalKeluar,
      netFlow,
      closingBalance,
      closingCashBalance: runningCash,
      closingBankBalance: runningBank,
      txCount: monthEntries.length,
      entries: monthEntries,
    });

    runningBalance = closingBalance;
  }

  return summaries;
}
