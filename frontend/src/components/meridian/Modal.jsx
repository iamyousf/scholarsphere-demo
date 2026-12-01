import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EASE } from './index';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Focus-trapped dialog. variant 'center' (modal) or 'right' / 'left' (slide-over sheet). */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  variant = 'center',
  hideClose = false,
  labelledBy,
}) {
  const panelRef = useRef(null);
  const lastFocus = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    lastFocus.current = document.activeElement;
    const t = setTimeout(() => {
      const el = panelRef.current?.querySelector('[data-autofocus]') || panelRef.current?.querySelector(FOCUSABLE);
      (el || panelRef.current)?.focus();
    }, 20);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocus.current?.focus?.();
    };
  }, [open, onClose]);

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' };
  const isSheet = variant !== 'center';

  const panelMotion = isSheet
    ? {
        initial: { x: variant === 'right' ? 24 : -24, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: variant === 'right' ? 24 : -24, opacity: 0 },
      }
    : { initial: { y: 10, opacity: 0, scale: 0.98 }, animate: { y: 0, opacity: 1, scale: 1 }, exit: { y: 6, opacity: 0, scale: 0.99 } };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" data-theme-inherit>
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            aria-hidden
          />
          <div
            className={
              isSheet
                ? `absolute inset-y-0 ${variant === 'right' ? 'right-0' : 'left-0'} flex w-full max-w-sm`
                : 'absolute inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4'
            }
            onClick={(e) => e.target === e.currentTarget && onClose?.()}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={labelledBy || (title ? titleId : undefined)}
              tabIndex={-1}
              {...panelMotion}
              transition={{ duration: 0.2, ease: EASE }}
              className={
                isSheet
                  ? 'meridian flex h-full w-full flex-col border-m-line bg-m-panel shadow-modal outline-none ' +
                    (variant === 'right' ? 'border-l' : 'border-r')
                  : `meridian flex max-h-[92vh] w-full ${widths[size]} flex-col rounded-t-2xl border border-m-line bg-m-panel shadow-modal outline-none sm:rounded-xl`
              }
            >
              {(title || !hideClose) && (
                <div className="flex items-start justify-between gap-3 border-b border-m-line px-5 py-4">
                  <div className="min-w-0">
                    {title && (
                      <h2 id={titleId} className="font-display text-xl font-medium text-m-ink">
                        {title}
                      </h2>
                    )}
                    {description && <p className="mt-0.5 text-xs text-m-muted">{description}</p>}
                  </div>
                  {!hideClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close"
                      className="m-focus -mr-1.5 rounded-md p-1.5 text-m-muted hover:bg-m-raised hover:text-m-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
              {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-m-line px-5 py-3.5">{footer}</div>}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
