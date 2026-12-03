import { beforeEach, describe, expect, it } from 'vitest';
import {
  calculateGoldGram,
  calculateGoldPortfolioPerformance,
  calculateInstallmentRecommendation,
  calculateLoanDisbursement,
  calculateMonthlyBillingRows,
  calculateSHU,
  validateWithdrawal,
} from '../calculationEngine';
import {
  deriveBukuKasLedger,
  deriveMonthlyCashbookSummaries,
  getAvailableLedgerYears,
} from '../singleEntryEngine';
import { deriveCooperativeHealth, deriveFinancialStatements } from '../financialReportEngine';
import { fetchLiveGoldPrice, TROY_OUNCE_IN_GRAMS } from '../goldPriceService';
import { INITIAL_SEED_DATA } from '../mockData';
import { StubApiService } from '../stubApiService';
import { StubExtendedService } from '../stubExtendedService';
import { useAppStore } from '../../store/useAppStore';
import { buildWhatsAppUrl, formatBillingWhatsAppMessage } from '../../utils/whatsappFormatter';

function createMockResponse(body: object, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response;
}

describe('Single-Entry Ledger & Buku Kas Bulanan Tahun Buku 2024 (datamajubersama/)', () => {
  it('menghasilkan ledger kronologis 2024 tanpa label Tabungan Harian dan mencakup Arisan + Operasional', () => {
    const ledger = deriveBukuKasLedger(INITIAL_SEED_DATA);
    expect(ledger.length).toBeGreaterThan(1000);

    const tabunganEntries = ledger.filter((entry) => entry.modul === 'Tabungan');
    expect(tabunganEntries.length).toBe(INITIAL_SEED_DATA.tabungan.length);
    tabunganEntries.forEach((entry) => {
      expect(entry.keterangan.toLowerCase()).not.toContain('harian');
    });

    expect(ledger.some((e) => e.modul === 'Pencairan Arisan')).toBe(true);
    expect(ledger.some((e) => e.modul === 'Potongan Arisan')).toBe(true);
    expect(ledger.some((e) => e.modul === 'Biaya Operasional')).toBe(true);
    expect(ledger.some((e) => e.modul === 'Kas Bon')).toBe(true);
  });

  it('memisahkan Buku Kas 12 bulan 2024 dengan Saldo Awal Jan 2024 tepat Rp 9.383.295 & Tunai+Bank konsisten', () => {
    const ledger = deriveBukuKasLedger(INITIAL_SEED_DATA);
    const years = getAvailableLedgerYears(ledger, 2024);
    expect(years).toContain(2024);
    expect(years).toContain(2023);

    const summaries2024 = deriveMonthlyCashbookSummaries(
      ledger,
      INITIAL_SEED_DATA.saldoAwalKas,
      2024
    );
    expect(summaries2024).toHaveLength(12);
    expect(summaries2024[0].openingBalance).toBe(9383295);

    summaries2024.forEach((summary) => {
      summary.entries.forEach((entry) => {
        expect(entry.tanggal.startsWith(summary.monthKey)).toBe(true);
      });
      expect(summary.closingBalance).toBe(
        summary.openingBalance + summary.totalMasuk - summary.totalKeluar
      );
      expect(summary.closingCashBalance + summary.closingBankBalance).toBe(summary.closingBalance);
    });

    for (let i = 1; i < summaries2024.length; i += 1) {
      expect(summaries2024[i].openingBalance).toBe(summaries2024[i - 1].closingBalance);
    }

    const lastLedgerBalance = ledger[ledger.length - 1].saldo_berjalan;
    expect(summaries2024[11].closingBalance).toBe(lastLedgerBalance);
  });
});

