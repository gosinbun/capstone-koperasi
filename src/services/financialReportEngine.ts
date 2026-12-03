import { AppStoreState, BukuKasEntry } from '../types';
import { deriveBukuKasLedger, deriveMonthlyCashbookSummaries } from './singleEntryEngine';

export interface IncomeStatementSummary {
  year: number;
  bungaReguler: number;
  bungaSebrakan: number;
  dendaReguler: number;
  dendaSebrakan: number;
  adminReguler: number;
  adminSebrakan: number;
  potonganArisan: number;
  pendapatanLain: number;
  totalPendapatan: number;
  biayaUmumAdmin: number;
  biayaBungaSukarela: number;
  biayaArisanEmas: number;
  totalBiaya: number;
  labaBersih: number;
}

export interface BalanceSheetSummary {
  year: number;
  aktiva: {
    kasTunai: number;
    kasBank: number;
    piutangReguler: number;
    piutangSebrakan: number;
    kasBon: number;
    totalAktiva: number;
  };
  pasiva: {
    simpananPokok: number;
    simpananWajib: number;
    simpananSukarelaDanTabungan: number;
    simpananBerjangka: number;
    danaSosial: number;
    titipanIbuIbu: number;
    danaEmasDanArisan: number;
    pemupukanModal: number;
    labaTahunLalu: number;
    labaRugiBerjalan: number;
    totalPasiva: number;
  };
  isBalanced: boolean;
}

export type HealthSeverity = 'sehat' | 'waspada' | 'kritis';

export interface CooperativeHealthReport {
  overallStatus: HealthSeverity;
  liquidityRatioPercent: number;
  liquidityStatus: HealthSeverity;
  nplRatioPercent: number;
  nplStatus: HealthSeverity;
  arrearsCount: number;
  activeSebrakanCount: number;
  isBalanceSheetBalanced: boolean;
  correctedTxCount: number;
}

