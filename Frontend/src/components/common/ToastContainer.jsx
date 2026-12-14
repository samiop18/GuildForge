import React from 'react';
import { useGuildForge } from '../../context/GuildForgeContext';
import { CloseIcon } from './Icons';

export function ToastContainer() {
  const { toasts, dismissToast } = useGuildForge();

  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs sm:text-sm shadow-2xl border backdrop-blur-md ${
            toast.tone === 'lime'
              ? 'bg-[#101812]/95 border-[#C6F45B]/45 text-[#F5F7F2]'
              : 'bg-[#101812]/95 border-white/15 text-[#A1AAA1]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                toast.tone === 'lime' ? 'bg-[#C6F45B]' : 'bg-[#A1AAA1]'
              }`}
            />
            <span className="truncate">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#68736A] hover:text-[#F5F7F2] cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
