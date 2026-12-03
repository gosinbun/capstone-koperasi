import {
  Anggota,
  AngsuranTransaction,
  ArisanGroup,
  DepositFundSource,
  LoanType,
  PesertaArisan,
  PinjamanContract,
  SHUAllocationRow,
  SHUMeta,
  SHUPosSummary,
  SimpananTransaction,
  TabunganEmasTransaction,
  TabunganTransaction,
} from '../types';
import { APP_CONFIG } from '../config/constants';

export function getSimpananRowTotal(s: SimpananTransaction): number {
  return (
    Number(s.simpanan_pokok || 0) +
    Number(s.simpanan_wajib || 0) +
    Number(s.simpanan_sukarela || 0) +
    Number(s.bunga_simpanan_sukarela || 0) +
    Number(s.iuran_sosial || 0) +
    Number(s.simpanan_berjangka || 0) +
    Number(s.titipan_ibu_ibu || 0)
  );
}

export function getMemberTabunganBalance(
  tabunganList: TabunganTransaction[],
  anggotaId: number,
  source: DepositFundSource = 'Tabungan Bulanan'
): number {
  return tabunganList
    .filter(
      (t) =>
        Number(t.anggota_id) === Number(anggotaId) &&
        (t.sumber_dana || 'Tabungan Bulanan') === source
    )
    .reduce((bal, t) => {
      return bal + (t.jenis_transaksi === 'Setoran' ? Number(t.nominal) : -Number(t.nominal));
    }, 0);
}

export function getMemberAllFundBalance(
  tabunganList: TabunganTransaction[],
  simpananList: SimpananTransaction[],
  anggotaId: number,
  source: DepositFundSource
): number {
  const fromTabungan = getMemberTabunganBalance(tabunganList, anggotaId, source);
  const memberSimp = simpananList.filter((s) => Number(s.anggota_id) === Number(anggotaId));

  const fromSimpanan = memberSimp.reduce((acc, s) => {
    if (source === 'Tabungan Bulanan') {
      return acc + Number(s.simpanan_sukarela || 0) + Number(s.bunga_simpanan_sukarela || 0);
    }
    if (source === 'Simpanan Berjangka') return acc + Number(s.simpanan_berjangka || 0);
    if (source === 'Dana Sosial') return acc + Number(s.iuran_sosial || 0);
    return acc + Number(s.titipan_ibu_ibu || 0);
  }, 0);

  return Math.max(0, fromSimpanan + fromTabungan);
}

export function getMemberEmasBalance(
  emasList: TabunganEmasTransaction[],
  anggotaId: number
): number {
  const total = emasList
    .filter((t) => Number(t.anggota_id) === Number(anggotaId))
    .reduce((gr, t) => {
      return gr + (t.jenis_transaksi === 'Setoran' ? Number(t.gram_emas) : -Number(t.gram_emas));
    }, 0);
  return Number(total.toFixed(4));
}

export function calculateGoldPortfolioPerformance(
  emasList: TabunganEmasTransaction[],
  currentLivePricePerGram: number
): {
  totalGram: number;
  historicalNetCost: number;
  currentMarketValue: number;
  unrealizedGainLoss: number;
  gainLossPercent: number;
} {
  const totalGram = Number(
    emasList
      .reduce(
        (acc, t) => acc + (t.jenis_transaksi === 'Setoran' ? Number(t.gram_emas) : -Number(t.gram_emas)),
        0
      )
      .toFixed(4)
  );
  const historicalNetCost = emasList.reduce(
    (acc, t) =>
      acc +
      (t.jenis_transaksi === 'Setoran'
        ? Number(t.nilai_konversi_rupiah)
        : -Number(t.nilai_konversi_rupiah)),
    0
  );
  const currentMarketValue = Math.round(totalGram * currentLivePricePerGram);
  const unrealizedGainLoss = currentMarketValue - historicalNetCost;
  const gainLossPercent =
    historicalNetCost > 0 ? Number(((unrealizedGainLoss / historicalNetCost) * 100).toFixed(2)) : 0;

  return {
    totalGram,
    historicalNetCost,
    currentMarketValue,
    unrealizedGainLoss,
    gainLossPercent,
  };
}

