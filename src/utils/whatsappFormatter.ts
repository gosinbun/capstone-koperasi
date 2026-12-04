import { AppStoreState } from '../types';
import { getMemberAllFundBalance, MonthlyBillingRow } from '../services/calculationEngine';
import { formatMonthPeriod, formatRp } from './formatters';

export interface MonthlyMemberNotaSummary {
  memberName: string;
  memberNumber: string;
  memberPhone: string;
  periodLabel: string;
  arisanReguler: number;
  arisanEmas: number;
  simpananPokok: number;
  simpananWajib: number;
  simpananSukarela: number;
  simpananBerjangka: number;
  iuranSosial: number;
  titipanIbuIbu: number;
  angsuranReguler: number;
  angsuranRegulerKe: number | null;
  bungaReguler: number;
  dendaReguler: number;
  angsuranSebrakan: number;
  bungaSebrakan: number;
  dendaSebrakan: number;
  setoranTabungan: number;
  setoranEmas: number;
  totalSetoran: number;
  pengambilanTabungan: number;
  pengambilanTabunganBulanan: number;
  pengambilanSimpananBerjangka: number;
  totalBayarBersih: number;
  saldoTabunganSebelum: number;
  sisaSaldoTabungan: number;
  saldoBerjangkaSebelum: number;
  sisaSaldoBerjangka: number;
}

export function normalizeIndonesianWhatsAppPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function formatBillingWhatsAppMessage(row: MonthlyBillingRow, periodLabel: string): string {
  const lines: string[] = [
    `*TAGIHAN BULANAN KOPERASI MAJU BERSAMA*`,
    `Periode: *${periodLabel}*`,
    `Anggota: ${row.anggota.nama_anggota} (${row.anggota.nomor_anggota})`,
    `--------------------------------`,
    `• Simpanan Wajib: ${formatRp(row.simpananWajib)}`,
    `• Iuran Sosial: ${formatRp(row.iuranSosial)}`,
  ];

  if (row.arisanReguler > 0) lines.push(`• Arisan Reguler: ${formatRp(row.arisanReguler)}`);
  if (row.arisanEmas > 0) lines.push(`• Arisan Emas: ${formatRp(row.arisanEmas)}`);
  if (row.angsuranRegulerPokok + row.angsuranRegulerBunga > 0) {
    lines.push(
      `• Angsuran Reguler: ${formatRp(row.angsuranRegulerPokok)} + Bunga ${formatRp(
        row.angsuranRegulerBunga
      )}`
    );
  }
  if (row.angsuranSebrakanPokok + row.angsuranSebrakanBunga > 0) {
    lines.push(
      `• Cicilan Sebrakan: ${formatRp(row.angsuranSebrakanPokok)} + Bunga ${formatRp(
        row.angsuranSebrakanBunga
      )}`
    );
  }

  lines.push(`--------------------------------`);
  lines.push(`*Total Kewajiban: ${formatRp(row.totalTagihan)}*`);
  lines.push(`Pembayaran dapat dilakukan Tunai saat pertemuan atau via Transfer Bank. Terima kasih.`);
  return lines.join('\n');
}