describe('Neraca Seimbang 2024, Laba/Rugi 2024, SHU 7 Pos, & Kesehatan Koperasi', () => {
  it('menghasilkan Neraca Aktiva === Pasiva dan angka kunci sesuai NERACA LABA RUGI DES 2024', () => {
    const { incomeStatement, balanceSheet } = deriveFinancialStatements(INITIAL_SEED_DATA, 2024);
    expect(balanceSheet.isBalanced).toBe(true);
    expect(balanceSheet.aktiva.totalAktiva).toBe(balanceSheet.pasiva.totalPasiva);
    expect(balanceSheet.aktiva.kasBon).toBe(6600000);
    expect(balanceSheet.pasiva.simpananPokok).toBe(7350000);
    expect(balanceSheet.pasiva.simpananWajib).toBe(45770000);
    expect(balanceSheet.pasiva.simpananBerjangka).toBe(0);
    expect(incomeStatement.potonganArisan).toBe(300000);
    expect(incomeStatement.dendaReguler).toBe(225000);
    expect(incomeStatement.dendaSebrakan).toBe(2000000);
    expect(incomeStatement.adminReguler).toBe(5317800);
    expect(incomeStatement.labaBersih).toBe(
      incomeStatement.totalPendapatan - incomeStatement.totalBiaya
    );
  });

  it('menghitung SHU 7 pos resmi koperasi (32/40/7/10/1/5/5%) untuk 30 anggota aktif & 22 pendiri', () => {
    const shu = calculateSHU(
      INITIAL_SEED_DATA.anggota,
      INITIAL_SEED_DATA.simpanan,
      INITIAL_SEED_DATA.angsuran,
      INITIAL_SEED_DATA.shu_meta
    );
    expect(shu.posSummaries).toHaveLength(7);
    const totalPct = shu.posSummaries.reduce((sum, p) => sum + p.persen, 0);
    expect(totalPct).toBe(100);
    expect(shu.pemupukanModal).toBe(Math.round(50031598 * 0.32));
    expect(shu.allocations).toHaveLength(30);

    const founders = shu.allocations.filter((a) => a.anggota.is_pendiri);
    const nonFounders = shu.allocations.filter((a) => !a.anggota.is_pendiri);
    expect(founders).toHaveLength(22);
    expect(nonFounders).toHaveLength(8);
    expect(founders[0].jasaPendiri).toBeGreaterThan(0);
    expect(nonFounders[0].jasaPendiri).toBe(0);
  });

  it('menghasilkan Indikator Kesehatan Koperasi (Early Warning Pulse)', () => {
    const ledger = deriveBukuKasLedger(INITIAL_SEED_DATA);
    const { balanceSheet } = deriveFinancialStatements(INITIAL_SEED_DATA, 2024);
    const health = deriveCooperativeHealth(INITIAL_SEED_DATA, ledger, balanceSheet);
    expect(health.isBalanceSheetBalanced).toBe(true);
    expect(health.arrearsCount).toBe(1);
    expect(health.correctedTxCount).toBeGreaterThanOrEqual(1);
  });
});

describe('Validasi Tabungan Bulanan, Pinjaman Sebrakan, Arisan Otomatis, & Kas Operasional', () => {
  beforeEach(() => {
    useAppStore.getState().resetDemoDatabase();
  });

  it('memblokir penarikan tabungan melebihi saldo berjalan (US-04)', () => {
    expect(validateWithdrawal(1000000, 1500000).valid).toBe(false);
    expect(validateWithdrawal(1000000, 0).valid).toBe(false);
    expect(validateWithdrawal(1000000, 1000000).valid).toBe(true);
  });

  it('menghitung cicilan pokok bulanan Reguler & Sebrakan serta melunasi tepat di bulan ke-3', () => {
    const sebrakan = calculateLoanDisbursement(3000000, 3, 'Sebrakan', 2.5);
    expect(sebrakan.potonganAdministrasi).toBe(30000);
    expect(sebrakan.estimasiPokokBulanan).toBe(1000000);
    expect(sebrakan.estimasiBungaBulanan).toBe(75000);

    const sampleSebrakan = {
      id: 999,
      nomor_pinjaman: 'PNJ-2024-999',
      anggota_id: 2,
      jenis_pinjaman: 'Sebrakan' as const,
      tanggal_pinjam: '2024-10-05',
      nominal_pinjaman: 3000000,
      tenor_bulan: 3,
      bunga_pinjaman: 2.5,
      potongan_administrasi: 30000,
      sisa_saldo_pokok: 2000000,
      status: 'Aktif' as const,
      created_by: 'Sri Wahyuni, S.E.',
    };

    const recKe2 = calculateInstallmentRecommendation(sampleSebrakan, 1);
    expect(recKe2.recommendedPokok).toBe(1000000);
    const recKe3 = calculateInstallmentRecommendation(
      { ...sampleSebrakan, sisa_saldo_pokok: 1000000 },
      2
    );
    expect(recKe3.recommendedPokok).toBe(1000000);
  });

  it('menolak Sebrakan tenor > 3 bulan dan menerima tenor 1-3 bulan', async () => {
    const eligibleMemberId =
      INITIAL_SEED_DATA.anggota.find(
        (a) =>
          a.status === 'Aktif' &&
          !INITIAL_SEED_DATA.pinjaman.some((p) => p.anggota_id === a.id && p.status === 'Menunggak')
      )?.id || 1;

    const rejected = await StubApiService.createPinjaman({
      anggota_id: eligibleMemberId,
      jenis_pinjaman: 'Sebrakan',
      tanggal_pinjam: '2024-12-07',
      nominal_pinjaman: 3000000,
      tenor_bulan: 4,
      bunga_pinjaman: 2.5,
      potongan_administrasi: 30000,
    });
    expect(rejected.success).toBe(false);

    const accepted = await StubApiService.createPinjaman({
      anggota_id: eligibleMemberId,
      jenis_pinjaman: 'Sebrakan',
      tanggal_pinjam: '2024-12-07',
      nominal_pinjaman: 3000000,
      tenor_bulan: 3,
      bunga_pinjaman: 2.5,
      potongan_administrasi: 30000,
    });
    expect(accepted.success).toBe(true);
  });

  it('otomatis mencatat pencairan arisan ke Buku Kas saat undian & mendukung catat biaya operasional', async () => {
    const beforePencairan = useAppStore.getState().pencairan_arisan.length;
    const undiRes = await StubExtendedService.undiPemenangArisan(1);
    expect(undiRes.success).toBe(true);
    expect(useAppStore.getState().pencairan_arisan.length).toBe(beforePencairan + 1);

    const oprRes = await StubExtendedService.createOperasionalKas({
      tanggal: '2024-12-07',
      kategori: 'Biaya Umum & Admin',
      keterangan: 'Fotokopi berkas RAT 2024',
      nominal: 45000,
      metode_bayar: 'Tunai',
    });
    expect(oprRes.success).toBe(true);
  });
});

