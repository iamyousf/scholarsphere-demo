import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedNumber, DemoTag, Sparkline, EASE } from '../meridian';

/**
 * Bottom stats strip (DESIGN.md §5.3). Every number is read from the API:
 * counts from /api/stats/overview, window counts and the deadline curve
 * from /api/scholarships. Padded or constant fields are deliberately not shown.
 */
export default function StatsStrip({ data, loading, className = '' }) {
  const s = data?.stats;
  const t = data?.totals;

  const tiles = [
    {
      key: 'sch',
      label: 'Scholarships',
      value: s?.scholarships_count,
      tone: 'text-m-ink',
      extra: (
        <Sparkline
          values={data?.deadlineSeries || []}
          tone="gold"
          label="Scholarship deadlines per month over the next 12 months"
        />
      ),
      hint: 'Deadlines, next 12 mo',
    },
    { key: 'open', label: 'Open now', value: t?.open, tone: 'text-m-gold', dot: 'bg-m-gold' },
    { key: 'soon', label: 'Closing ≤ 30 days', value: t?.closingSoon, tone: 'text-m-coral', dot: 'bg-m-coral' },
    { key: 'ctry', label: 'Countries', value: s?.countries_count, tone: 'text-m-ink' },
    { key: 'men', label: 'Alumni mentors', value: s?.mentors_count, tone: 'text-m-teal', dot: 'bg-m-teal', demo: true },
    { key: 'host', label: 'Mentor host countries', value: t?.mentorCountries, tone: 'text-m-teal' },
    { key: 'stu', label: 'Students', value: s?.students_count, tone: 'text-m-ink', demo: true },
  ];

  return (
    <div className={`border-t border-m-line bg-m-bg/90 ${className}`}>
      <div className="mx-auto flex max-w-7xl items-stretch gap-2 overflow-x-auto px-4 py-3 sm:px-6 [scrollbar-width:none] snap-x">
        {tiles.map((tile, i) => (
          <motion.div
            key={tile.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.25 + i * 0.04, ease: EASE }}
            className="snap-start min-w-[148px] flex-1 rounded-md border border-m-line bg-m-panel px-3 py-2.5"
          >
            <div className="flex items-center gap-1.5">
              {tile.dot && <span className={`h-1.5 w-1.5 rounded-full ${tile.dot}`} aria-hidden />}
              <span className="truncate text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">
                {tile.label}
              </span>
            </div>
            <div className="mt-1 flex items-end justify-between gap-2">
              {loading ? (
                <span className="m-skeleton block h-6 w-12" />
              ) : (
                <AnimatedNumber value={tile.value} className={`text-2xl font-medium leading-none ${tile.tone}`} />
              )}
              {tile.extra}
            </div>
            <div className="mt-1 flex h-4 items-center gap-1.5 text-[10px] text-m-muted">
              {tile.demo && <DemoTag className="py-0" />}
              {tile.hint && <span className="truncate">{tile.hint}</span>}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
