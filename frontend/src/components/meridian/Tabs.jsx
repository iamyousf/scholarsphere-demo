import React, { useId, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Accessible tabs with an animated underline (layoutId).
 * tabs: [{ id, label, count? }]. Arrow keys move focus, Home/End jump.
 */
export default function Tabs({ tabs, value, onChange, className = '', size = 'md' }) {
  const group = useId();
  const refs = useRef([]);

  const onKeyDown = (e, i) => {
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next != null) {
      e.preventDefault();
      refs.current[next]?.focus();
      onChange(tabs[next].id);
    }
  };

  return (
    <div
      role="tablist"
      className={`flex items-center gap-1 overflow-x-auto border-b border-m-line [scrollbar-width:none] ${className}`}
    >
      {tabs.map((t, i) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            type="button"
            id={`${group}-tab-${t.id}`}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`m-focus relative shrink-0 rounded-t-md font-semibold transition-colors duration-150 ${
              size === 'sm' ? 'px-2.5 py-2 text-xs' : 'px-3 py-2.5 text-sm'
            } ${active ? 'text-m-ink' : 'text-m-muted hover:text-m-ink'}`}
          >
            <span className="inline-flex items-center gap-1.5">
              {t.label}
              {t.count != null && (
                <span className={`font-data text-[11px] ${active ? 'text-m-teal' : 'text-m-muted'}`}>{t.count}</span>
              )}
            </span>
            {active && (
              <motion.span
                layoutId={`tab-underline-${group}`}
                className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-m-teal"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