export function validateWithdrawal(
  currentBalance: number,
  withdrawalAmount: number
): { valid: boolean; message: string } {
  if (withdrawalAmount <= 0) {
    return { valid: false, message: 'Nominal penarikan harus lebih besar dari Rp 0.' };
  }
  if (withdrawalAmount > currentBalance) {
    return {
      valid: false,
      message: `Saldo berjalan anggota tidak mencukupi. Maksimum penarikan: Rp ${Math.round(
        currentBalance
      ).toLocaleString('id-ID')}.`,
    };
  }
  return { valid: true, message: 'Saldo mencukupi.' };
}

export function calculateLoanDisbursement(
  nominalPinjaman: number,
  tenorBulan: number,
  jenisPinjaman: LoanType,
  customBungaPercent?: number
): {
  bungaPerBulanPercent: number;
  potonganAdministrasi: number;
  danaBersihCair: number;
  estimasiPokokBulanan: number;
  estimasiBungaBulanan: number;
} {
  const defaultBunga =
    jenisPinjaman === 'Sebrakan'
      ? APP_CONFIG.DEFAULT_SEBRAKAN_INTEREST
      : APP_CONFIG.DEFAULT_LOAN_INTEREST_FLAT;
  const bungaPerBulanPercent =
    customBungaPercent !== undefined ? customBungaPercent : defaultBunga;
  const potonganAdministrasi = Math.round(
    nominalPinjaman * (APP_CONFIG.DEFAULT_ADMIN_FEE_PERCENTAGE / 100)
  );
  const danaBersihCair = Math.max(0, nominalPinjaman - potonganAdministrasi);
  const maxTenor =
    jenisPinjaman === 'Sebrakan'
      ? APP_CONFIG.MAX_SEBRAKAN_TENOR_MONTHS
      : APP_CONFIG.MAX_REGULER_TENOR_MONTHS;
  const safeTenor = Math.min(maxTenor, Math.max(1, tenorBulan));
  const estimasiPokokBulanan = Math.round(nominalPinjaman / safeTenor);
  const estimasiBungaBulanan = Math.round(nominalPinjaman * (bungaPerBulanPercent / 100));

  return {
    bungaPerBulanPercent,
    potonganAdministrasi,
    danaBersihCair,
    estimasiPokokBulanan,
    estimasiBungaBulanan,
  };
}

export function calculateInstallmentRecommendation(
  contract: PinjamanContract,
  existingInstallmentsCount: number
): {
  angsuranKe: number;
  recommendedPokok: number;
  recommendedBunga: number;
} {
  const angsuranKe = existingInstallmentsCount + 1;
  const recommendedBunga = Math.round(
    Number(contract.nominal_pinjaman) * (Number(contract.bunga_pinjaman) / 100)
  );

  const safeTenor =
    contract.jenis_pinjaman === 'Sebrakan'
      ? Math.min(APP_CONFIG.MAX_SEBRAKAN_TENOR_MONTHS, Math.max(1, Number(contract.tenor_bulan)))
      : Math.max(1, Number(contract.tenor_bulan));

  let recommendedPokok = 0;
  if (angsuranKe >= safeTenor) {
    recommendedPokok = Number(contract.sisa_saldo_pokok);
  } else {
    const monthlyPrincipal = Math.round(Number(contract.nominal_pinjaman) / safeTenor);
    recommendedPokok = Math.min(Number(contract.sisa_saldo_pokok), monthlyPrincipal);
  }

  return {
    angsuranKe,
    recommendedPokok,
    recommendedBunga,
  };
}

export function calculateGoldGram(rupiah: number, hargaPerGram: number): number {
  const safeHarga = hargaPerGram > 0 ? hargaPerGram : APP_CONFIG.GOLD_PRICE_PER_GRAM;
  return Number((rupiah / safeHarga).toFixed(4));
}