describe('Tagihan Bulanan, Asisten WhatsApp 1-Klik, & Harga Emas Real-Time', () => {
  it('menghitung tagihan bulanan 30 anggota aktif dan memformat pesan WhatsApp 1-klik', () => {
    const rows = calculateMonthlyBillingRows(
      INITIAL_SEED_DATA.anggota,
      INITIAL_SEED_DATA.pinjaman,
      INITIAL_SEED_DATA.angsuran,
      INITIAL_SEED_DATA.arisan,
      INITIAL_SEED_DATA.peserta_arisan
    );
    expect(rows.length).toBe(30);
    const msg = formatBillingWhatsAppMessage(rows[0], 'Desember 2024');
    expect(msg).toContain('TAGIHAN BULANAN KOPERASI MAJU BERSAMA');
    expect(msg).toContain(rows[0].anggota.nama_anggota);
    const url = buildWhatsAppUrl(rows[0].anggota.nomor_telepon, msg);
    expect(url).toContain('https://wa.me/6281234567801?text=');
  });

  it('mengambil harga emas real-time, fallback dengan aman, dan menghitung imbal hasil emas', async () => {
    const live = await fetchLiveGoldPrice(1520000, async (url) => {
      if (url.includes('xaus.com')) {
        return createMockResponse({ xau: { price: 2143119.83, currency: 'IDR', unit: 'gram' } });
      }
      return createMockResponse({}, false, 500);
    });
    expect(live.isLive).toBe(true);
    expect(live.pricePerGramIdr).toBe(2143120);

    const fallback1 = await fetchLiveGoldPrice(1520000, async (url) => {
      if (url.includes('xaus.com')) throw new Error('down');
      if (url.includes('gold-api.com')) return createMockResponse({ price: 3110.34768 });
      if (url.includes('open.er-api.com')) return createMockResponse({ rates: { IDR: 16500 } });
      return createMockResponse({}, false, 500);
    });
    expect(fallback1.pricePerGramIdr).toBe(Math.round((3110.34768 * 16500) / TROY_OUNCE_IN_GRAMS));

    const offline = await fetchLiveGoldPrice(1520000, async () => {
      throw new Error('offline');
    });
    expect(offline.isLive).toBe(false);
    expect(offline.pricePerGramIdr).toBe(1520000);

    expect(calculateGoldGram(1000000, 2143120)).toBe(0.4666);
    const perf = calculateGoldPortfolioPerformance(INITIAL_SEED_DATA.tabungan_emas, 2100000);
    expect(perf.totalGram).toBe(3.5);
    expect(perf.unrealizedGainLoss).toBeGreaterThan(0);
  });
});