export function deriveFinancialStatements(
  state: AppStoreState,
  year: number
): {
  incomeStatement: IncomeStatementSummary;
  balanceSheet: BalanceSheetSummary;
} {
  const yearPrefix = `${year}-`;
  const loanMap = new Map(state.pinjaman.map((p) => [p.id, p]));

  let bungaReguler = 0;
  let bungaSebrakan = 0;
  let dendaReguler = 0;
  let dendaSebrakan = 0;

  state.angsuran
    .filter((a) => a.tanggal_bayar.startsWith(yearPrefix))
    .forEach((a) => {
      const parent = loanMap.get(a.pinjaman_id);
      if (parent?.jenis_pinjaman === 'Sebrakan') {
        bungaSebrakan += Number(a.nominal_bunga);
        dendaSebrakan += Number(a.denda);
      } else {
        bungaReguler += Number(a.nominal_bunga);
        dendaReguler += Number(a.denda);
      }
    });

  let adminReguler = 0;
  let adminSebrakan = 0;
  state.pinjaman
    .filter((p) => p.tanggal_pinjam.startsWith(yearPrefix))
    .forEach((p) => {
      if (p.jenis_pinjaman === 'Sebrakan') adminSebrakan += Number(p.potongan_administrasi);
      else adminReguler += Number(p.potongan_administrasi);
    });

  const potonganArisan = (state.pencairan_arisan || [])
    .filter((p) => p.tanggal_cair.startsWith(yearPrefix))
    .reduce((sum, p) => sum + Number(p.potongan_arisan), 0);

  const opsYear = (state.operasional_kas || []).filter((op) => op.tanggal.startsWith(yearPrefix));
  const pendapatanLain = opsYear
    .filter((op) => op.kategori === 'Pendapatan Lain-lain')
    .reduce((sum, op) => sum + Number(op.nominal), 0);
  const biayaUmumAdmin = opsYear
    .filter((op) => op.kategori === 'Biaya Umum & Admin')
    .reduce((sum, op) => sum + Number(op.nominal), 0);
  const biayaArisanEmas = opsYear
    .filter((op) => op.kategori === 'Biaya Arisan Emas')
    .reduce((sum, op) => sum + Number(op.nominal), 0);
  const biayaBungaSukarela = state.simpanan
    .filter((s) => s.tanggal_transaksi.startsWith(yearPrefix))
    .reduce((sum, s) => sum + Number(s.bunga_simpanan_sukarela || 0), 0);

  const totalPendapatan =
    bungaReguler +
    bungaSebrakan +
    dendaReguler +
    dendaSebrakan +
    adminReguler +
    adminSebrakan +
    potonganArisan +
    pendapatanLain;
  const totalBiaya = biayaUmumAdmin + biayaBungaSukarela + biayaArisanEmas;
  const labaBersih = totalPendapatan - totalBiaya;

  // Balance Sheet (cumulative up to end of `year`)
  const cutoffDate = `${year}-12-31`;
  const ledger = deriveBukuKasLedger(state);
  const summaries = deriveMonthlyCashbookSummaries(ledger, state.saldoAwalKas, year);
  const yearEnd = summaries[summaries.length - 1];

  const kasTunai = yearEnd ? yearEnd.closingCashBalance : state.saldoAwalKas;
  const kasBank = yearEnd ? yearEnd.closingBankBalance : 0;

  const piutangReguler = state.pinjaman
    .filter((p) => p.tanggal_pinjam <= cutoffDate && p.jenis_pinjaman === 'Reguler' && p.status !== 'Lunas')
    .reduce((sum, p) => sum + Number(p.sisa_saldo_pokok), 0);
  const piutangSebrakan = state.pinjaman
    .filter((p) => p.tanggal_pinjam <= cutoffDate && p.jenis_pinjaman === 'Sebrakan' && p.status !== 'Lunas')
    .reduce((sum, p) => sum + Number(p.sisa_saldo_pokok), 0);
  const kasBon = (state.operasional_kas || [])
    .filter((op) => op.tanggal <= cutoffDate && op.kategori === 'Kas Bon')
    .reduce((sum, op) => sum + Number(op.nominal), 0);

  const totalAktiva = kasTunai + kasBank + piutangReguler + piutangSebrakan + kasBon;

  const simpUntilYear = state.simpanan.filter((s) => s.tanggal_transaksi <= cutoffDate);
  const tabUntilYear = state.tabungan.filter((t) => t.tanggal_transaksi <= cutoffDate);

  const sumTabunganBySource = (source: string) =>
    tabUntilYear
      .filter((t) => (t.sumber_dana || 'Tabungan Bulanan') === source)
      .reduce((acc, t) => acc + (t.jenis_transaksi === 'Setoran' ? Number(t.nominal) : -Number(t.nominal)), 0);

  const simpananPokok = simpUntilYear.reduce((s, x) => s + Number(x.simpanan_pokok || 0), 0);
  const simpananWajib = simpUntilYear.reduce((s, x) => s + Number(x.simpanan_wajib || 0), 0);
  const simpananSukarelaDanTabungan =
    simpUntilYear.reduce(
      (s, x) => s + Number(x.simpanan_sukarela || 0) + Number(x.bunga_simpanan_sukarela || 0),
      0
    ) + sumTabunganBySource('Tabungan Bulanan');
  const simpananBerjangka =
    simpUntilYear.reduce((s, x) => s + Number(x.simpanan_berjangka || 0), 0) +
    sumTabunganBySource('Simpanan Berjangka');
  const danaSosial =
    simpUntilYear.reduce((s, x) => s + Number(x.iuran_sosial || 0), 0) +
    sumTabunganBySource('Dana Sosial');
  const titipanIbuIbu =
    simpUntilYear.reduce((s, x) => s + Number(x.titipan_ibu_ibu || 0), 0) +
    sumTabunganBySource('Titipan Ibu-ibu');

  const danaEmas = state.tabungan_emas
    .filter((e) => e.tanggal_transaksi <= cutoffDate)
    .reduce(
      (s, e) =>
        s +
        (e.jenis_transaksi === 'Setoran'
          ? Number(e.nilai_konversi_rupiah)
          : -Number(e.nilai_konversi_rupiah)),
      0
    );
  const danaArisan =
    state.pembayaran_arisan
      .filter((p) => p.tanggal_bayar <= cutoffDate)
      .reduce((s, p) => s + Number(p.nominal_pembayaran), 0) -
    (state.pencairan_arisan || [])
      .filter((p) => p.tanggal_cair <= cutoffDate)
      .reduce((s, p) => s + Number(p.total_pool), 0);
  const danaEmasDanArisan = danaEmas + danaArisan;

  const labaTahunLalu = Number(state.shu_meta.laba_tahun_lalu || 0);
  const labaRugiBerjalan = labaBersih;

  const subtotalPasivaSebelumModal =
    simpananPokok +
    simpananWajib +
    simpananSukarelaDanTabungan +
    simpananBerjangka +
    danaSosial +
    titipanIbuIbu +
    danaEmasDanArisan +
    labaTahunLalu +
    labaRugiBerjalan;

  const pemupukanModal = totalAktiva - subtotalPasivaSebelumModal;
  const totalPasiva = subtotalPasivaSebelumModal + pemupukanModal;

  return {
    incomeStatement: {
      year,
      bungaReguler,
      bungaSebrakan,
      dendaReguler,
      dendaSebrakan,
      adminReguler,
      adminSebrakan,
      potonganArisan,
      pendapatanLain,
      totalPendapatan,
      biayaUmumAdmin,
      biayaBungaSukarela,
      biayaArisanEmas,
      totalBiaya,
      labaBersih,
    },
    balanceSheet: {
      year,
      aktiva: {
        kasTunai,
        kasBank,
        piutangReguler,
        piutangSebrakan,
        kasBon,
        totalAktiva,
      },
      pasiva: {
        simpananPokok,
        simpananWajib,
        simpananSukarelaDanTabungan,
        simpananBerjangka,
        danaSosial,
        titipanIbuIbu,
        danaEmasDanArisan,
        pemupukanModal,
        labaTahunLalu,
        labaRugiBerjalan,
        totalPasiva,
      },
      isBalanced: totalAktiva === totalPasiva,
    },
  };
}

