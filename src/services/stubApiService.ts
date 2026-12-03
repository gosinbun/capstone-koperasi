import {
  AddPesertaArisanDTO,
  Anggota,
  AngsuranTransaction,
  ApiResponse,
  ArisanGroup,
  CreateAngsuranDTO,
  CreateArisanGroupDTO,
  CreatePembayaranArisanDTO,
  CreatePinjamanDTO,
  CreateSimpananDTO,
  CreateTabunganDTO,
  CreateTabunganEmasDTO,
  CreateUserDTO,
  PembayaranArisan,
  PesertaArisan,
  PinjamanContract,
  SaveAnggotaDTO,
  SHUMeta,
  SimpananTransaction,
  TabunganEmasTransaction,
  TabunganTransaction,
  UpdateSHUMetaDTO,
  User,
} from '../types';
import { useAppStore } from '../store/useAppStore';
import { APP_CONFIG } from '../config/constants';
import {
  calculateGoldGram,
  getMemberAllFundBalance,
  getMemberEmasBalance,
  validateWithdrawal,
} from './calculationEngine';
import {
  formatGram,
  formatRp,
  generateEntityId,
  getCurrentTimestamp,
  getTodayDateISO,
} from '../utils/formatters';

function buildResponse<T>(
  success: boolean,
  statusCode: number,
  message: string,
  data: T | null,
  errors?: Record<string, string>
): ApiResponse<T> {
  return {
    success,
    statusCode,
    message,
    data,
    errors,
    timestamp: new Date().toISOString(),
  };
}

