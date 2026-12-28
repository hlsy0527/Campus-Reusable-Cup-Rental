import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../store';

export const Toast: React.FC = () => {
  const { toast, clearToast } = useApp();

  if (!toast) return null;

  const toneStyles = {
    success:
      'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary border-light-secondary dark:border-dark-secondary',
    info: 'bg-light-inverse-surface dark:bg-dark-surface-container-highest text-light-inverse-on-surface dark:text-dark-on-surface border-light-inverse-surface dark:border-dark-outline-variant',
    error:
      'bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error border-light-error dark:border-dark-error',
  };

  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm pointer-events-auto"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-[14px] font-medium ${toneStyles[toast.tone]}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-[18px] h-[18px] shrink-0" />
          <span className="leading-snug">{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={clearToast}
          aria-label="關閉通知"
          className="p-1 rounded-md opacity-80 hover:opacity-100 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
