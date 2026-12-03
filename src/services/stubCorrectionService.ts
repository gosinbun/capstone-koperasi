import {
  AngsuranTransaction,
  ApiResponse,
  KoreksiAngsuranDTO,
  KoreksiPembayaranArisanDTO,
  KoreksiSimpananDTO,
  KoreksiTabunganDTO,
  KoreksiTabunganEmasDTO,
  PembayaranArisan,
  SimpananTransaction,
  TabunganEmasTransaction,
  TabunganTransaction,
} from '../types';
import { useAppStore } from '../store/useAppStore';
import { calculateGoldGram, getSimpananRowTotal } from './calculationEngine';
import {
  recalculateEmasSnapshots,
  recalculatePinjamanAndAngsuran,
  recalculateTabunganSnapshots,
} from '../store/storeHelpers';
import { formatGram, formatRp, getCurrentTimestamp } from '../utils/formatters';

function buildResponse<T>(
  success: boolean,
  statusCode: number,
  message: string,
  data: T | null
): ApiResponse<T> {
  return {
    success,
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
}

export const StubCorrectionService = {
  async koreksiSimpanan(payload: KoreksiSimpananDTO): Promise<ApiResponse<SimpananTransaction>> {
    const store = useAppStore.getState();
    const target = store.simpanan.find((s) => s.id === payload.id);
    if (!target || !payload.reason.trim()) {
      return buildResponse<SimpananTransaction>(
        false,
        422,
        'Data transaksi atau alasan koreksi wajib diisi.',
        null
      );
    }
    const oldTotal = getSimpananRowTotal(target);
    const newTotal =
      payload.simpanan_pokok +
      payload.simpanan_wajib +
      payload.simpanan_sukarela +
      payload.bunga_simpanan_sukarela +
      Number(payload.iuran_sosial ?? target.iuran_sosial ?? 0) +
      Number(payload.simpanan_berjangka ?? target.simpanan_berjangka ?? 0) +
      Number(payload.titipan_ibu_ibu ?? target.titipan_ibu_ibu ?? 0);

    const updatedTx: SimpananTransaction = {
      ...target,
      simpanan_pokok: payload.simpanan_pokok,
      simpanan_wajib: payload.simpanan_wajib,
      simpanan_sukarela: payload.simpanan_sukarela,
      bunga_simpanan_sukarela: payload.bunga_simpanan_sukarela,
      iuran_sosial: Number(payload.iuran_sosial ?? target.iuran_sosial ?? 0),
      simpanan_berjangka: Number(payload.simpanan_berjangka ?? target.simpanan_berjangka ?? 0),
      titipan_ibu_ibu: Number(payload.titipan_ibu_ibu ?? target.titipan_ibu_ibu ?? 0),
      is_koreksi: true,
      koreksi_info: {
        old_summary: `Total: ${formatRp(oldTotal)}`,
        new_summary: `Total: ${formatRp(newTotal)}`,
        reason: payload.reason.trim(),
        timestamp: getCurrentTimestamp(),
      },
    };
    const nextList = store.simpanan.map((s) => (s.id === payload.id ? updatedTx : s));
    store.updateStoreData({ simpanan: nextList });
    return buildResponse(
      true,
      200,
      `Transaksi ${payload.id} diperbarui dengan jejak audit Riwayat Koreksi.`,
      updatedTx
    );
  },

  async koreksiTabungan(payload: KoreksiTabunganDTO): Promise<ApiResponse<TabunganTransaction>> {
    const store = useAppStore.getState();
    const target = store.tabungan.find((t) => t.id === payload.id);
    if (!target || !payload.reason.trim()) {
      return buildResponse<TabunganTransaction>(
        false,
        422,
        'Transaksi atau alasan koreksi wajib diisi.',
        null
      );
    }

    const oldSummary = `${target.jenis_transaksi}: ${formatRp(target.nominal)}`;
    const draftList = store.tabungan.map((t) =>
      t.id === payload.id
        ? {
            ...t,
            jenis_transaksi: payload.jenis_transaksi,
            nominal: payload.nominal,
            is_koreksi: true,
            koreksi_info: {
              old_summary: oldSummary,
              new_summary: `${payload.jenis_transaksi}: ${formatRp(payload.nominal)}`,
              reason: payload.reason.trim(),
              timestamp: getCurrentTimestamp(),
            },
          }
        : t
    );

    const recalculated = recalculateTabunganSnapshots(draftList, target.anggota_id);
    const hasNegative = recalculated.some(
      (t) => t.anggota_id === target.anggota_id && t.sisa_saldo < 0
    );
    if (hasNegative) {
      return buildResponse<TabunganTransaction>(
        false,
        422,
        'Koreksi ditolak karena menyebabkan saldo berjalan anggota menjadi negatif.',
        null
      );
    }

    store.updateStoreData({ tabungan: recalculated });
    const finalTx = recalculated.find((t) => t.id === payload.id) || null;
    return buildResponse(true, 200, `Mutasi ${payload.id} berhasil dikoreksi.`, finalTx);
  },

  async koreksiAngsuran(payload: KoreksiAngsuranDTO): Promise<ApiResponse<AngsuranTransaction>> {
    const store = useAppStore.getState();
    const target = store.angsuran.find((a) => a.id === payload.id);
    if (!target || !payload.reason.trim()) {
      return buildResponse<AngsuranTransaction>(
        false,
        422,
        'Transaksi atau alasan koreksi wajib diisi.',
        null
      );
    }

    const oldTotal = target.nominal_pokok + target.nominal_bunga + target.denda;
    const newTotal = payload.nominal_pokok + payload.nominal_bunga + payload.denda;
    const draftAngsuran = store.angsuran.map((a) =>
      a.id === payload.id
        ? {
            ...a,
            nominal_pokok: payload.nominal_pokok,
            nominal_bunga: payload.nominal_bunga,
            denda: payload.denda,
            is_koreksi: true,
            koreksi_info: {
              old_summary: `Pokok ${formatRp(target.nominal_pokok)} | Total ${formatRp(oldTotal)}`,
              new_summary: `Pokok ${formatRp(payload.nominal_pokok)} | Total ${formatRp(newTotal)}`,
              reason: payload.reason.trim(),
              timestamp: getCurrentTimestamp(),
            },
          }
        : a
    );

    const { updatedPinjaman, updatedAngsuran } = recalculatePinjamanAndAngsuran(
      store.pinjaman,
      draftAngsuran,
      target.pinjaman_id
    );

    store.updateStoreData({
      pinjaman: updatedPinjaman,
      angsuran: updatedAngsuran,
    });
    const finalTx = updatedAngsuran.find((a) => a.id === payload.id) || null;
    return buildResponse(true, 200, `Angsuran ${payload.id} berhasil dikoreksi.`, finalTx);
  },

  async koreksiPembayaranArisan(
    payload: KoreksiPembayaranArisanDTO
  ): Promise<ApiResponse<PembayaranArisan>> {
    const store = useAppStore.getState();
    const target = store.pembayaran_arisan.find((p) => p.id === payload.id);
    if (!target || !payload.reason.trim()) {
      return buildResponse<PembayaranArisan>(
        false,
        422,
        'Transaksi atau alasan koreksi wajib diisi.',
        null
      );
    }

    const updatedTx: PembayaranArisan = {
      ...target,
      nominal_pembayaran: payload.nominal_pembayaran,
      is_koreksi: true,
      koreksi_info: {
        old_summary: `Iuran: ${formatRp(target.nominal_pembayaran)}`,
        new_summary: `Iuran: ${formatRp(payload.nominal_pembayaran)}`,
        reason: payload.reason.trim(),
        timestamp: getCurrentTimestamp(),
      },
    };
    const nextList = store.pembayaran_arisan.map((p) => (p.id === payload.id ? updatedTx : p));
    store.updateStoreData({ pembayaran_arisan: nextList });
    return buildResponse(true, 200, `Setoran arisan ${payload.id} berhasil dikoreksi.`, updatedTx);
  },

  async koreksiTabunganEmas(
    payload: KoreksiTabunganEmasDTO
  ): Promise<ApiResponse<TabunganEmasTransaction>> {
    const store = useAppStore.getState();
    const target = store.tabungan_emas.find((t) => t.id === payload.id);
    if (!target || !payload.reason.trim()) {
      return buildResponse<TabunganEmasTransaction>(
        false,
        422,
        'Transaksi atau alasan koreksi wajib diisi.',
        null
      );
    }

    const newGram = calculateGoldGram(
      payload.nilai_konversi_rupiah,
      payload.harga_emas_saat_transaksi
    );

    const draftList = store.tabungan_emas.map((t) =>
      t.id === payload.id
        ? {
            ...t,
            jenis_transaksi: payload.jenis_transaksi,
            harga_emas_saat_transaksi: payload.harga_emas_saat_transaksi,
            nilai_konversi_rupiah: payload.nilai_konversi_rupiah,
            gram_emas: newGram,
            is_koreksi: true,
            koreksi_info: {
              old_summary: `${target.jenis_transaksi} ${formatGram(target.gram_emas)} (${formatRp(
                target.nilai_konversi_rupiah
              )})`,
              new_summary: `${payload.jenis_transaksi} ${formatGram(newGram)} (${formatRp(
                payload.nilai_konversi_rupiah
              )})`,
              reason: payload.reason.trim(),
              timestamp: getCurrentTimestamp(),
            },
          }
        : t
    );

    const recalculated = recalculateEmasSnapshots(draftList, target.anggota_id);
    const hasNegative = recalculated.some(
      (t) => t.anggota_id === target.anggota_id && t.total_saldo_emas < 0
    );
    if (hasNegative) {
      return buildResponse<TabunganEmasTransaction>(
        false,
        422,
        'Koreksi ditolak karena menyebabkan saldo gram emas anggota menjadi negatif.',
        null
      );
    }

    store.updateStoreData({ tabungan_emas: recalculated });
    const finalTx = recalculated.find((t) => t.id === payload.id) || null;
    return buildResponse(true, 200, `Transaksi emas ${payload.id} berhasil dikoreksi.`, finalTx);
  },
};
