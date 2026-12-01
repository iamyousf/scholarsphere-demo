import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  MapPin,
  Minus,
  Scale,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Countdown, EASE } from './meridian';
import Ring from './meridian/Ring';

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/** "Matches your field … (+30)" → { text, points } */
export function parseReason(reason) {
  const m = /\(([+-]?\d+)\)\s*$/.exec(reason || '');
  return { text: (reason || '').replace(/\s*\([+-]?\d+\)\s*$/, ''), points: m ? Number(m[1]) : null };
}

export function matchTone(score) {
  return score >= 80 ? 'teal' : score >= 60 ? 'gold' : 'muted';
}

/** Meridian scholarship card. Props unchanged from the previous design. */
export default function ScholarshipCard({ scholarship, onSaveToggle, isCompared = false, onCompareToggle = null }) {
  const { isStudent } = useAuth();
  const [isSaved, setIsSaved] = useState(scholarship.is_saved || false);
  const [saving, setSaving] = useState(false);
  const [why, setWhy] = useState(false);
  const whyId = useId();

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
  const hasScore = score !== undefined && score !== null;
  const isFull = scholarship.funding_type?.toLowerCase() === 'full';
  const reasons = scholarship.reasons_breakdown?.length
    ? scholarship.reasons_breakdown
    : scholarship.match_reason
    ? scholarship.match_reason.split(' • ')
    : [];
  const detailHref = `/scholarships/${scholarship.id}`;
  const linkState = { preview: scholarship };

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="group overflow-hidden rounded-xl border border-m-line bg-m-panel/[0.94] transition-colors duration-150 hover:border-m-line-strong"
    >
      <div className="grid sm:grid-cols-[208px_1fr]">
        {/* Campus media with real countdown */}
        <Link to={detailHref} state={linkState} tabIndex={-1} aria-hidden data-theme="dark" className="relative block h-36 overflow-hidden bg-m-raised sm:h-full sm:min-h-[200px]">
          <motion.div layoutId={`sch-media-${scholarship.id}`} className="absolute inset-0">
            {scholarship.image_url && (
              <img
                src={scholarship.image_url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
              />
            )}
          </motion.div>
          <span
            aria-hidden
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgb(13 17 20 / 0) 40%, rgb(13 17 20 / 0.75) 100%)' }}
          />
          <Countdown
            deadline={scholarship.deadline}
            days={scholarship.days_remaining}
            status={scholarship.deadline_status}
            className="absolute left-2.5 top-2.5 bg-[#0D1114]/80"
          />
          {scholarship.banner_credit && (
            <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-[9.5px] text-white/70" title={scholarship.banner_credit}>
              {scholarship.banner_credit}
            </span>
          )}
        </Link>

        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <span className={`rounded-full border px-2 py-0.5 ${isFull ? 'border-m-teal/50 text-m-teal' : 'border-m-line-strong text-m-body'}`}>
                  {isFull ? 'Full funding' : 'Partial grant'}
                </span>
                {scholarship.intake && (
                  <span className="rounded-full border border-m-line px-2 py-0.5 text-m-muted">{scholarship.intake} intake</span>
                )}
                {scholarship.tracker_status && (
                  <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-m-teal">Stage: {scholarship.tracker_status}</span>
                )}
              </div>
              <Link
                to={detailHref}
                state={linkState}
                className="m-focus mt-2 block rounded font-display text-lg font-medium leading-snug text-m-ink transition-colors hover:text-m-teal"
              >
                {scholarship.title}
              </Link>
              <p className="mt-0.5 text-xs text-m-muted">{scholarship.provider}</p>
            </div>
            {hasScore && (
              <Ring value={score} suffix="%" size={52} stroke={4} tone={matchTone(score)} label={undefined} className="shrink-0" />
            )}
          </div>

          {/* Facts */}
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-1.5 text-m-body">
              <MapPin className="h-3.5 w-3.5 text-m-muted" aria-hidden />
              <dt className="sr-only">Country</dt>
              <dd className="truncate">{scholarship.country}</dd>
            </div>
            <div className="flex items-center gap-1.5 text-m-body">
              <GraduationCap className="h-3.5 w-3.5 text-m-muted" aria-hidden />
              <dt className="sr-only">Minimum GPA</dt>
              <dd>
                GPA <span className="font-data">{Number(scholarship.min_gpa_required || 0).toFixed(2)}</span>+
                {scholarship.is_gpa_eligible === true && <span className="ml-1 text-m-teal">· eligible</span>}
                {scholarship.is_gpa_eligible === false && <span className="ml-1 text-m-coral">· below</span>}
              </dd>
            </div>
            <div className="col-span-2 flex items-center gap-1.5 text-m-body sm:col-span-1">
              <CalendarDays className="h-3.5 w-3.5 text-m-gold" aria-hidden />
              <dt className="sr-only">Deadline</dt>
              <dd className="font-data text-m-gold">{fmtDate(scholarship.deadline)}</dd>
            </div>
          </dl>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-m-body">{scholarship.amount_description}</p>

          {/* Why this score */}
          {hasScore && reasons.length > 0 && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setWhy((w) => !w)}
                aria-expanded={why}
                aria-controls={whyId}
                className="m-focus inline-flex items-center gap-1 rounded text-[11px] font-semibold text-m-teal hover:underline"
              >
                Why {score}%?
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${why ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {why && (
                  <motion.ul
                    id={whyId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="mt-2 space-y-1 overflow-hidden"
                  >
                    {reasons.map((r, i) => {
                      const { text, points } = parseReason(r);
                      const earned = points == null || points > 0;
                      return (
                        <li key={i} className="flex items-start gap-2 rounded-md bg-m-raised/60 px-2.5 py-1.5 text-[11.5px]">
                          {earned ? (
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-m-teal" aria-hidden />
                          ) : (
                            <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-m-muted" aria-hidden />
                          )}
                          <span className={`flex-1 ${earned ? 'text-m-ink' : 'text-m-muted'}`}>{text}</span>
                          {points != null && (
                            <span className={`font-data ${earned ? 'text-m-teal' : 'text-m-muted'}`}>+{points}</span>
                          )}
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-m-line pt-3">
            <div className="flex flex-wrap gap-1">
              {(scholarship.tags || []).slice(0, 3).map((tag) => (
                <span key={tag} className="rounded border border-m-line px-1.5 py-0.5 text-[10.5px] text-m-muted">
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {onCompareToggle && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onCompareToggle(scholarship);
                  }}
                  aria-pressed={isCompared}
                  className={`m-focus inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors duration-150 ${
                    isCompared ? 'border-m-teal/60 bg-m-teal/10 text-m-teal' : 'border-m-line text-m-body hover:border-m-line-strong hover:text-m-ink'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" aria-hidden />
                  {isCompared ? 'Comparing' : 'Compare'}
                </button>
              )}
              {isStudent && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={handleToggleSave}
                  disabled={saving}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? 'Remove from saved' : 'Save scholarship'}
                  title={isSaved ? 'Saved to your tracker' : 'Save to your tracker'}
                  className={`m-focus inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 ${
                    isSaved ? 'border-m-teal/60 bg-m-teal/10 text-m-teal' : 'border-m-line text-m-muted hover:border-m-line-strong hover:text-m-ink'
                  }`}
                >
                  <motion.span key={String(isSaved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden />
                  </motion.span>
                </motion.button>
              )}
              {scholarship.official_url && (
                <a
                  href={scholarship.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m-focus inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-m-body hover:text-m-ink"
                >
                  Official site <ExternalLink className="h-3 w-3" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              <Link
                to={detailHref}
                state={linkState}
                className="m-focus inline-flex h-8 items-center gap-1 rounded-lg bg-m-teal/10 px-2.5 text-[11px] font-semibold text-m-teal hover:bg-m-teal/15"
              >
                Details <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
