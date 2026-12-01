import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Bookmark,
  Sparkles,
  MapPin,
  GraduationCap,
  DollarSign,
  Clock,
  ArrowRight,
  ExternalLink,
  Scale
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ScholarshipCard({
  scholarship,
  onSaveToggle,
  isCompared = false,
  onCompareToggle = null,
}) {
  const { isStudent } = useAuth();
  const [isSaved, setIsSaved] = useState(scholarship.is_saved || false);
  const [saving, setSaving] = useState(false);

  const handleToggleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isStudent) return;

    setSaving(true);
    try {
      if (isSaved) {
        await api.delete(`/scholarships/${scholarship.id}/save`);
        setIsSaved(false);
      } else {
        await api.post(`/scholarships/${scholarship.id}/save`);
        setIsSaved(true);
      }
      if (onSaveToggle) onSaveToggle(scholarship.id, !isSaved);
    } catch (err) {
      console.error('Save toggle failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const score = scholarship.match_score;
  let scoreBadgeClass = 'bg-campus-subtle text-slate-700 border-campus-border';
  if (score >= 80) {
    scoreBadgeClass = 'bg-forest-50 text-forest-900 border-forest-200';
  } else if (score >= 60) {
    scoreBadgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
  }

  const isFullFunding = scholarship.funding_type?.toLowerCase() === 'full';
  const deadlineStatus = scholarship.deadline_status; // 'closing_soon' | 'open' | 'upcoming' | 'closed'

  return (
    <article className="bg-white rounded-xl border border-campus-border shadow-xs hover:border-slate-300 transition-colors overflow-hidden group">
      {scholarship.image_url && (
        <div className="h-36 bg-campus-subtle overflow-hidden border-b border-campus-border relative">
          <img
            src={scholarship.image_url}
            alt={`${scholarship.title} campus`}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none"
          />
          {scholarship.banner_credit && (
            <span className="absolute bottom-1.5 right-2 text-[10px] bg-white/95 text-slate-700 border border-campus-border px-2 py-0.5 rounded">
              {scholarship.banner_credit}
            </span>
          )}
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-3">
        {/* Status & Match Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {score !== undefined && (
              <div
                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold flex items-center gap-1 tabular-nums ${scoreBadgeClass}`}
              >
                <Sparkles className="w-3 h-3" />
                <span>{score}% Match</span>
                <span className="font-medium opacity-80 hidden sm:inline">
                  · {scholarship.badge_text || 'Scored'}
                </span>
              </div>
            )}

            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                isFullFunding
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-campus-subtle text-slate-700 border-campus-border'
              }`}
            >
              {isFullFunding ? 'Full Funding' : 'Partial Grant'}
            </span>

            {deadlineStatus === 'upcoming' ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 tabular-nums">
                <Calendar className="w-3 h-3" />
                Upcoming Cycle
              </span>
            ) : (scholarship.is_closing_soon || deadlineStatus === 'closing_soon') ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3" />
                {scholarship.days_remaining}d left
              </span>
            ) : deadlineStatus === 'open' ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Open Now
              </span>
            ) : null}

            {scholarship.intake && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-campus-subtle text-slate-700 border border-campus-border">
                {scholarship.intake} Intake
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {onCompareToggle && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onCompareToggle(scholarship);
                }}
                title={isCompared ? 'Remove from comparison' : 'Compare side-by-side'}
                className={`px-2 py-1 rounded-lg border text-[10px] font-semibold inline-flex items-center gap-1 transition-colors ${
                  isCompared
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-white text-slate-600 border-campus-border hover:bg-campus-subtle'
                }`}
              >
                <Scale className="w-3 h-3" />
                <span>{isCompared ? 'Compared' : 'Compare'}</span>
              </button>
            )}

            {isStudent && (
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={saving}
                aria-label={isSaved ? 'Remove from saved' : 'Save scholarship'}
                title={isSaved ? 'Remove from saved' : 'Save scholarship'}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isSaved
                    ? 'bg-forest-50 text-forest-900 border-forest-200'
                    : 'text-slate-400 border-campus-border hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-forest-800 text-forest-800' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Title & Provider */}
        <div>
          <Link
            to={`/scholarships/${scholarship.id}`}
            className="font-serif font-semibold text-slate-900 text-base sm:text-lg hover:text-forest-900 hover:underline leading-snug transition-colors block"
          >
            {scholarship.title}
          </Link>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">{scholarship.provider}</p>
        </div>

        {/* Transparent Match Breakdown Pills */}
        {scholarship.match_reason && (
          <div className="bg-campus-subtle border border-campus-border rounded-lg p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[11px] text-forest-900 uppercase tracking-wider">
                Match Breakdown
              </span>
              <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                {score} / 100 pts
              </span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">{scholarship.match_reason}</p>
          </div>
        )}

        {/* Metadata Strip */}
        <div className="text-xs text-slate-600 bg-campus-canvas rounded-lg border border-campus-border p-3 space-y-2">
          <div className="flex items-start gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-forest-800 flex-shrink-0 mt-0.5" />
            <span className="font-semibold text-slate-900">{scholarship.amount_description}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 pt-1 border-t border-campus-border tabular-nums">
            <div className="flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate">{scholarship.country}</span>
            </div>
            <div className="flex items-center gap-1 truncate">
              <GraduationCap className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span>GPA {Number(scholarship.min_gpa_required || 0).toFixed(2)}+</span>
            </div>
            <div className="flex items-center gap-1 truncate justify-end">
              <Calendar className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span>
                {new Date(scholarship.deadline).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
          {scholarship.last_checked && (
            <div className="text-[10px] text-slate-400 pt-1 flex items-center justify-between">
              <span>Verified: {new Date(scholarship.last_checked).toLocaleDateString()}</span>
              {scholarship.tracker_status && (
                <span className="font-semibold text-forest-900">Stage: {scholarship.tracker_status}</span>
              )}
            </div>
          )}
        </div>

        {/* Footer Tags & Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(scholarship.tags || []).slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="text-[10px] font-medium bg-campus-subtle text-slate-600 border border-campus-border px-2 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {scholarship.official_url && (
              <a
                href={scholarship.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-forest-900 transition-colors"
              >
                <span>Official Site</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <Link
              to={`/scholarships/${scholarship.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-900 hover:text-forest-950 transition-colors"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
