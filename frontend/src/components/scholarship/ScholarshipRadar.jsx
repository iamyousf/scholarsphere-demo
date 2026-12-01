import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const SIZE = 320;
const C = SIZE / 2;
const R = 142;
const INNER = 16;
const HORIZON = 365;

const toneFor = (s) =>
  s.deadline_status === 'upcoming' ? 'muted' : s.deadline_status === 'closing_soon' || s.days_remaining <= 30 ? 'coral' : 'gold';

/**
 * Scholarship radar (dashboard signature). Distance from centre = match
 * (centre = 100%), angle = days until the real deadline (clockwise from
 * 12 o'clock over the next 12 months). Blips are keyboard-focusable.
 */
export default function ScholarshipRadar({ items, savedIds, activeId, onActive, onOpen }) {
  const reduce = useReducedMotion();

  const blips = useMemo(
    () =>
      items
        .filter((s) => s.days_remaining >= 0 && s.match_score != null)
        .map((s) => {
          const days = Math.min(HORIZON, s.days_remaining);
          const angle = (days / HORIZON) * Math.PI * 2 - Math.PI / 2;
          const r = INNER + ((100 - s.match_score) / 100) * (R - INNER);
          return { s, x: C + Math.cos(angle) * r, y: C + Math.sin(angle) * r, tone: toneFor(s) };
        }),
    [items]
  );

  const monthTicks = [0, 3, 6, 9].map((m) => {
    const a = (m / 12) * Math.PI * 2 - Math.PI / 2;
    const d = new Date();
    d.setMonth(d.getMonth() + m);
    return {
      x: C + Math.cos(a) * (R + 10),
      y: C + Math.sin(a) * (R + 10),
      lx: C + Math.cos(a) * R,
      ly: C + Math.sin(a) * R,
      label: m === 0 ? 'Now' : `+${m} mo`,
    };
  });

  return (
    <svg viewBox={`-14 -14 ${SIZE + 28} ${SIZE + 28}`} className="h-auto w-full max-w-[360px]" role="group" aria-label="Scholarship radar: closer to the centre is a better match; clockwise from the top is time until the deadline">
      <defs>
        <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgb(var(--m-teal))" stopOpacity="0" />
          <stop offset="100%" stopColor="rgb(var(--m-teal))" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Match rings: 100 (centre) → 0 (edge) */}
      {[100, 80, 60, 40, 20, 0].map((m) => {
        const r = INNER + ((100 - m) / 100) * (R - INNER);
        return (
          <g key={m}>
            <circle cx={C} cy={C} r={r} fill="none" stroke="rgb(var(--m-line))" strokeWidth={m === 80 || m === 60 ? 1 : 0.6} strokeDasharray={m === 0 ? undefined : '2 4'} />
            {m >= 20 && m < 100 && (
              <text x={C + 4} y={C - r - 3} className="fill-m-muted font-data" fontSize="8.5">
                {m}%
              </text>
            )}
          </g>
        );
      })}
      {monthTicks.map((t) => (
        <g key={t.label}>
          <line x1={C} y1={C} x2={t.lx} y2={t.ly} stroke="rgb(var(--m-line))" strokeWidth="0.6" />
          <text x={t.x} y={t.y} textAnchor="middle" dominantBaseline="middle" className="fill-m-muted font-data" fontSize="9">
            {t.label}
          </text>
        </g>
      ))}

      {/* Slow sweep (static under reduced motion) */}
      {!reduce && (
        <motion.g
          style={{ originX: `${C}px`, originY: `${C}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 14, ease: 'linear', repeat: Infinity }}
        >
          <path d={`M ${C} ${C} L ${C + R} ${C} A ${R} ${R} 0 0 0 ${C + R * Math.cos(-0.5)} ${C + R * Math.sin(-0.5)} Z`} fill="url(#radar-sweep)" />
          <line x1={C} y1={C} x2={C + R} y2={C} stroke="rgb(var(--m-teal))" strokeOpacity="0.45" strokeWidth="1" />
        </motion.g>
      )}

      <circle cx={C} cy={C} r={3} fill="rgb(var(--m-ink))" />

      {blips.map(({ s, x, y, tone }) => {
        const active = activeId === s.id;
        const saved = savedIds?.has(s.id);
        const label = `${s.title}: ${s.match_score}% match, ${s.days_remaining} days to deadline${saved ? ', saved' : ''}`;
        return (
          <g
            key={s.id}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={active}
            onMouseEnter={() => onActive(s.id)}
            onFocus={() => onActive(s.id)}
            onClick={() => onOpen(s)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(s))}
            className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-m-teal"
          >
            <circle cx={x} cy={y} r={11} fill="transparent" stroke="transparent" strokeWidth="1.5" />
            {saved && <circle cx={x} cy={y} r={7} fill="none" stroke="rgb(var(--m-teal))" strokeWidth="1.2" />}
            <circle cx={x} cy={y} r={active ? 5 : 3.6} fill={`rgb(var(--m-${tone}))`} />
            {active && <circle cx={x} cy={y} r={10} fill="none" stroke="rgb(var(--m-ink))" strokeOpacity="0.7" />}
          </g>
        );
      })}
    </svg>
  );
}
