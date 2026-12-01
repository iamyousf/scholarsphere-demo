import React from 'react';
import { RefreshCw, AlertCircle, ShieldCheck, FlaskConical } from 'lucide-react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-campus-border shadow-xs ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3">
        {Icon && (
          <div className="w-9 h-9 rounded-lg bg-campus-subtle border border-campus-border flex items-center justify-center text-forest-900 flex-shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <div>
          <h1 className="font-serif text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex items-center gap-2 flex-shrink-0">{action}</div>}
    </div>
  );
}

export function DemoBadge({ label = 'Demo', className = '' }) {
  return (
    <span
      title="Sample demonstration record"
      className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border bg-amber-50 text-amber-800 border-amber-200 ${className}`}
    >
      <FlaskConical className="w-2.5 h-2.5" />
      <span>{label}</span>
    </span>
  );
}

export function VerifiedFeedbackBadge({ verified, count = 0, rating = 0, compact = false }) {
  if (!verified) {
    if (compact) return null;
    return (
      <span
        title="Verified based on completed session reviews; does not prove university enrollment."
        className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border border-campus-border bg-campus-subtle text-slate-600"
      >
        <ShieldCheck className="w-3 h-3 text-slate-400" />
        <span>Feedback Pending ({count}/5 real reviews)</span>
      </span>
    );
  }

  return (
    <span
      title={`Verified based on completed session reviews; does not prove university enrollment. (${count} non-demo reviews · ${Number(rating).toFixed(1)}/5.0 avg)`}
      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-forest-200 bg-forest-50 text-forest-900"
    >
      <ShieldCheck className="w-3 h-3 text-forest-700" />
      <span>{compact ? 'Feedback Verified' : `Feedback Verified (${count} reviews · ${Number(rating).toFixed(1)})`}</span>
    </span>
  );
}

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="bg-white rounded-xl border border-campus-border shadow-xs p-12 text-center">
      <RefreshCw className="w-5 h-5 text-forest-800 animate-spin motion-reduce:animate-none mx-auto mb-2.5" />
      <p className="text-xs font-medium text-slate-500">{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="bg-white rounded-xl border border-red-200 shadow-xs p-8 text-center space-y-3">
      <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-700">
        <AlertCircle className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h3 className="font-serif text-base font-semibold text-slate-900">Unable to load</h3>
        <p className="text-xs text-slate-600 max-w-md mx-auto">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-xl border border-campus-border shadow-xs py-12 px-6 text-center space-y-3">
      {Icon && (
        <div className="w-11 h-11 rounded-full bg-campus-subtle border border-campus-border flex items-center justify-center mx-auto text-slate-500">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="space-y-1">
        <h3 className="font-serif text-base font-semibold text-slate-900">{title}</h3>
        {description && (
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
