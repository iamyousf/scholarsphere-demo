import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../meridian';

const HORIZON = 365;

/** 12-month horizontal deadline timeline. Real deadlines, lanes avoid overlap. */
export default function DeadlineTimeline({ items, savedIds, activeId, onActive, onOpen }) {
  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i + 1, 1);
      const days = (d - now) / 86400000;
      return { label: d.toLocaleDateString(undefined, { month: 'short' }), pct: (days / HORIZON) * 100 };
    }).filter((m) => m.pct < 100);
  }, []);

  const placed = useMemo(() => {
    const lanes = [];
    return items
      .filter((s) => s.days_remaining >= 0 && s.days_remaining <= HORIZON)
      .sort((a, b) => a.days_remaining - b.days_remaining)
      .map((s) => {
        const pct = (s.days_remaining / HORIZON) * 100;
        let lane = lanes.findIndex((last) => pct - last > 3.2);
        if (lane === -1) lane = lanes.length < 4 ? lanes.length : lanes.indexOf(Math.min(...lanes));
        lanes[lane] = pct;
        return { s, pct, lane };
      });
  }, [items]);

  const active = placed.find((p) => p.s.id === activeId);

  return (
    <div>
      <div className="relative h-24" role="list" aria-label="Deadlines over the next 12 months">
        {/* axis */}
        <div className="absolute inset-x-0 bottom-5 h-px bg-m-line" aria-hidden />
        {/* 30-day closing window */}
        <div
          aria-hidden
          className="absolute bottom-5 left-0 h-1 rounded-full bg-m-coral/40"
          style={{ width: `${(30 / HORIZON) * 100}%` }}
          title="Closing within 30 days"
        />
        {months.map((m) => (
          <div key={m.label + m.pct} aria-hidden className="absolute bottom-0" style={{ left: `${m.pct}%` }}>
            <div className="absolute bottom-5 h-2 w-px bg-m-line-strong" />
            <span className="absolute bottom-0 -translate-x-1/2 font-data text-[10px] text-m-muted">{m.label}</span>
          </div>
        ))}
        <span aria-hidden className="absolute bottom-0 left-0 font-data text-[10px] text-m-ink">Today</span>

        {placed.map(({ s, pct, lane }, i) => {
          const tone = s.days_remaining <= 30 ? 'bg-m-coral' : s.deadline_status === 'upcoming' ? 'bg-m-muted' : 'bg-m-gold';
          const isActive = s.id === activeId;
          return (
            <motion.button
              key={s.id}
              role="listitem"
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(i, 12) * 0.025, ease: EASE }}
              onMouseEnter={() => onActive(s.id)}
              onFocus={() => onActive(s.id)}
              onClick={() => onOpen(s)}
              aria-label={`${s.title}, deadline in ${s.days_remaining} days, ${s.match_score ?? '–'}% match`}
              className="m-focus absolute -translate-x-1/2 rounded-full p-1"
              style={{ left: `${Math.max(0.8, Math.min(99.2, pct))}%`, bottom: `${26 + lane * 15}px` }}
            >
              <span
                className={`block rounded-full ${tone} ${isActive ? 'h-3.5 w-3.5 ring-2 ring-m-ink/70' : 'h-2.5 w-2.5'} ${
                  savedIds?.has(s.id) ? 'outline outline-1 outline-offset-2 outline-m-teal' : ''
                }`}
              />
            </motion.button>
          );
        })}
      </div>
      <p className="mt-2 h-4 truncate text-[11px] text-m-muted" aria-live="polite">
        {active ? (
          <>
            <span className="text-m-ink">{active.s.title}</span> · <span className="font-data text-m-gold">{active.s.days_remaining}</span> days ·{' '}
            <span className="font-data text-m-teal">{active.s.match_score}%</span> match
          </>
        ) : (
          'Hover or focus a marker to see the scholarship.'
        )}
      </p>
    </div>
  );
}
