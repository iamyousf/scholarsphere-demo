import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, ShieldCheck, ShieldAlert } from 'lucide-react';
import { DemoTag, EASE } from '../meridian';

/* Meridian primitives. Export names are unchanged from the old design so
   every page that imports them inherits the new system. */

export function Panel({ as: Comp = 'section', children, className = '', glow = false, padded = true, ...rest }) {
  return (
    <Comp
      className={`rounded-xl border border-m-line bg-m-panel/[0.94] ${glow ? 'shadow-glow-teal' : ''} ${
        padded ? 'p-4 sm:p-5' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`rounded-xl border border-m-line bg-m-panel/[0.94] ${className}`}>{children}</div>;
}

export function PanelTitle({ icon: Icon, children, action, className = '' }) {
  return (
    <div className={`mb-3 flex items-center justify-between gap-2 ${className}`}>
      <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-m-muted">
        {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />}
        {children}
      </h2>
      {action}
    </div>
  );
}

export function PageHeader({ icon: Icon, title, subtitle, action, eyebrow }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE }}
      className="flex flex-col gap-3 pb-1 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-m-line bg-m-panel text-m-teal">
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && <p className="m-label mb-1">{eyebrow}</p>}
          <h1 className="font-display text-2xl font-medium leading-tight tracking-tight text-m-ink sm:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm text-m-body">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </motion.header>
  );
}

export function DemoBadge({ label = 'Demo', className = '' }) {
  return <DemoTag label={label} className={className} />;
}

export function VerifiedFeedbackBadge({ verified, count = 0, rating = 0, compact = false }) {
  const note = 'Verified from completed-session reviews. Does not prove university enrollment.';
  if (!verified) {
    if (compact) return null;
    return (
      <span
        title={note}
        className="inline-flex items-center gap-1 rounded-full border border-m-line px-2 py-0.5 text-[11px] font-medium text-m-muted"
      >
        <ShieldAlert className="h-3 w-3" aria-hidden />
        Feedback pending <span className="font-data">({count}/5 real reviews)</span>
      </span>
    );
  }
  return (
    <span
      title={`${note} (${count} real reviews · ${Number(rating).toFixed(1)}/5 average)`}
      className="inline-flex items-center gap-1 rounded-full border border-m-teal/50 bg-m-teal/10 px-2 py-0.5 text-[11px] font-semibold text-m-teal"
    >
      <ShieldCheck className="h-3 w-3" aria-hidden />
      {compact ? 'Feedback Verified' : (
        <>
          Feedback Verified <span className="font-data font-normal">· {count} · {Number(rating).toFixed(1)}</span>
        </>
      )}
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <span aria-hidden className={`m-skeleton block ${className}`} />;
}

export function LoadingState({ message = 'Loading…', rows = 3 }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">{message}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-xl border border-m-line bg-m-panel/[0.94] p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-m-coral/40 bg-m-panel/[0.94] p-8 text-center">
      <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-m-coral/40 text-m-coral">
        <AlertCircle className="h-5 w-5" aria-hidden />
      </span>
      <h3 className="font-display text-lg text-m-ink">Couldn&apos;t load this</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-m-body">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="m-focus mt-4 inline-flex items-center gap-2 rounded-lg border border-m-line bg-m-raised px-4 py-2 text-xs font-semibold text-m-ink hover:border-m-line-strong"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE }}
      className="rounded-xl border border-dashed border-m-line-strong bg-m-panel/[0.8] px-6 py-12 text-center"
    >
      {Icon && (
        <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-m-line bg-m-raised text-m-teal">
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </span>
      )}
      <h3 className="font-display text-lg text-m-ink">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-m-body">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </motion.div>
  );
}

export function StatTile({ label, value, hint, tone = 'text-m-ink', children }) {
  return (
    <div className="rounded-lg border border-m-line bg-m-raised/50 px-3 py-2.5">
      <p className="truncate text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">{label}</p>
      <div className={`mt-1 font-data text-xl font-medium leading-none ${tone}`}>{value}</div>
      {hint && <p className="mt-1 truncate text-[11px] text-m-muted">{hint}</p>}
      {children}
    </div>
  );
}
