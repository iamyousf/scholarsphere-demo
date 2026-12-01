import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, Users, X, ArrowUpRight } from 'lucide-react';

const W = 272;

/** Country callout card anchored to a map marker (DESIGN.md §5.2). */
export default function AtlasCallout({ country: c, x, y, bounds, onClose }) {
  const right = x + 18 + W < bounds.w;
  const left = right ? x + 18 : Math.max(8, x - 18 - W);
  const top = Math.min(Math.max(8, y - 40), Math.max(8, bounds.h - 250));
  const top3 = c.scholarships.slice(0, 3);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      data-callout
      role="dialog"
      aria-label={`${c.name}: scholarships and mentors`}
      initial={{ opacity: 0, x: right ? -6 : 6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      style={{ left, top, width: W }}
      className="absolute z-20 m-panel m-ticks p-3.5 shadow-modal bg-m-panel/95"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-label">Country</p>
          <h3 className="font-display text-lg font-medium text-m-ink leading-tight">{c.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="m-focus -mr-1 -mt-1 rounded-md p-1.5 text-m-muted hover:text-m-ink hover:bg-m-raised"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
        {[
          ['Open', c.open, 'text-m-gold'],
          ['Closing', c.closingSoon, 'text-m-coral'],
          ['Upcoming', c.upcoming, 'text-m-body'],
        ].map(([label, n, tone]) => (
          <div key={label} className="rounded-md border border-m-line bg-m-raised/60 py-1.5">
            <div className={`font-data text-base font-medium ${tone}`}>{n}</div>
            <div className="text-[10px] uppercase tracking-wider text-m-muted">{label}</div>
          </div>
        ))}
      </div>

      <dl className="mt-3 space-y-1.5 text-xs">
        {c.nextDeadline && (
          <div className="flex items-center gap-2 text-m-body">
            <CalendarClock className="h-3.5 w-3.5 text-m-gold" aria-hidden />
            <dt className="sr-only">Nearest deadline</dt>
            <dd>
              Next deadline in{' '}
              <span className="font-data text-m-gold">{c.nextDeadline.days}</span> days
            </dd>
          </div>
        )}
        <div className="flex items-center gap-2 text-m-body">
          <Users className="h-3.5 w-3.5 text-m-teal" aria-hidden />
          <dt className="sr-only">Alumni mentors</dt>
          <dd>
            <span className="font-data text-m-teal">{c.mentors}</span> alumni mentor{c.mentors === 1 ? '' : 's'}
            {c.mentors > 0 && <span className="ml-1 text-[10px] uppercase tracking-wider text-m-demo">Demo</span>}
          </dd>
        </div>
      </dl>

      {top3.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-m-line pt-2.5">
          {top3.map((s) => (
            <li key={s.id}>
              <Link
                to={`/scholarships/${s.id}`}
                className="m-focus group flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-xs text-m-ink hover:bg-m-raised"
              >
                <span className="truncate">{s.title}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0 text-m-muted group-hover:text-m-teal" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