export function calculateSHU(
  anggotaList: Anggota[],
  simpananList: SimpananTransaction[],
  angsuranList: AngsuranTransaction[],
  shuMeta: SHUMeta
): {
  labaBerjalan: number;
  pemupukanModal: number;
  poolBagikanAnggota: number;
  posSummaries: SHUPosSummary[];
  allocations: SHUAllocationRow[];
} {
  const labaBerjalan = Number(shuMeta.laba_rugi_berjalan) || 0;
  const pctModal = Number(shuMeta.persen_pemupukan_modal ?? 32);
  const pctAnggota = Number(shuMeta.persen_shu_anggota ?? 40);
  const pctAdm = Number(shuMeta.persen_administrasi ?? 7);
  const pctPengurus = Number(shuMeta.persen_jasa_pengurus ?? 10);
  const pctPengawas = Number(shuMeta.persen_jasa_pengawas ?? 1);
  const pctPjp = Number(shuMeta.persen_jasa_pinjaman ?? 5);
  const pctPendiri = Number(shuMeta.persen_jasa_pendiri ?? 5);

  const nomModal = Math.round((labaBerjalan * pctModal) / 100);
  const nomAnggota = Math.round((labaBerjalan * pctAnggota) / 100);
  const nomAdm = Math.round((labaBerjalan * pctAdm) / 100);
  const nomPengurus = Math.round((labaBerjalan * pctPengurus) / 100);
  const nomPengawas = Math.round((labaBerjalan * pctPengawas) / 100);
  const nomPjp = Math.round((labaBerjalan * pctPjp) / 100);
  const nomPendiri = Math.round((labaBerjalan * pctPendiri) / 100);

  const posSummaries: SHUPosSummary[] = [
    { kode: 'MODAL', nama: 'Pemupukan Modal', persen: pctModal, nominal: nomModal, keterangan: 'Penambahan modal cadangan koperasi' },
    { kode: 'SHU_ANGG', nama: 'Pengembalian SHU Anggota', persen: pctAnggota, nominal: nomAnggota, keterangan: 'Proporsional Simpanan Pokok + Wajib' },
    { kode: 'ADM', nama: 'Administrasi', persen: pctAdm, nominal: nomAdm, keterangan: 'Cadangan operasional & RAT' },
    { kode: 'PENGURUS', nama: 'Jasa Pengurus', persen: pctPengurus, nominal: nomPengurus, keterangan: 'Honorarium pengurus koperasi' },
    { kode: 'PENGAWAS', nama: 'Jasa Pengawas', persen: pctPengawas, nominal: nomPengawas, keterangan: 'Honorarium pengawas koperasi' },
    { kode: 'PJP', nama: 'Pengembalian Jasa Pinjaman (PJP)', persen: pctPjp, nominal: nomPjp, keterangan: 'Proporsional Bunga Reguler + Sebrakan' },
    { kode: 'PENDIRI', nama: 'Jasa Pendiri', persen: pctPendiri, nominal: nomPendiri, keterangan: 'Dibagi rata bagi anggota pendiri aktif' },
  ];

  const activeMembers = anggotaList.filter((a) => a.status === 'Aktif');
  const foundersCount = activeMembers.filter((a) => a.is_pendiri).length || 1;

  const rawRows = activeMembers.map((a) => {
    const memberSimp = simpananList.filter((s) => Number(s.anggota_id) === Number(a.id));
    const totalSimpanan = memberSimp.reduce((acc, s) => acc + getSimpananRowTotal(s), 0);
    const simpananPokokWajib = memberSimp.reduce(
      (acc, s) => acc + Number(s.simpanan_pokok || 0) + Number(s.simpanan_wajib || 0),
      0
    );
    const totalJasaPinjaman = angsuranList
      .filter((ag) => Number(ag.anggota_id) === Number(a.id))
      .reduce((acc, ag) => acc + Number(ag.nominal_bunga), 0);
    const skor = simpananPokokWajib + totalJasaPinjaman * 5;
    return {
      anggota: a,
      totalSimpanan,
      simpananPokokWajib,
      totalJasaPinjaman,
      skor,
    };
  });

  const totalPokokWajib = rawRows.reduce((sum, r) => sum + r.simpananPokokWajib, 0) || 1;
  const totalJasaBunga = rawRows.reduce((sum, r) => sum + r.totalJasaPinjaman, 0) || 1;
  const poolBagikanAnggota = nomAnggota + nomPjp + nomPendiri;

  const allocations: SHUAllocationRow[] = rawRows.map((r) => {
    const shuSimpanan = Math.round((r.simpananPokokWajib / totalPokokWajib) * nomAnggota);
    const pjpPinjaman = Math.round((r.totalJasaPinjaman / totalJasaBunga) * nomPjp);
    const jasaPendiri = r.anggota.is_pendiri ? Math.round(nomPendiri / foundersCount) : 0;
    const estimasiSHU = shuSimpanan + pjpPinjaman + jasaPendiri;
    const porsiPersen =
      poolBagikanAnggota > 0 ? (estimasiSHU / poolBagikanAnggota) * 100 : 0;

    return {
      ...r,
      porsiPersen,
      shuSimpanan,
      pjpPinjaman,
      jasaPendiri,
      estimasiSHU,
    };
  });

  return {
    labaBerjalan,
    pemupukanModal: nomModal,
    poolBagikanAnggota,
    posSummaries,
    allocations,
  };
}

