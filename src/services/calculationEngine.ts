import {
  Anggota,
  AngsuranTransaction,
  LoanType,
  PinjamanContract,
  SHUAllocationRow,
  SHUMeta,
  SimpananTransaction,
  TabunganEmasTransaction,
  TabunganTransaction,
} from '../types';
import { APP_CONFIG } from '../config/constants';

export function getSimpananRowTotal(s: SimpananTransaction): number {
  return (
    Number(s.simpanan_pokok) +
    Number(s.simpanan_wajib) +
    Number(s.simpanan_sukarela) +
    Number(s.bunga_simpanan_sukarela)
  );
}

export function getMemberTabunganBalance(
  tabunganList: TabunganTransaction[],
  anggotaId: number
): number {
  return tabunganList
    .filter((t) => Number(t.anggota_id) === Number(anggotaId))
    .reduce((bal, t) => {
      return bal + (t.jenis_transaksi === 'Setoran' ? Number(t.nominal) : -Number(t.nominal));
    }, 0);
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
  const safeTenor = Math.max(1, tenorBulan);
  const estimasiPokokBulanan =
    jenisPinjaman === 'Sebrakan' ? 0 : Math.round(nominalPinjaman / safeTenor);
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

  let recommendedPokok = 0;
  if (contract.jenis_pinjaman === 'Sebrakan') {
    recommendedPokok =
      angsuranKe >= contract.tenor_bulan ? Number(contract.sisa_saldo_pokok) : 0;
  } else {
    const monthlyPrincipal = Math.round(
      Number(contract.nominal_pinjaman) / Math.max(1, Number(contract.tenor_bulan))
    );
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
  allocations: SHUAllocationRow[];
} {
  const labaBerjalan = Number(shuMeta.laba_rugi_berjalan) || 0;
  const pemupukanModal = Math.round(
    labaBerjalan * (Number(shuMeta.persen_pemupukan_modal) / 100)
  );
  const poolBagikanAnggota = Math.max(0, labaBerjalan - pemupukanModal);

  const activeMembers = anggotaList.filter((a) => a.status === 'Aktif');
  const rawRows = activeMembers.map((a) => {
    const totalSimpanan = simpananList
      .filter((s) => Number(s.anggota_id) === Number(a.id))
      .reduce((acc, s) => acc + getSimpananRowTotal(s), 0);
    const totalJasaPinjaman = angsuranList
      .filter((ag) => Number(ag.anggota_id) === Number(a.id))
      .reduce((acc, ag) => acc + Number(ag.nominal_bunga), 0);
    const skor = totalSimpanan + totalJasaPinjaman * 5;
    return {
      anggota: a,
      totalSimpanan,
      totalJasaPinjaman,
      skor,
    };
  });

  const totalSkor = rawRows.reduce((sum, r) => sum + r.skor, 0) || 1;

  const allocations: SHUAllocationRow[] = rawRows.map((r) => {
    const porsiPersen = (r.skor / totalSkor) * 100;
    const estimasiSHU = Math.round((r.skor / totalSkor) * poolBagikanAnggota);
    return {
      ...r,
      porsiPersen,
      estimasiSHU,
    };
  });

  return {
    labaBerjalan,
    pemupukanModal,
    poolBagikanAnggota,
    allocations,
  };
}
