import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastCtx = createContext(null);

const ICONS = {
  success: 'check_circle',
  error:   'cancel',
  warning: 'warning',
  info:    'info',
};
const COLORS = {
  success: 'bg-soft-mint text-on-primary-container',
  error:   'bg-error-container text-on-error-container',
  warning: 'bg-butter-yellow text-on-warning-container',
  info:    'bg-soft-sky text-on-tertiary-container',
};

export function CBToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const toast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++counter.current;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), duration);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id}
            className={`flex items-center gap-3 ${COLORS[t.type]} rounded-xl px-4 py-3 border border-outline-variant pointer-events-auto animate-fade-up`}
            style={{ boxShadow: '0 10px 28px -6px rgba(52,94,90,0.14)' }}>
            <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>
              {ICONS[t.type]}
            </span>
            <p className="font-label text-label-lg flex-1">{t.message}</p>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useCBToast = () => {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useCBToast must be inside CBToastProvider');
  return ctx;
};