export function deriveCooperativeHealth(
  state: AppStoreState,
  ledger: BukuKasEntry[],
  balanceSheet: BalanceSheetSummary
): CooperativeHealthReport {
  const kasTersedia = balanceSheet.aktiva.kasTunai + balanceSheet.aktiva.kasBank;
  const danaLikuid = Math.max(1, balanceSheet.pasiva.simpananSukarelaDanTabungan);
  const liquidityRatioPercent = Number(((kasTersedia / danaLikuid) * 100).toFixed(1));
  const liquidityStatus: HealthSeverity =
    liquidityRatioPercent >= 50 ? 'sehat' : liquidityRatioPercent >= 25 ? 'waspada' : 'kritis';

  const openLoans = state.pinjaman.filter((p) => p.status !== 'Lunas');
  const arrearsLoans = openLoans.filter((p) => p.status === 'Menunggak');
  const activeSebrakanCount = openLoans.filter((p) => p.jenis_pinjaman === 'Sebrakan').length;
  const totalOpenPrincipal = openLoans.reduce((s, p) => s + Number(p.sisa_saldo_pokok), 0) || 1;
  const arrearsPrincipal = arrearsLoans.reduce((s, p) => s + Number(p.sisa_saldo_pokok), 0);
  const nplRatioPercent =
    openLoans.length > 0 ? Number(((arrearsPrincipal / totalOpenPrincipal) * 100).toFixed(1)) : 0;
  const nplStatus: HealthSeverity =
    arrearsLoans.length === 0 ? 'sehat' : nplRatioPercent <= 25 ? 'waspada' : 'kritis';

  const correctedTxCount = ledger.filter((entry) => entry.is_koreksi).length;

  let overallStatus: HealthSeverity = 'sehat';
  if (liquidityStatus === 'kritis' || nplStatus === 'kritis' || !balanceSheet.isBalanced) {
    overallStatus = 'kritis';
  } else if (liquidityStatus === 'waspada' || nplStatus === 'waspada') {
    overallStatus = 'waspada';
  }

  return {
    overallStatus,
    liquidityRatioPercent,
    liquidityStatus,
    nplRatioPercent,
    nplStatus,
    arrearsCount: arrearsLoans.length,
    activeSebrakanCount,
    isBalanceSheetBalanced: balanceSheet.isBalanced,
    correctedTxCount,
  };
}
