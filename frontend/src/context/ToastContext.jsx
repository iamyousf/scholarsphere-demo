import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Info, X } from 'lucide-react';
import { SuccessCheck } from '../components/meridian';

const ToastContext = createContext(null);

const TONES = {
  success: { bar: 'bg-m-teal', icon: 'text-m-teal' },
  error: { bar: 'bg-m-coral', icon: 'text-m-coral' },
  info: { bar: 'bg-m-gold', icon: 'text-m-gold' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type, duration }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const toast = useMemo(
    () => ({
      success: (msg) => showToast(msg, 'success'),
      error: (msg) => showToast(msg, 'error', 5500),
      info: (msg) => showToast(msg, 'info'),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:w-full lg:bottom-16"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const tone = TONES[t.type] || TONES.info;
            const Icon = t.type === 'error' ? AlertCircle : Info;
            return (
              <motion.div
                key={t.id}
                layout
                role="status"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.2 } }}
                exit={{ opacity: 0, x: 16, transition: { duration: 0.16 } }}
                className="meridian pointer-events-auto relative flex items-start gap-2.5 overflow-hidden rounded-xl border border-m-line bg-m-panel p-3.5 shadow-modal"
              >
                <span className={tone.icon}>
                  {t.type === 'success' ? <SuccessCheck className="h-4 w-4" /> : <Icon className="h-4 w-4" aria-hidden />}
                </span>
                <p className="flex-1 text-xs font-medium leading-relaxed text-m-ink">{t.message}</p>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="m-focus rounded p-0.5 text-m-muted hover:text-m-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                {t.duration > 0 && (
                  <motion.span
                    aria-hidden
                    className={`absolute bottom-0 left-0 h-px ${tone.bar}`}
                    initial={{ width: '100%' }}
                    animate={{ width: 0 }}
                    transition={{ duration: t.duration / 1000, ease: 'linear' }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      success: () => {},
      error: () => {},
      info: () => {},
    };
  }
  return ctx;
}