export function formatMonthlyNotaWhatsAppMessage(nota: MonthlyMemberNotaSummary): string {
  const lines: string[] = [
    `*NOTA PEMBAYARAN KOPERASI MAJU BERSAMA*`,
    `Periode: *${nota.periodLabel}*`,
    `Anggota: ${nota.memberName} (${nota.memberNumber})`,
    `--------------------------------`,
  ];

  const items: Array<[string, number]> = [
    ['Arisan Reguler', nota.arisanReguler],
    ['Arisan Emas', nota.arisanEmas],
    ['Simpanan Pokok', nota.simpananPokok],
    ['Simpanan Wajib', nota.simpananWajib],
    ['Simpanan Sukarela', nota.simpananSukarela],
    ['Simpanan Berjangka', nota.simpananBerjangka],
    ['Iuran Sosial', nota.iuranSosial],
    ['Titipan Ibu-ibu', nota.titipanIbuIbu],
    ['Setoran Tabungan Bulanan', nota.setoranTabungan],
    ['Setoran Tabungan Emas', nota.setoranEmas],
    ['Angsuran Reguler', nota.angsuranReguler],
    ['Bunga Reguler', nota.bungaReguler],
    ['Denda Reguler', nota.dendaReguler],
    ['Angsuran Sebrakan', nota.angsuranSebrakan],
    ['Bunga Sebrakan', nota.bungaSebrakan],
    ['Denda Sebrakan', nota.dendaSebrakan],
  ];

  items.forEach(([label, amount]) => {
    if (amount > 0) lines.push(`• ${label}: ${formatRp(amount)}`);
  });

  lines.push(`--------------------------------`);
  lines.push(`Total Setoran: ${formatRp(nota.totalSetoran)}`);
  if (nota.pengambilanTabungan > 0) {
    lines.push(`Pengambilan Dana: -${formatRp(nota.pengambilanTabungan)}`);
  }
  lines.push(`*Total Bayar Bersih: ${formatRp(nota.totalBayarBersih)}*`);
  lines.push(`Status: SAH & TERCATAT DI BUKU KAS. Terima kasih.`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const phone = normalizeIndonesianWhatsAppPhone(rawPhone);
  const encoded = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildMonthlyMemberNota(
  state: Pick<
    AppStoreState,
    'anggota' | 'simpanan' | 'tabungan' | 'pinjaman' | 'angsuran' | 'arisan' | 'pembayaran_arisan' | 'tabungan_emas'
  >,
  memberId: number,
  monthKey: string
): MonthlyMemberNotaSummary {
  const member = state.anggota.find((a) => a.id === memberId);
  const simpM = state.simpanan.filter(
    (s) => s.anggota_id === memberId && s.tanggal_transaksi.startsWith(monthKey)
  );
  const tabM = state.tabungan.filter(
    (t) => t.anggota_id === memberId && t.tanggal_transaksi.startsWith(monthKey)
  );
  const angM = state.angsuran.filter(
    (a) => a.anggota_id === memberId && a.tanggal_bayar.startsWith(monthKey)
  );
  const arsM = state.pembayaran_arisan.filter(
    (p) => p.anggota_id === memberId && p.tanggal_bayar.startsWith(monthKey)
  );
  const emsM = state.tabungan_emas.filter(
    (e) => e.anggota_id === memberId && e.tanggal_transaksi.startsWith(monthKey)
  );

  const arisanReguler = arsM
    .filter((p) => state.arisan.find((g) => g.id === p.arisan_id)?.jenis_arisan !== 'Emas')
    .reduce((s, p) => s + p.nominal_pembayaran, 0);
  const arisanEmas = arsM
    .filter((p) => state.arisan.find((g) => g.id === p.arisan_id)?.jenis_arisan === 'Emas')
    .reduce((s, p) => s + p.nominal_pembayaran, 0);

  const simpananPokok = simpM.reduce((s, x) => s + x.simpanan_pokok, 0);
  const simpananWajib = simpM.reduce((s, x) => s + x.simpanan_wajib, 0);
  const simpananSukarela = simpM.reduce((s, x) => s + x.simpanan_sukarela, 0);
  const simpananBerjangka = simpM.reduce((s, x) => s + Number(x.simpanan_berjangka || 0), 0);
  const iuranSosial = simpM.reduce((s, x) => s + Number(x.iuran_sosial || 0), 0);
  const titipanIbuIbu = simpM.reduce((s, x) => s + Number(x.titipan_ibu_ibu || 0), 0);

  let angsuranReguler = 0;
  let angsuranRegulerKe: number | null = null;
  let bungaReguler = 0;
  let dendaReguler = 0;
  let angsuranSebrakan = 0;
  let bungaSebrakan = 0;
  let dendaSebrakan = 0;

  angM.forEach((a) => {
    const parent = state.pinjaman.find((p) => p.id === a.pinjaman_id);
    if (parent?.jenis_pinjaman === 'Sebrakan') {
      angsuranSebrakan += a.nominal_pokok;
      bungaSebrakan += a.nominal_bunga;
      dendaSebrakan += a.denda;
    } else {
      angsuranReguler += a.nominal_pokok;
      if (a.angsuran_ke > 0) {
        angsuranRegulerKe = Math.max(angsuranRegulerKe || 0, a.angsuran_ke);
      }
      bungaReguler += a.nominal_bunga;
      dendaReguler += a.denda;
    }
  });

  const setoranTabungan = tabM
    .filter((t) => t.jenis_transaksi === 'Setoran')
    .reduce((s, t) => s + t.nominal, 0);
  const pengambilanTabungan = tabM
    .filter((t) => t.jenis_transaksi === 'Penarikan')
    .reduce((s, t) => s + t.nominal, 0);
  const pengambilanTabunganBulanan = tabM
    .filter(
      (t) =>
        t.jenis_transaksi === 'Penarikan' &&
        (t.sumber_dana || 'Tabungan Bulanan') === 'Tabungan Bulanan'
    )
    .reduce((s, t) => s + t.nominal, 0);
  const pengambilanSimpananBerjangka = tabM
    .filter(
      (t) => t.jenis_transaksi === 'Penarikan' && t.sumber_dana === 'Simpanan Berjangka'
    )
    .reduce((s, t) => s + t.nominal, 0);
  const setoranEmas = emsM
    .filter((e) => e.jenis_transaksi === 'Setoran')
    .reduce((s, e) => s + e.nilai_konversi_rupiah, 0);

  const simpUpToMonth = state.simpanan.filter(
    (s) => s.tanggal_transaksi.slice(0, 7) <= monthKey
  );
  const tabUpToMonth = state.tabungan.filter(
    (t) => t.tanggal_transaksi.slice(0, 7) <= monthKey
  );
  const sisaSaldoTabungan = getMemberAllFundBalance(
    tabUpToMonth,
    simpUpToMonth,
    memberId,
    'Tabungan Bulanan'
  );
  const sisaSaldoBerjangka = getMemberAllFundBalance(
    tabUpToMonth,
    simpUpToMonth,
    memberId,
    'Simpanan Berjangka'
  );
  const saldoTabunganSebelum = sisaSaldoTabungan + pengambilanTabunganBulanan;
  const saldoBerjangkaSebelum = sisaSaldoBerjangka + pengambilanSimpananBerjangka;

  const totalSetoran =
    arisanReguler +
    arisanEmas +
    simpananPokok +
    simpananWajib +
    simpananSukarela +
    simpananBerjangka +
    iuranSosial +
    titipanIbuIbu +
    angsuranReguler +
    bungaReguler +
    dendaReguler +
    angsuranSebrakan +
    bungaSebrakan +
    dendaSebrakan +
    setoranTabungan +
    setoranEmas;

  return {
    memberName: member?.nama_anggota || '-',
    memberNumber: member?.nomor_anggota || '-',
    memberPhone: member?.nomor_telepon || '',
    periodLabel: formatMonthPeriod(monthKey),
    arisanReguler,
    arisanEmas,
    simpananPokok,
    simpananWajib,
    simpananSukarela,
    simpananBerjangka,
    iuranSosial,
    titipanIbuIbu,
    angsuranReguler,
    angsuranRegulerKe,
    bungaReguler,
    dendaReguler,
    angsuranSebrakan,
    bungaSebrakan,
    dendaSebrakan,
    setoranTabungan,
    setoranEmas,
    totalSetoran,
    pengambilanTabungan,
    pengambilanTabunganBulanan,
    pengambilanSimpananBerjangka,
    totalBayarBersih: totalSetoran - pengambilanTabungan,
    saldoTabunganSebelum,
    sisaSaldoTabungan,
    saldoBerjangkaSebelum,
    sisaSaldoBerjangka,
  };
}
