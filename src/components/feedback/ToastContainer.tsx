import React from 'react';
import { createPortal } from 'react-dom';
import { useAppStore } from '../../store/useAppStore';

export const ToastContainer: React.FC = () => {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  if (!toasts?.length) return null;

  const colorMap: Record<'success' | 'warning' | 'error', string> = {
    success: 'bg-forest border-gold text-surface',
    warning: 'bg-amber-800 border-cream text-surface',
    error: 'bg-rose-800 border-rose-300 text-surface',
  };

  return createPortal(
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-4 flex flex-col items-center gap-2 pointer-events-none print:hidden">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => removeToast(t.id)}
          className={`pointer-events-auto cursor-pointer w-full px-4 py-3 rounded-2xl border-2 shadow-float flex items-start gap-3 fade-in ${
            colorMap[t.type]
          }`}
        >
          <div className="w-6 h-6 rounded-full bg-gold text-forest flex items-center justify-center font-extrabold text-xs shrink-0 mt-0.5">
            {t.type === 'error' ? '!' : '✓'}
          </div>
          <div>
            <p className="font-extrabold text-xs text-gold">{t.title}</p>
            <p className="text-xs leading-snug mt-0.5">{t.message}</p>
          </div>
        </div>
      ))}
    </div>,
    document.body
  );
};
