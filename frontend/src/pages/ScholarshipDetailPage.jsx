import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Banknote,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  MapPin,
  Minus,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ErrorState, LoadingState, Panel, PanelTitle } from '../components/ui/Primitives';
import { Button, Countdown, EASE, Magnetic, SuccessCheck } from '../components/meridian';
import Ring from '../components/meridian/Ring';
import { ContextPanel } from '../components/shell/ShellContext';
import { parseReason, matchTone } from '../components/ScholarshipCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { rememberVisit } from '../utils/engagement';
import api from '../services/api';

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

export default function ScholarshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isStudent, refreshUser } = useAuth();
  const toast = useToast();
  const preview = location.state?.preview && String(location.state.preview.id) === String(id) ? location.state.preview : null;

  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState({});

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/scholarships/${id}`);
      setScholarship(res.data);
      setIsSaved(res.data.is_saved);
      const savedMap = {};
      (res.data.checked_indices || []).forEach((idx) => {
        savedMap[idx] = true;
      });
      setCheckedDocs(savedMap);
      rememberVisit({ kind: 'Scholarship', title: res.data.title, href: `/scholarships/${id}` });
    } catch (e) {
      console.error('Failed to load scholarship detail:', e);
      setError(e.response?.data?.error || 'Scholarship not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleToggleSave = async () => {
    if (!isStudent) return;
    setSaving(true);
    try {
      if (isSaved) {
        await api.delete(`/scholarships/${id}/save`);
        setIsSaved(false);
        toast.info('Removed from your tracker.');
      } else {
        await api.post(`/scholarships/${id}/save`);
        setIsSaved(true);
        toast.success('Saved to your application tracker.');
      }
      await refreshUser();
    } catch (e) {
      console.error('Failed to toggle save:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDocCheck = async (index) => {
    const nextMap = { ...checkedDocs, [index]: !checkedDocs[index] };
    setCheckedDocs(nextMap);
    if (isStudent) {
      const checkedIndices = Object.keys(nextMap)
        .filter((k) => nextMap[k])
        .map((k) => parseInt(k, 10));
      try {
        await api.put(`/scholarships/${id}/checklist`, { checked_indices: checkedIndices });
      } catch (e) {
        toast.error('Failed to persist checklist update.');
      }
    }
  };

  const s = scholarship || preview;

  // Hero renders immediately from the card's data (shared element), body waits for the dossier.
  const hero = s && (
    <div className="relative overflow-hidden rounded-xl border border-m-line">
      <motion.div layoutId={`sch-media-${s.id}`} className="relative h-56 bg-m-raised sm:h-72">
        {s.image_url && <img src={s.image_url} alt={`${s.title} campus`} className="h-full w-full object-cover" />}
      </motion.div>
      <span aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(13 17 20 / 0.1) 0%, rgb(13 17 20 / 0.9) 100%)' }} />
      <div data-theme="dark" className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} className="bg-[#0D1114]/80" />
          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${s.funding_type === 'full' ? 'border-m-teal/60 text-m-teal' : 'border-white/40 text-white/85'} bg-[#0D1114]/70`}>
            {s.funding_type === 'full' ? 'Full funding' : 'Partial grant'}
          </span>
        </div>
        <h1 className="mt-3 max-w-3xl font-display text-2xl font-medium leading-tight tracking-tight text-white sm:text-4xl">{s.title}</h1>
        <p className="mt-1 text-sm text-white/80">{s.provider}</p>
      </div>
      {s.banner_credit && <span className="absolute right-3 top-3 rounded bg-[#0D1114]/70 px-2 py-0.5 text-[10px] text-white/75">{s.banner_credit}</span>}
    </div>
  );

  if (!s && loading) return <LoadingState message="Loading scholarship…" />;
  if (error || !s) {
    return <ErrorState message={error || 'The requested scholarship could not be found.'} onRetry={loadDetail} />;
  }

  const studentGpa = user?.student_profile?.gpa;
  const minGpa = s.min_gpa_required;
  const meetsGpa = studentGpa ? studentGpa >= minGpa : true;
  const docs = scholarship?.required_documents || [];
  const docsDone = docs.filter((_, i) => checkedDocs[i]).length;
  const scoring = scholarship?.scoring;

  const actionPanel = (
    <Panel glow>
      <p className="m-label">Application window</p>
      <div className="mt-2 flex items-end gap-2">
        {s.days_remaining >= 0 && s.deadline_status !== 'upcoming' ? (
          <>
            <span className={`font-data text-4xl font-medium leading-none ${s.days_remaining <= 30 ? 'text-m-coral' : 'text-m-gold'}`}>{s.days_remaining}</span>
            <span className="pb-0.5 text-sm text-m-body">days left</span>
          </>
        ) : (
          <span className="font-display text-xl text-m-ink">{s.deadline_status === 'upcoming' ? 'Opens soon' : 'Closed'}</span>
        )}
      </div>
      <p className="mt-1 text-xs text-m-muted">
        Deadline <span className="font-data text-m-gold">{fmt(s.deadline)}</span>
        {s.opens_at && s.deadline_status === 'upcoming' && (
          <> · opens <span className="font-data">{fmt(s.opens_at)}</span></>
        )}
      </p>
      <div className="mt-4 grid gap-2">
        {s.official_url && (
          <Magnetic className="w-full">
            <a
              href={s.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="m-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-m-teal px-4 text-sm font-semibold text-m-on-accent shadow-glow-teal transition-[filter] hover:brightness-110"
            >
              Apply on official site <ExternalLink className="h-4 w-4" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Magnetic>
        )}
        {isStudent && (
          <Button variant={isSaved ? 'outline' : 'secondary'} onClick={handleToggleSave} disabled={saving} aria-pressed={isSaved} className="w-full">
            {isSaved ? <SuccessCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" aria-hidden />}
            {isSaved ? 'Saved to tracker' : 'Save to tracker'}
          </Button>
        )}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-m-muted">ScholarSphere is independent and not affiliated with any university. Always confirm details on the official page.</p>
    </Panel>
  );

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => navigate(-1)} className="m-focus inline-flex items-center gap-1.5 rounded text-xs font-semibold text-m-body hover:text-m-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back
      </button>

      {hero}

      <div className="xl:hidden">{actionPanel}</div>

      {/* Key facts */}
      <Panel>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {[
            { icon: MapPin, label: 'Country', value: s.country },
            { icon: GraduationCap, label: 'Degree', value: <span className="capitalize">{s.degree_level}</span> },
            { icon: Sparkles, label: 'Field', value: s.field_of_study },
            { icon: CheckCircle2, label: 'Minimum GPA', value: <span className="font-data">{Number(minGpa || 0).toFixed(2)} / 4.0</span> },
            { icon: CalendarDays, label: 'Intake', value: s.intake || 'Unknown' },
            { icon: FileCheck2, label: 'Last verified', value: s.last_checked ? <span className="font-data">{new Date(s.last_checked).toLocaleDateString()}</span> : '–' },
          ].map((f) => (
            <div key={f.label}>
              <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">
                <f.icon className="h-3.5 w-3.5" aria-hidden /> {f.label}
              </dt>
              <dd className="mt-1 text-m-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      {loading && !scholarship ? (
        <LoadingState message="Loading the full dossier…" rows={2} />
      ) : (
        <>
          {scoring && (
            <Panel>
              <PanelTitle icon={Sparkles}>Why it matches you</PanelTitle>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Ring value={scoring.match_score} suffix="%" size={96} stroke={7} tone={matchTone(scoring.match_score)} label={scoring.badge_text} sublabel="Out of 100 points" />
                <ul className="grid flex-1 gap-1.5 sm:grid-cols-2">
                  {(scoring.reasons_breakdown || []).map((reason, idx) => {
                    const { text, points } = parseReason(reason);
                    const earned = points == null || points > 0;
                    return (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.04, ease: EASE }}
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${earned ? 'border-m-teal/35 bg-m-teal/[0.07] text-m-ink' : 'border-m-line text-m-muted'}`}
                      >
                        {earned ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-m-teal" aria-hidden /> : <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />}
                        <span className="flex-1">{text}</span>
                        {points != null && <span className={`font-data ${earned ? 'text-m-teal' : ''}`}>+{points}</span>}
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </Panel>
          )}

          {isStudent && user?.student_profile && (
            <div className={`flex items-start gap-3 rounded-xl border p-4 ${meetsGpa ? 'border-m-teal/40 bg-m-teal/[0.07]' : 'border-m-gold/45 bg-m-gold/[0.08]'}`}>
              {meetsGpa ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-m-teal" aria-hidden /> : <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-m-gold" aria-hidden />}
              <div className="flex-1 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-m-ink">{meetsGpa ? 'GPA requirement met' : 'Below the typical minimum GPA'}</p>
                  <span className="rounded border border-m-line bg-m-panel px-2 py-0.5 font-data text-xs text-m-body">
                    yours {Number(studentGpa).toFixed(2)} · min {Number(minGpa).toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-m-body">
                  {meetsGpa
                    ? `Your GPA (${Number(studentGpa).toFixed(2)}) meets the ${Number(minGpa).toFixed(2)} minimum set by ${s.provider}.`
                    : `Your GPA (${Number(studentGpa).toFixed(2)}) is below ${Number(minGpa).toFixed(2)}. Strong research or work experience can still offset GPA cut-offs. Ask a mentor how they approached it.`}
                </p>
              </div>
            </div>
          )}

          <Panel>
            <PanelTitle icon={Banknote}>Funding and coverage</PanelTitle>
            <p className="max-w-[68ch] text-base leading-7 text-m-ink">{s.amount_description}</p>
            <p className="mt-2 text-xs text-m-muted">
              Funding type <span className="capitalize text-m-body">{s.funding_type}</span> · Field scope <span className="text-m-body">{s.field_of_study}</span>
            </p>
          </Panel>

          {scholarship?.description && (
            <Panel>
              <PanelTitle>Program overview</PanelTitle>
              <p className="max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-m-body">{scholarship.description}</p>
            </Panel>
          )}

          {docs.length > 0 && (
            <Panel>
              <PanelTitle icon={FileCheck2} action={<span className="text-[11px] text-m-muted">Tick items as they become ready</span>}>
                Required documents
              </PanelTitle>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Ring value={docsDone} max={docs.length} display={`${docsDone}/${docs.length}`} size={72} tone={docsDone === docs.length ? 'teal' : 'gold'} label="Ready" sublabel={docsDone === docs.length ? 'Everything is ready' : `${docs.length - docsDone} to go`} />
                <ul className="flex-1 divide-y divide-m-line rounded-lg border border-m-line">
                  {docs.map((doc, idx) => (
                    <li key={doc}>
                      <label className="flex cursor-pointer select-none items-center gap-3 px-3 py-2.5 hover:bg-m-raised/50">
                        <input type="checkbox" checked={!!checkedDocs[idx]} onChange={() => handleToggleDocCheck(idx)} className="peer sr-only" />
                        <span
                          aria-hidden
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-m-teal ${
                            checkedDocs[idx] ? 'border-m-teal bg-m-teal/15 text-m-teal' : 'border-m-line-strong'
                          }`}
                        >
                          {checkedDocs[idx] && <SuccessCheck className="h-4 w-4" />}
                        </span>
                        <span className={`text-sm ${checkedDocs[idx] ? 'text-m-muted line-through' : 'text-m-ink'}`}>{doc}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>
          )}

          <Panel className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-5 w-5 text-m-teal" aria-hidden />
              <div>
                <h2 className="font-display text-lg text-m-ink">Preparing for {s.country}?</h2>
                <p className="text-sm text-m-body">Alumni mentors studying in {s.country} offer a free first strategy call.</p>
              </div>
            </div>
            <Button to={`/mentors?country=${encodeURIComponent(s.country)}`} variant="outline" size="sm">
              Find mentors in {s.country}
            </Button>
          </Panel>
        </>
      )}

      <ContextPanel>
        {actionPanel}
        <Panel>
          <PanelTitle>Before you apply</PanelTitle>
          <ul className="space-y-2 text-xs text-m-body">
            <li className="flex gap-2"><span className="font-data text-m-teal">1</span> Confirm eligibility on the official page.</li>
            <li className="flex gap-2"><span className="font-data text-m-teal">2</span> Tick off required documents as they are ready.</li>
            <li className="flex gap-2"><span className="font-data text-m-teal">3</span> Ask a mentor to review your statement. Your first call is free.</li>
          </ul>
          <Link to={`/mentors?country=${encodeURIComponent(s.country)}`} className="m-focus mt-3 inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
            Mentors in {s.country}
          </Link>
        </Panel>
      </ContextPanel>
    </div>
  );
}
