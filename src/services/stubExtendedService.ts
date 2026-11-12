import {
  AddPesertaArisanDTO,
  AngsuranTransaction,
  ApiResponse,
  ArisanGroup,
  CreateArisanGroupDTO,
  CreatePembayaranArisanDTO,
  CreateTabunganEmasDTO,
  CreateUserDTO,
  KoreksiAngsuranDTO,
  KoreksiPembayaranArisanDTO,
  KoreksiSimpananDTO,
  KoreksiTabunganDTO,
  KoreksiTabunganEmasDTO,
  PembayaranArisan,
  PesertaArisan,
  SHUMeta,
  SimpananTransaction,
  TabunganEmasTransaction,
  TabunganTransaction,
  UpdateSHUMetaDTO,
  User,
} from '../types';
import { useAppStore } from '../store/useAppStore';
import {
  calculateGoldGram,
  getMemberEmasBalance,
  getSimpananRowTotal,
} from './calculationEngine';
import {
  recalculateEmasSnapshots,
  recalculatePinjamanAndAngsuran,
  recalculateTabunganSnapshots,
} from '../store/storeHelpers';
import {
  formatGram,
  formatRp,
  generateEntityId,
  getCurrentTimestamp,
} from '../utils/formatters';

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

export const StubExtendedService = {
  async createArisanGroup(payload: CreateArisanGroupDTO): Promise<ApiResponse<ArisanGroup>> {
    const store = useAppStore.getState();
    const newGroup: ArisanGroup = {
      id: Math.max(0, ...store.arisan.map((g) => g.id)) + 1,
      ...payload,
    };
    store.updateStoreData({ arisan: [...store.arisan, newGroup] });
    return buildResponse(true, 201, `Kelompok ${newGroup.nama_kelompok} berhasil dibuat.`, newGroup);
  },

  async addPesertaArisan(payload: AddPesertaArisanDTO): Promise<ApiResponse<PesertaArisan>> {
    const store = useAppStore.getState();
    const exists = store.peserta_arisan.some(
      (p) => p.arisan_id === payload.arisan_id && p.anggota_id === payload.anggota_id
    );
    if (exists) {
      return buildResponse<PesertaArisan>(
        false,
        409,
        'Anggota sudah terdaftar sebagai peserta pada kelompok arisan ini.',
        null
      );
    }
    const newPeserta: PesertaArisan = {
      id: Math.max(0, ...store.peserta_arisan.map((p) => p.id)) + 1,
      arisan_id: payload.arisan_id,
      anggota_id: payload.anggota_id,
      urutan_pemenang: null,
      status: 'Aktif',
    };
    store.updateStoreData({ peserta_arisan: [...store.peserta_arisan, newPeserta] });
    return buildResponse(true, 201, 'Peserta baru berhasil didaftarkan ke kelompok arisan.', newPeserta);
  },

  async createPembayaranArisan(
    payload: CreatePembayaranArisanDTO
  ): Promise<ApiResponse<PembayaranArisan>> {
    const store = useAppStore.getState();
    const newTx: PembayaranArisan = {
      id: generateEntityId(
        'TRX-ARS',
        store.pembayaran_arisan.map((p) => p.id)
      ),
      ...payload,
      created_by: store.currentUser.nama,
      is_koreksi: false,
      koreksi_info: null,
    };
    store.updateStoreData({ pembayaran_arisan: [...store.pembayaran_arisan, newTx] });
    return buildResponse(
      true,
      201,
      `Pembayaran iuran sebesar ${formatRp(payload.nominal_pembayaran)} berhasil dibukukan.`,
      newTx
    );
  },

  async undiPemenangArisan(arisanId: number): Promise<ApiResponse<PesertaArisan>> {
    const store = useAppStore.getState();
    const candidates = store.peserta_arisan.filter(
      (p) => Number(p.arisan_id) === Number(arisanId) && p.status === 'Aktif'
    );
    if (!candidates.length) {
      return buildResponse<PesertaArisan>(
        false,
        422,
        'Kelompok arisan ini telah menyelesaikan seluruh putaran undian.',
        null
      );
    }
    const existingWinners = store.peserta_arisan.filter(
      (p) => Number(p.arisan_id) === Number(arisanId) && p.status === 'Pemenang'
    ).length;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const winnerRecord: PesertaArisan = {
      ...picked,
      status: 'Pemenang',
      urutan_pemenang: existingWinners + 1,
    };
    const nextPeserta = store.peserta_arisan.map((p) =>
      p.id === picked.id ? winnerRecord : p
    );
    store.updateStoreData({ peserta_arisan: nextPeserta });
    return buildResponse(
      true,
      200,
      `Pemenang Ke-${winnerRecord.urutan_pemenang} berhasil diundi!`,
      winnerRecord
    );
  },

  async createTabunganEmas(
    payload: CreateTabunganEmasDTO
  ): Promise<ApiResponse<TabunganEmasTransaction>> {
    const store = useAppStore.getState();
    const gr = calculateGoldGram(
      payload.nilai_konversi_rupiah,
      payload.harga_emas_saat_transaksi
    );
    const curGr = getMemberEmasBalance(store.tabungan_emas, payload.anggota_id);

    if (payload.jenis_transaksi === 'Penarikan' && gr > curGr) {
      return buildResponse<TabunganEmasTransaction>(
        false,
        422,
        `Saldo emas anggota (${formatGram(curGr)}) kurang dari ${formatGram(gr)}.`,
        null
      );
    }

    const nextGr = Number(
      (payload.jenis_transaksi === 'Setoran' ? curGr + gr : curGr - gr).toFixed(4)
    );
    const newTx: TabunganEmasTransaction = {
      id: generateEntityId(
        'TRX-EMS',
        store.tabungan_emas.map((t) => t.id)
      ),
      ...payload,
      gram_emas: gr,
      total_saldo_emas: nextGr,
      created_by: store.currentUser.nama,
      is_koreksi: false,
      koreksi_info: null,
    };
    store.updateStoreData({ tabungan_emas: [...store.tabungan_emas, newTx] });
    return buildResponse(
      true,
      201,
      `${payload.jenis_transaksi} seberat ${formatGram(gr)} (${formatRp(
        payload.nilai_konversi_rupiah
      )}) berhasil disimpan.`,
      newTx
    );
  },

  async updateSHUMeta(payload: UpdateSHUMetaDTO): Promise<ApiResponse<SHUMeta>> {
    const store = useAppStore.getState();
    const nextMeta: SHUMeta = {
      ...store.shu_meta,
      ...payload,
    };
    store.updateStoreData({ shu_meta: nextMeta });
    return buildResponse(
      true,
      200,
      'Porsi pembagian SHU per anggota telah dihitung ulang secara otomatis.',
      nextMeta
    );
  },

  async createUser(payload: CreateUserDTO): Promise<ApiResponse<User>> {
    const store = useAppStore.getState();
    const cleanUname = payload.username.trim().toLowerCase();
    if (!cleanUname || !payload.nama.trim()) {
      return buildResponse<User>(false, 422, 'Username dan nama pengurus wajib diisi.', null);
    }
    if (store.users.some((u) => u.username.toLowerCase() === cleanUname)) {
      return buildResponse<User>(false, 409, 'Username sudah digunakan.', null);
    }
    const newUser: User = {
      id: Math.max(0, ...store.users.map((u) => u.id)) + 1,
      username: cleanUname,
      nama: payload.nama.trim(),
      role: payload.role,
      status: 'Aktif',
      created_at: getCurrentTimestamp(),
    };
    store.updateStoreData({ users: [...store.users, newUser] });
    return buildResponse(true, 201, `Akun pengurus ${cleanUname} telah aktif.`, newUser);
  },

  async toggleUserStatus(userId: number): Promise<ApiResponse<User>> {
    const store = useAppStore.getState();
    if (store.currentUser.id === userId) {
      return buildResponse<User>(
        false,
        422,
        'Tidak dapat menonaktifkan akun pengurus yang sedang aktif digunakan.',
        null
      );
    }
    let updated: User | null = null;
    const nextUsers = store.users.map((u) => {
      if (u.id !== userId) return u;
      updated = { ...u, status: u.status === 'Aktif' ? 'Nonaktif' : 'Aktif' };
      return updated;
    });
    store.updateStoreData({ users: nextUsers });
    return buildResponse<User>(true, 200, 'Status akun pengurus diperbarui.', updated);
  },
};