export const StubApiService = {
  async authenticate(username: string, password: string): Promise<ApiResponse<User>> {
    const store = useAppStore.getState();
    const cleanUser = username.trim().toLowerCase();
    const found = store.users.find(
      (u) => u.username.toLowerCase() === cleanUser && u.status === 'Aktif'
    );
    if (!found || !password.trim()) {
      return buildResponse<User>(
        false,
        401,
        'Kredensial tidak valid atau akun pengurus berstatus Nonaktif.',
        null,
        { auth: 'Username atau password salah / akun nonaktif' }
      );
    }
    store.setCurrentUser(found);
    return buildResponse(true, 200, `Selamat datang kembali, ${found.nama}.`, found);
  },

  async saveAnggota(payload: SaveAnggotaDTO): Promise<ApiResponse<Anggota>> {
    const store = useAppStore.getState();
    const cleanNama = payload.nama_anggota.trim();
    const cleanNo = payload.nomor_anggota.trim();
    const cleanNik = payload.nik.trim();

    if (!cleanNama || !cleanNo) {
      return buildResponse<Anggota>(false, 422, 'Nama dan Nomor Anggota wajib diisi.', null);
    }
    if (!/^\d{16}$/.test(cleanNik)) {
      return buildResponse<Anggota>(
        false,
        422,
        'NIK wajib terdiri dari tepat 16 digit angka (UU PDP).',
        null
      );
    }
    const isDuplicateNo = store.anggota.some(
      (a) => a.nomor_anggota.toLowerCase() === cleanNo.toLowerCase() && a.id !== payload.id
    );
    if (isDuplicateNo) {
      return buildResponse<Anggota>(
        false,
        409,
        `Nomor Anggota ${cleanNo} sudah digunakan (BR-01).`,
        null
      );
    }

    if (payload.id) {
      let updatedMember: Anggota | null = null;
      const nextList = store.anggota.map((a) => {
        if (a.id !== payload.id) return a;
        updatedMember = {
          ...a,
          nomor_anggota: cleanNo,
          nama_anggota: cleanNama,
          nik: cleanNik,
          alamat: payload.alamat.trim(),
          nomor_telepon: payload.nomor_telepon.trim(),
          status: payload.status,
        };
        return updatedMember;
      });
      store.updateStoreData({ anggota: nextList });
      return buildResponse<Anggota>(true, 200, `Profil ${cleanNama} berhasil diperbarui.`, updatedMember);
    }

    const newMember: Anggota = {
      id: Math.max(0, ...store.anggota.map((a) => a.id)) + 1,
      nomor_anggota: cleanNo,
      nama_anggota: cleanNama,
      nik: cleanNik,
      alamat: payload.alamat.trim(),
      nomor_telepon: payload.nomor_telepon.trim(),
      tanggal_bergabung: payload.tanggal_bergabung || getTodayDateISO(),
      status: payload.status,
    };
    store.updateStoreData({ anggota: [...store.anggota, newMember] });
    return buildResponse(
      true,
      201,
      `${cleanNama} resmi terdaftar di Koperasi Maju Bersama.`,
      newMember
    );
  },

  async createSimpanan(payload: CreateSimpananDTO): Promise<ApiResponse<SimpananTransaction>> {
    const store = useAppStore.getState();
    const member = store.anggota.find((a) => a.id === payload.anggota_id);
    if (!member || member.status !== 'Aktif') {
      return buildResponse<SimpananTransaction>(
        false,
        422,
        'Transaksi ditolak: Anggota tidak valid atau berstatus nonaktif (UC-06).',
        null
      );
    }
    const total =
      payload.simpanan_pokok +
      payload.simpanan_wajib +
      payload.simpanan_sukarela +
      payload.bunga_simpanan_sukarela +
      Number(payload.iuran_sosial || 0) +
      Number(payload.simpanan_berjangka || 0) +
      Number(payload.titipan_ibu_ibu || 0);
    if (total <= 0) {
      return buildResponse<SimpananTransaction>(
        false,
        422,
        'Total setoran simpanan harus lebih besar dari Rp 0.',
        null
      );
    }

    const newTx: SimpananTransaction = {
      id: generateEntityId(
        'TRX-SMP',
        store.simpanan.map((s) => s.id)
      ),
      ...payload,
      iuran_sosial: Number(payload.iuran_sosial || 0),
      simpanan_berjangka: Number(payload.simpanan_berjangka || 0),
      titipan_ibu_ibu: Number(payload.titipan_ibu_ibu || 0),
      metode_bayar: payload.metode_bayar || 'Tunai',
      created_by: store.currentUser.nama,
      is_koreksi: false,
      koreksi_info: null,
    };
    store.updateStoreData({ simpanan: [...store.simpanan, newTx] });
    return buildResponse(
      true,
      201,
      `Mutasi ${newTx.id} otomatis memperbarui Buku Kas dan Dashboard Ketua.`,
      newTx
    );
  },

  async createTabungan(payload: CreateTabunganDTO): Promise<ApiResponse<TabunganTransaction>> {
    const store = useAppStore.getState();
    const source = payload.sumber_dana || 'Tabungan Bulanan';
    const currentBal = getMemberAllFundBalance(
      store.tabungan,
      store.simpanan,
      payload.anggota_id,
      source
    );
    if (payload.nominal <= 0) {
      return buildResponse<TabunganTransaction>(
        false,
        422,
        'Nominal mutasi tabungan harus lebih besar dari Rp 0.',
        null
      );
    }
    if (payload.jenis_transaksi === 'Penarikan') {
      const check = validateWithdrawal(currentBal, payload.nominal);
      if (!check.valid) {
        return buildResponse<TabunganTransaction>(false, 422, check.message, null);
      }
    }

    const newBal =
      payload.jenis_transaksi === 'Setoran'
        ? currentBal + payload.nominal
        : currentBal - payload.nominal;

    const newTx: TabunganTransaction = {
      id: generateEntityId(
        'TRX-TAB',
        store.tabungan.map((t) => t.id)
      ),
      ...payload,
      sumber_dana: source,
      metode_bayar: payload.metode_bayar || 'Tunai',
      sisa_saldo: newBal,
      created_by: store.currentUser.nama,
      is_koreksi: false,
      koreksi_info: null,
    };
    store.updateStoreData({ tabungan: [...store.tabungan, newTx] });
    return buildResponse(
      true,
      201,
      `${payload.jenis_transaksi} sebesar ${formatRp(payload.nominal)} berhasil dicatat.`,
      newTx
    );
  },

  async createPinjaman(payload: CreatePinjamanDTO): Promise<ApiResponse<PinjamanContract>> {
    const store = useAppStore.getState();
    const hasArrears = store.pinjaman.some(
      (p) => Number(p.anggota_id) === Number(payload.anggota_id) && p.status === 'Menunggak'
    );
    if (hasArrears) {
      return buildResponse<PinjamanContract>(
        false,
        422,
        'Anggota ini masih memiliki kontrak pinjaman aktif yang berstatus MENUNGGAK (US-05)!',
        null
      );
    }
    if (payload.nominal_pinjaman <= 0) {
      return buildResponse<PinjamanContract>(
        false,
        422,
        'Nominal pokok pinjaman harus lebih besar dari Rp 0.',
        null
      );
    }
    if (
      payload.jenis_pinjaman === 'Sebrakan' &&
      (payload.tenor_bulan < 1 || payload.tenor_bulan > APP_CONFIG.MAX_SEBRAKAN_TENOR_MONTHS)
    ) {
      return buildResponse<PinjamanContract>(
        false,
        422,
        `Pinjaman Sebrakan hanya dapat dicicil 1 hingga maksimal ${APP_CONFIG.MAX_SEBRAKAN_TENOR_MONTHS} bulan.`,
        null
      );
    }
    if (
      payload.jenis_pinjaman === 'Reguler' &&
      (payload.tenor_bulan < 1 || payload.tenor_bulan > APP_CONFIG.MAX_REGULER_TENOR_MONTHS)
    ) {
      return buildResponse<PinjamanContract>(
        false,
        422,
        `Tenor Pinjaman Reguler harus antara 1 hingga ${APP_CONFIG.MAX_REGULER_TENOR_MONTHS} bulan.`,
        null
      );
    }

    const noPnj = generateEntityId(
      'PNJ-2024',
      store.pinjaman.map((p) => p.nomor_pinjaman)
    );
    const newLoan: PinjamanContract = {
      id: Math.max(0, ...store.pinjaman.map((p) => p.id)) + 1,
      nomor_pinjaman: noPnj,
      ...payload,
      sisa_saldo_pokok: payload.nominal_pinjaman,
      status: 'Aktif',
      created_by: store.currentUser.nama,
    };
    store.updateStoreData({ pinjaman: [...store.pinjaman, newLoan] });
    return buildResponse(
      true,
      201,
      `Kontrak ${noPnj} tercatat. Kas keluar & potongan admin otomatis masuk ke Buku Kas.`,
      newLoan
    );
  },

  async createAngsuran(payload: CreateAngsuranDTO): Promise<ApiResponse<AngsuranTransaction>> {
    const store = useAppStore.getState();
    const loan = store.pinjaman.find((p) => p.id === payload.pinjaman_id);
    if (!loan) {
      return buildResponse<AngsuranTransaction>(false, 404, 'Kontrak pinjaman tidak ditemukan.', null);
    }
    const nextPrincipal = Math.max(0, Number(loan.sisa_saldo_pokok) - payload.nominal_pokok);
    const countKe =
      store.angsuran.filter((a) => Number(a.pinjaman_id) === Number(loan.id)).length + 1;

    const newAngsuran: AngsuranTransaction = {
      id: generateEntityId(
        'TRX-ANG',
        store.angsuran.map((a) => a.id)
      ),
      pinjaman_id: loan.id,
      nomor_pinjaman: loan.nomor_pinjaman,
      anggota_id: loan.anggota_id,
      angsuran_ke: countKe,
      tanggal_bayar: payload.tanggal_bayar,
      nominal_pokok: payload.nominal_pokok,
      nominal_bunga: payload.nominal_bunga,
      denda: payload.denda,
      sisa_saldo_pinjaman: nextPrincipal,
      created_by: store.currentUser.nama,
      is_koreksi: false,
      koreksi_info: null,
    };

    const nextLoans = store.pinjaman.map((p) =>
      p.id === loan.id
        ? {
            ...p,
            sisa_saldo_pokok: nextPrincipal,
            status: nextPrincipal === 0 ? 'Lunas' : p.status,
          }
        : p
    );

    store.updateStoreData({
      pinjaman: nextLoans,
      angsuran: [...store.angsuran, newAngsuran],
    });
    return buildResponse(
      true,
      201,
      `Sisa pokok pinjaman ${loan.nomor_pinjaman} berkurang menjadi ${formatRp(nextPrincipal)}.`,
      newAngsuran
    );
  },
};