export interface MonthlyBillingRow {
  anggota: Anggota;
  simpananWajib: number;
  iuranSosial: number;
  arisanReguler: number;
  arisanEmas: number;
  angsuranRegulerPokok: number;
  angsuranRegulerBunga: number;
  angsuranSebrakanPokok: number;
  angsuranSebrakanBunga: number;
  totalTagihan: number;
}

export function calculateMonthlyBillingRows(
  anggotaList: Anggota[],
  pinjamanList: PinjamanContract[],
  angsuranList: AngsuranTransaction[],
  arisanList: ArisanGroup[],
  pesertaList: PesertaArisan[]
): MonthlyBillingRow[] {
  const activeMembers = anggotaList.filter((a) => a.status === 'Aktif');

  return activeMembers.map((member) => {
    const memberPeserta = pesertaList.filter((p) => Number(p.anggota_id) === Number(member.id));
    let arisanReguler = 0;
    let arisanEmas = 0;
    memberPeserta.forEach((p) => {
      const grp = arisanList.find((g) => Number(g.id) === Number(p.arisan_id));
      if (!grp) return;
      if (grp.jenis_arisan === 'Emas') arisanEmas += Number(grp.nominal_iuran);
      else arisanReguler += Number(grp.nominal_iuran);
    });

    const activeLoans = pinjamanList.filter(
      (loan) => Number(loan.anggota_id) === Number(member.id) && loan.status !== 'Lunas'
    );
    let angsuranRegulerPokok = 0;
    let angsuranRegulerBunga = 0;
    let angsuranSebrakanPokok = 0;
    let angsuranSebrakanBunga = 0;

    activeLoans.forEach((loan) => {
      const paidCount = angsuranList.filter((a) => Number(a.pinjaman_id) === Number(loan.id)).length;
      const rec = calculateInstallmentRecommendation(loan, paidCount);
      if (loan.jenis_pinjaman === 'Sebrakan') {
        angsuranSebrakanPokok += rec.recommendedPokok;
        angsuranSebrakanBunga += rec.recommendedBunga;
      } else {
        angsuranRegulerPokok += rec.recommendedPokok;
        angsuranRegulerBunga += rec.recommendedBunga;
      }
    });

    const simpananWajib = APP_CONFIG.DEFAULT_SIMPANAN_WAJIB;
    const iuranSosial = APP_CONFIG.DEFAULT_IURAN_SOSIAL;
    const totalTagihan =
      simpananWajib +
      iuranSosial +
      arisanReguler +
      arisanEmas +
      angsuranRegulerPokok +
      angsuranRegulerBunga +
      angsuranSebrakanPokok +
      angsuranSebrakanBunga;

    return {
      anggota: member,
      simpananWajib,
      iuranSosial,
      arisanReguler,
      arisanEmas,
      angsuranRegulerPokok,
      angsuranRegulerBunga,
      angsuranSebrakanPokok,
      angsuranSebrakanBunga,
      totalTagihan,
    };
  });
}
