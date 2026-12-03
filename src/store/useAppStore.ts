import { create } from 'zustand';
import {
  AppStoreState,
  AuditModalData,
  GoldPriceStatus,
  KoreksiInfo,
  ModuleRouteId,
  ToastMessage,
  UIStateMode,
  User,
} from '../types';
import { NAV_ITEMS } from '../config/navigation';
import { cloneSeedData, loadPersistedState, savePersistedState } from './storeHelpers';
import { fetchLiveGoldPrice } from '../services/goldPriceService';
import { formatRp } from '../utils/formatters';

export interface AppStore extends AppStoreState {
  currentPage: ModuleRouteId;
  sidebarCollapsed: boolean;
  uiStateMode: UIStateMode;
  isLoginModalOpen: boolean;
  revealedNIKs: Record<number, boolean>;
  toasts: ToastMessage[];
  auditModal: AuditModalData;
  goldPriceStatus: GoldPriceStatus;
  goldPriceSource: string;
  goldPriceUpdatedAt: string | null;

  navigateTo: (page: ModuleRouteId) => void;
  toggleSidebar: () => void;
  setUIStateMode: (mode: UIStateMode) => void;
  setLoginModalOpen: (open: boolean) => void;
  toggleRevealNIK: (anggotaId: number) => void;
  showToast: (title: string, message: string, type?: 'success' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  openAuditModal: (txId: string, moduleName: string, koreksiInfo: KoreksiInfo) => void;
  closeAuditModal: () => void;

  setCurrentUser: (user: User) => void;
  quickSwitchRole: () => void;
  selectMemberHistory: (anggotaId: number) => void;
  printReceiptForTx: (txId: string) => void;
  updateStoreData: (partial: Partial<AppStoreState>) => void;
  refreshLiveGoldPrice: (notify?: boolean) => Promise<void>;
  resetDemoDatabase: () => void;
}

const initialData = loadPersistedState();

export const useAppStore = create<AppStore>((set, get) => ({
  ...initialData,
  currentPage: 'dashboard',
  sidebarCollapsed: false,
  uiStateMode: 'normal',
  isLoginModalOpen: false,
  revealedNIKs: {},
  toasts: [],
  auditModal: {
    isOpen: false,
    txId: '',
    moduleName: '',
    koreksiInfo: null,
  },
  goldPriceStatus: 'idle',
  goldPriceSource: 'Menunggu sinkronisasi pasar emas...',
  goldPriceUpdatedAt: null,

  navigateTo: (page) => {
    const role = get().currentUser.role;
    const allowed = NAV_ITEMS.find((item) => item.id === page && item.roles.includes(role));
    set({ currentPage: allowed ? page : 'dashboard' });
  },

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setUIStateMode: (mode) => set({ uiStateMode: mode }),

  setLoginModalOpen: (open) => set({ isLoginModalOpen: open }),

  toggleRevealNIK: (anggotaId) =>
    set((s) => ({
      revealedNIKs: {
        ...s.revealedNIKs,
        [anggotaId]: !s.revealedNIKs[anggotaId],
      },
    })),

  showToast: (title, message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({
      toasts: [...s.toasts, { id, title, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3800);
  },

  removeToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),

  openAuditModal: (txId, moduleName, koreksiInfo) =>
    set({
      auditModal: {
        isOpen: true,
        txId,
        moduleName,
        koreksiInfo,
      },
    }),

  closeAuditModal: () =>
    set({
      auditModal: {
        isOpen: false,
        txId: '',
        moduleName: '',
        koreksiInfo: null,
      },
    }),

  setCurrentUser: (user) => {
    set({ currentUser: user, currentPage: 'dashboard' });
    savePersistedState(get());
  },

  quickSwitchRole: () => {
    const state = get();
    const isBendahara = state.currentUser.role === 'Bendahara';
    const nextUser: User = isBendahara
      ? state.users.find((u) => u.role === 'Ketua') || {
          id: 2,
          username: 'ketua_bambang',
          nama: 'Ir. Bambang Wijaya',
          role: 'Ketua',
          status: 'Aktif',
          created_at: '2024-01-10 08:05',
        }
      : state.users.find((u) => u.role === 'Bendahara') || {
          id: 1,
          username: 'bendahara_sri',
          nama: 'Sri Wahyuni, S.E.',
          role: 'Bendahara',
          status: 'Aktif',
          created_at: '2024-01-10 08:00',
        };

    const allowedOnCurrent = NAV_ITEMS.find(
      (item) => item.id === state.currentPage && item.roles.includes(nextUser.role)
    );

    set({
      currentUser: nextUser,
      currentPage: allowedOnCurrent ? state.currentPage : 'dashboard',
    });
    savePersistedState(get());

    if (nextUser.role === 'Ketua') {
      get().showToast(
        'Peran Beralih ke KETUA',
        'Mode Pemantauan Eksekutif aktif. Input transaksi & rincian individu dibatasi (US-11).',
        'warning'
      );
    } else {
      get().showToast(
        'Peran Beralih ke BENDAHARA',
        'Akses penuh operasional, pencatatan Single-Entry & Koreksi Transaksi aktif.',
        'success'
      );
    }
  },

  selectMemberHistory: (anggotaId) => {
    set({ selectedMemberHistoryId: anggotaId, currentPage: 'riwayat' });
    savePersistedState(get());
  },

  printReceiptForTx: (txId) => {
    set({ selectedReceiptTxId: txId, currentPage: 'kwitansi' });
    savePersistedState(get());
  },

  updateStoreData: (partial) => {
    set((s) => ({ ...s, ...partial }));
    savePersistedState(get());
  },

  refreshLiveGoldPrice: async (notify = false) => {
    set({ goldPriceStatus: 'loading' });
    const currentFallback = get().hargaEmasPerGram;
    const result = await fetchLiveGoldPrice(currentFallback);
    set({
      hargaEmasPerGram: result.pricePerGramIdr,
      goldPriceStatus: result.isLive ? 'live' : 'fallback',
      goldPriceSource: result.source,
      goldPriceUpdatedAt: result.updatedAt,
    });
    savePersistedState(get());

    if (notify) {
      if (result.isLive) {
        get().showToast(
          'Harga Emas Real-Time Diperbarui',
          `Harga acuan saat ini: ${formatRp(result.pricePerGramIdr)} / gram (${result.source}).`,
          'success'
        );
      } else {
        get().showToast(
          'Mode Fallback Harga Emas',
          `Gagal menghubungi server pasar emas. Menggunakan harga tersimpan: ${formatRp(
            result.pricePerGramIdr
          )} / gram.`,
          'warning'
        );
      }
    }
  },

  resetDemoDatabase: () => {
    const fresh = cloneSeedData();
    set({
      ...fresh,
      uiStateMode: 'normal',
      revealedNIKs: {},
    });
    savePersistedState(get());
    get().showToast(
      'Data Demo Direset',
      'Seluruh transaksi Single-Entry berhasil dikembalikan ke kondisi awal.',
      'success'
    );
  },
}));
