import React, { useState } from 'react';
import { Eye, LogIn, ShieldCheck, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { StubApiService } from '../../services/stubApiService';

export const LoginModal: React.FC = () => {
  const isLoginModalOpen = useAppStore((s) => s.isLoginModalOpen);
  const setLoginModalOpen = useAppStore((s) => s.setLoginModalOpen);
  const showToast = useAppStore((s) => s.showToast);

  const [username, setUsername] = useState('bendahara_sri');
  const [password, setPassword] = useState('koperasi123');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isLoginModalOpen) return null;

  const fillPreset = (preset: 'bendahara' | 'ketua') => {
    setErrorMsg('');
    if (preset === 'ketua') {
      setUsername('ketua_bambang');
      setPassword('koperasi123');
    } else {
      setUsername('bendahara_sri');
      setPassword('koperasi123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await StubApiService.authenticate(username, password);
    if (!res.success || !res.data) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    setLoginModalOpen(false);
    showToast(
      'Autentikasi Berhasil (FR-01)',
      `Selamat datang kembali, ${res.data.nama} (${res.data.role}).`,
      'success'
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-forest/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-surface w-full max-w-md rounded-3xl p-8 shadow-float border border-sage/20 fade-in relative">
        <button
          type="button"
          onClick={() => setLoginModalOpen(false)}
          className="absolute top-6 right-6 w-8 h-8 rounded-full bg-subtle hover:bg-rose-100 text-ink hover:text-rose-700 flex items-center justify-center transition"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-forest flex items-center justify-center text-gold font-extrabold text-xl shadow-md">
            KM
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cream text-forest">
              Perum CD Bethesda
            </span>
            <h1 className="text-xl font-extrabold text-forest mt-0.5">Koperasi Maju Bersama</h1>
          </div>
        </div>

        <p className="text-sm text-muted mb-6">
          Sistem Informasi Terpusat berbasis <strong>Single-Entry Ledger</strong>. Silakan masuk
          sesuai peran pengurus.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => fillPreset('bendahara')}
            className={`p-3 rounded-2xl border-2 text-left transition ${
              username === 'bendahara_sri'
                ? 'border-forest bg-subtle'
                : 'border-sage/40 bg-surface hover:bg-cream/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-forest uppercase">Aktor Operasional</span>
              <ShieldCheck className="w-4 h-4 text-forest" />
            </div>
            <p className="font-bold text-sm text-ink mt-1">Bendahara</p>
            <p className="text-[11px] text-muted">Full CRUD, Input & Koreksi</p>
          </button>

          <button
            type="button"
            onClick={() => fillPreset('ketua')}
            className={`p-3 rounded-2xl border-2 text-left transition ${
              username === 'ketua_bambang'
                ? 'border-forest bg-subtle'
                : 'border-sage/40 bg-surface hover:bg-cream/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sage-dark uppercase">Aktor Eksekutif</span>
              <Eye className="w-4 h-4 text-sage-dark" />
            </div>
            <p className="font-bold text-sm text-ink mt-1">Ketua Koperasi</p>
            <p className="text-[11px] text-muted">Monitoring & Agregat RAT</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-forest uppercase mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-sage/40 bg-subtle/60 text-sm font-semibold text-ink focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest uppercase mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-sage/40 bg-subtle/60 text-sm font-semibold text-ink focus:outline-none focus:border-forest"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-100 text-rose-800 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-forest hover:bg-forest-hover text-gold font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Sistem (FR-01)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
