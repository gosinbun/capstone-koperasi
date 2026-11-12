import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface SlideOverDrawerProps {
  isOpen: boolean;
  tag: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const SlideOverDrawer: React.FC<SlideOverDrawerProps> = ({
  isOpen,
  tag,
  title,
  onClose,
  children,
  footer,
}) => {
  return createPortal(
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] z-[60] transition-opacity"
        />
      )}
      <aside
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 h-full w-full max-w-[480px] bg-surface shadow-float border-l border-sage/30 z-[70] drawer-transition flex flex-col justify-between ${
          isOpen
            ? 'translate-x-0 visible pointer-events-auto'
            : 'translate-x-full invisible pointer-events-none'
        }`}
      >
        <div className="p-6 border-b border-sage/20 flex items-center justify-between bg-subtle/60">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gold text-forest">
              {tag}
            </span>
            <h3 className="text-lg font-extrabold text-forest mt-1">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface hover:bg-rose-100 text-ink hover:text-rose-700 flex items-center justify-center border border-sage/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">{children}</div>

        {footer && (
          <div className="p-5 border-t border-sage/20 bg-subtle/40 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </aside>
    </>,
    document.body
  );
};
