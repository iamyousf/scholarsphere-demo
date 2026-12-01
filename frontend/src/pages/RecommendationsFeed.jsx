import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bookmark,
  CalendarClock,
  Compass,
  Footprints,
  RefreshCw,
  Scale,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import ScholarshipCompareModal from '../components/ScholarshipCompareModal';
import ScholarshipRadar from '../components/scholarship/ScholarshipRadar';
import DeadlineTimeline from '../components/scholarship/DeadlineTimeline';
import { ErrorState, EmptyState, LoadingState, Panel, PanelTitle, Skeleton } from '../components/ui/Primitives';
import { AnimatedNumber, Button, Chip, Countdown, EASE, Magnetic, staggerChild, staggerParent } from '../components/meridian';
import Ring from '../components/meridian/Ring';
import { ContextPanel } from '../components/shell/ShellContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getRecent, greeting, profileCompletion } from '../utils/engagement';
import api from '../services/api';

const STAGES = ['Saved', 'Preparing', 'Applied', 'Interview', 'Result'];

function nextStepFor(saved, pc) {
  const by = (st) => saved.filter((s) => (s.tracker_status || 'Saved') === st).length;
  if (pc.next && pc.percent < 70) return { text: pc.next.hint, to: '/profile', cta: 'Update profile' };
  if (saved.length === 0) return { text: 'Save 2–3 scholarships you would genuinely apply to. They become your shortlist.', to: '#ranked', cta: 'See your matches' };
  if (by('Preparing') === 0 && by('Applied') === 0) return { text: 'Move one saved scholarship to "Preparing" and start its document checklist.', to: '/saved', cta: 'Open tracker' };
  if (by('Applied') === 0) return { text: 'Book your free first call with an alumni mentor to review your SOP before applying.', to: '/mentors', cta: 'Find a mentor' };
  return { text: 'Keep your tracker current. Mark interviews and results as they come in.', to: '/saved', cta: 'Open tracker' };
}

export default function RecommendationsFeed() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [urgentReminders, setUrgentReminders] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [filterIntake, setFilterIntake] = useState('All');
  const [filterWindow, setFilterWindow] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setError('');
      setRefreshing(true);
      const [recRes, remRes, savedRes] = await Promise.all([
        api.post('/scholarships/recommendations'),
        api.get('/scholarships/reminders').catch(() => ({ data: { urgent_scholarships: [] } })),
        api.get('/scholarships/saved').catch(() => ({ data: [] })),
      ]);
      setRecommendations(recRes.data || []);
      setUrgentReminders(remRes.data?.urgent_scholarships || []);
      setSaved(savedRes.data || []);
      await refreshUser();
    } catch (e) {
      console.error('Failed to load recommendations:', e);
      setError(e.response?.data?.error || 'Failed to compute scholarship recommendations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCompareToggle = (scholarship) => {
    setCompareList((prev) => {
      if (prev.some((i) => i.id === scholarship.id)) return prev.filter((i) => i.id !== scholarship.id);
      if (prev.length >= 3) {
        toast.info('Select up to 3 scholarships to compare.');
        return prev;
      }
      return [...prev, scholarship];
    });
  };

  const handleSaveToggle = async () => {
    refreshUser();
    try {
      const res = await api.get('/scholarships/saved');
      setSaved(res.data || []);
    } catch {
      /* tracker summary refreshes on next load */
    }
  };

  const studentProfile = user?.student_profile;
  const preferredCountries = studentProfile?.preferred_countries || [];
  const pc = profileCompletion(user);
  const savedIds = useMemo(() => new Set(saved.map((s) => s.id)), [saved]);
  const recent = getRecent().slice(0, 3);

  const filteredList = recommendations.filter((item) => {
    if (filterTier === 'high' && item.match_score < 80) return false;
    if (filterTier === 'good' && item.match_score < 60) return false;
    if (filterIntake !== 'All' && (item.intake || 'Unknown') !== filterIntake) return false;
    if (filterWindow !== 'all' && item.deadline_status !== filterWindow) return false;
    return true;
  });

  const strong = recommendations.filter((r) => r.match_score >= 80);
  const good = recommendations.filter((r) => r.match_score >= 60);
  const eligible = recommendations.filter((r) => r.is_gpa_eligible);
  const closingMatches = good.filter((r) => r.deadline_status === 'closing_soon');
  const radarItems = recommendations.filter((r) => r.match_score >= 40);
  const activeItem = recommendations.find((r) => r.id === activeId) || strong[0] || null;
  const stageCounts = STAGES.map((st) => ({ st, n: saved.filter((s) => (s.tracker_status || 'Saved') === st).length }));
  const appliedAny = saved.some((s) => ['Applied', 'Interview', 'Result'].includes(s.tracker_status));
  const step = nextStepFor(saved, pc);

  const milestones = [
    { label: 'First save', done: saved.length >= 1 },
    { label: 'Shortlist of 3', done: saved.length >= 3 },
    { label: 'First application', done: appliedAny },
    { label: 'Profile complete', done: pc.percent === 100 },
  ];

  const openScholarship = (s) => navigate(`/scholarships/${s.id}`, { state: { preview: s } });
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="m-label">{today}</p>
          <h1 className="mt-1 font-display text-[28px] font-medium leading-tight tracking-tight text-m-ink sm:text-[34px]">
            {greeting(user?.name)}
          </h1>
          <p className="mt-1 text-sm text-m-body">
            Your radar ranks <span className="font-data text-m-ink">{recommendations.length || '–'}</span> scholarships against your profile.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {compareList.length > 0 && (
            <Button size="sm" onClick={() => setCompareOpen(true)}>
              <Scale className="h-3.5 w-3.5" aria-hidden /> Compare <span className="font-data">{compareList.length}/3</span>
            </Button>
          )}
          <Button to="/assistant" variant="outline" size="sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Ask the Advisor
          </Button>
          <Button variant="secondary" size="sm" onClick={fetchRecommendations} disabled={refreshing} aria-label="Recalculate recommendations">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        </div>
      </motion.header>

      {urgentReminders.length > 0 && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-m-coral/40 bg-m-coral/[0.08] px-4 py-3 text-xs">
          <span className="flex items-center gap-2 font-semibold text-m-coral">
            <CalendarClock className="h-4 w-4" aria-hidden />
            <span className="font-data">{urgentReminders.length}</span> saved scholarship deadline{urgentReminders.length === 1 ? '' : 's'} within 30 days
          </span>
          <Link to="/saved" className="m-focus rounded font-semibold text-m-ink hover:underline">
            Open deadline tracker
          </Link>
        </div>
      )}

      {/* Scholarship radar */}
      <Panel glow className="overflow-hidden" aria-labelledby="radar-title">
        <PanelTitle icon={Compass}>
          <span id="radar-title">Scholarship radar</span>
        </PanelTitle>
        {loading ? (
          <div className="grid gap-6 md:grid-cols-[minmax(0,360px)_1fr]">
            <Skeleton className="aspect-square w-full max-w-[360px] rounded-full" />
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          </div>
        ) : (
          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,360px)_1fr]">
            <div className="mx-auto w-full max-w-[360px]">
              <ScholarshipRadar items={radarItems} savedIds={savedIds} activeId={activeItem?.id} onActive={setActiveId} onOpen={openScholarship} />
              <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-m-muted">
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-m-gold" aria-hidden />Open</li>
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-m-coral" aria-hidden />≤ 30 days</li>
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full border border-m-teal" aria-hidden />Saved</li>
                <li>Centre = best match · clockwise = time</li>
              </ul>
            </div>

            <div className="space-y-4">
              <motion.dl variants={staggerParent} initial="hidden" animate="show" className="grid grid-cols-2 gap-2 xl:grid-cols-4">
                {[
                  { label: 'Strong ≥ 80%', value: strong.length, tone: 'text-m-teal' },
                  { label: 'GPA-eligible', value: eligible.length, tone: 'text-m-ink' },
                  { label: 'Closing ≤ 30d', value: closingMatches.length, tone: 'text-m-coral' },
                  { label: 'Shortlisted', value: saved.length, tone: 'text-m-gold' },
                ].map((t) => (
                  <motion.div key={t.label} variants={staggerChild} className="rounded-lg border border-m-line bg-m-raised/50 px-3 py-2.5">
                    <dt className="truncate text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">{t.label}</dt>
                    <dd className={`mt-1 text-2xl font-medium leading-none ${t.tone}`}>
                      <AnimatedNumber value={t.value} />
                    </dd>
                  </motion.div>
                ))}
              </motion.dl>

              {activeItem && (
                <div className="rounded-xl border border-m-line bg-m-raised/40 p-4" aria-live="polite">
                  <div className="flex items-start gap-4">
                    <Ring value={activeItem.match_score} suffix="%" size={58} tone={activeItem.match_score >= 80 ? 'teal' : activeItem.match_score >= 60 ? 'gold' : 'muted'} />
                    <div className="min-w-0 flex-1">
                      <p className="m-label">{activeId ? 'Selected on radar' : 'Top match'}</p>
                      <p className="mt-0.5 font-display text-lg leading-snug text-m-ink">{activeItem.title}</p>
                      <p className="text-xs text-m-muted">{activeItem.provider} · {activeItem.country}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Countdown deadline={activeItem.deadline} days={activeItem.days_remaining} status={activeItem.deadline_status} />
                        <button type="button" onClick={() => openScholarship(activeItem)} className="m-focus inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
                          View details <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!loading && (
          <div className="mt-6 border-t border-m-line pt-4">
            <PanelTitle icon={CalendarClock}>Deadline timeline · matches ≥ 60%</PanelTitle>
            <DeadlineTimeline items={good} savedIds={savedIds} activeId={activeItem?.id} onActive={setActiveId} onOpen={openScholarship} />
          </div>
        )}
      </Panel>

      {/* Next steps + milestones */}
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel>
          <PanelTitle icon={Footprints}>Your next step</PanelTitle>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Ring value={pc.percent} suffix="%" size={76} stroke={6} label="Profile" sublabel={`${pc.done} of ${pc.total} sections`} />
            <div className="flex-1 border-m-line sm:border-l sm:pl-4">
              <p className="text-sm leading-relaxed text-m-ink">{step.text}</p>
              <div className="mt-3">
                <Magnetic>
                  {step.to.startsWith('#') ? (
                    <Button size="sm" onClick={() => document.getElementById('ranked')?.scrollIntoView({ behavior: 'smooth' })}>
                      {step.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  ) : (
                    <Button to={step.to} size="sm">
                      {step.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  )}
                </Magnetic>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <p className="m-label mb-2">Application tracker</p>
            <ol className="grid grid-cols-5 gap-1">
              {stageCounts.map(({ st, n }, i) => (
                <li key={st} className={`rounded-md border px-2 py-2 text-center ${n ? 'border-m-teal/40 bg-m-teal/[0.08]' : 'border-m-line'}`}>
                  <span className={`block font-data text-lg leading-none ${n ? 'text-m-teal' : 'text-m-muted'}`}>{n}</span>
                  <span className="mt-1 block truncate text-[10px] text-m-muted">
                    <span className="sr-only">Stage {i + 1}: </span>
                    {st}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Panel>

        <Panel>
          <PanelTitle icon={Award}>Milestones</PanelTitle>
          <ul className="grid grid-cols-2 gap-2">
            {milestones.map((m) => (
              <li
                key={m.label}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold ${
                  m.done ? 'border-m-gold/45 bg-m-gold/[0.08] text-m-ink' : 'border-dashed border-m-line text-m-muted'
                }`}
              >
                <Award className={`h-4 w-4 shrink-0 ${m.done ? 'text-m-gold' : 'text-m-muted'}`} aria-hidden />
                {m.label}
                <span className="sr-only">{m.done ? '(achieved)' : '(not yet)'}</span>
              </li>
            ))}
          </ul>
          {studentProfile && (
            <div className="mt-4">
              <p className="m-label mb-2">What your score is built from</p>
              <ul className="flex flex-wrap gap-1.5 text-[11px]">
                <li className="rounded border border-m-line px-2 py-0.5 text-m-body">{studentProfile.field_of_study} <span className="font-data text-m-teal">+30</span></li>
                <li className="rounded border border-m-line px-2 py-0.5 text-m-body">
                  {Array.isArray(preferredCountries) && preferredCountries.length ? preferredCountries.join(', ') : 'All countries'} <span className="font-data text-m-teal">+25</span>
                </li>
                <li className="rounded border border-m-line px-2 py-0.5 text-m-body">GPA <span className="font-data">{Number(studentProfile.gpa).toFixed(2)}</span> <span className="font-data text-m-teal">+20</span></li>
                <li className="rounded border border-m-line px-2 py-0.5 capitalize text-m-body">{studentProfile.degree_level} <span className="font-data text-m-teal">+15</span></li>
                <li className="rounded border border-m-line px-2 py-0.5 text-m-body">{studentProfile.budget_range} <span className="font-data text-m-teal">+10</span></li>
              </ul>
            </div>
          )}
        </Panel>
      </div>

      {/* Ranked list */}
      <section id="ranked" aria-labelledby="ranked-title" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="m-label">Ranked for you</p>
            <h2 id="ranked-title" className="font-display text-2xl font-medium text-m-ink">All matches</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="f-window">Application window</label>
            <select id="f-window" value={filterWindow} onChange={(e) => setFilterWindow(e.target.value)} className="m-input h-9 w-auto py-0 text-xs">
              <option value="all">All windows</option>
              <option value="open">Open now</option>
              <option value="closing_soon">Closing soon</option>
              <option value="upcoming">Opening later</option>
            </select>
            <label className="sr-only" htmlFor="f-intake">Intake</label>
            <select id="f-intake" value={filterIntake} onChange={(e) => setFilterIntake(e.target.value)} className="m-input h-9 w-auto py-0 text-xs">
              <option value="All">All intakes</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Rolling">Rolling</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip active={filterTier === 'all'} onClick={() => setFilterTier('all')}>All <span className="font-data">{recommendations.length}</span></Chip>
          <Chip active={filterTier === 'high'} onClick={() => setFilterTier('high')}>Strong ≥ 80% <span className="font-data">{strong.length}</span></Chip>
          <Chip active={filterTier === 'good'} onClick={() => setFilterTier('good')}>Good ≥ 60% <span className="font-data">{good.length}</span></Chip>
          <span className="ml-auto text-[11px] text-m-muted" aria-live="polite"><span className="font-data">{filteredList.length}</span> shown</span>
        </div>

        {loading ? (
          <LoadingState message="Computing transparent recommendation scores…" />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchRecommendations} />
        ) : filteredList.length === 0 ? (
          <EmptyState
            icon={AlertCircle}
            title="Nothing matches this combination"
            description="Widen the window or intake filter. Strong matches often open in the next cycle."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setFilterTier('all');
                  setFilterIntake('All');
                  setFilterWindow('all');
                }}
              >
                Show all ranked
              </Button>
            }
          />
        ) : (
          <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-3">
            {filteredList.map((scholarship, i) => (
              <motion.div key={scholarship.id} variants={i < 8 ? staggerChild : undefined}>
                <ScholarshipCard
                  scholarship={scholarship}
                  onSaveToggle={handleSaveToggle}
                  isCompared={compareList.some((c) => c.id === scholarship.id)}
                  onCompareToggle={handleCompareToggle}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
        <p className="pt-1 text-center text-[11px] text-m-muted">ScholarSphere is an independent platform and is not affiliated with any university.</p>
      </section>

      <ScholarshipCompareModal isOpen={compareOpen} onClose={() => setCompareOpen(false)} scholarships={compareList} />

      <ContextPanel>
        <Panel>
          <PanelTitle icon={Target}>Shortlist deadlines</PanelTitle>
          {saved.length === 0 ? (
            <p className="text-xs leading-relaxed text-m-body">
              Nothing saved yet. Use the bookmark on any match to start a shortlist; real countdowns will appear here.
            </p>
          ) : (
            <ul className="space-y-2">
              {[...saved]
                .filter((s) => s.days_remaining >= 0)
                .sort((a, b) => a.days_remaining - b.days_remaining)
                .slice(0, 5)
                .map((s) => (
                  <li key={s.id}>
                    <Link to={`/scholarships/${s.id}`} state={{ preview: s }} className="m-focus group block rounded-md px-2 py-1.5 hover:bg-m-raised">
                      <span className="block truncate text-xs font-semibold text-m-ink group-hover:text-m-teal">{s.title}</span>
                      <span className="mt-1 flex items-center justify-between text-[11px] text-m-muted">
                        {s.tracker_status || 'Saved'}
                        <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} compact />
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
          <Link to="/saved" className="m-focus mt-3 inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
            <Bookmark className="h-3.5 w-3.5" aria-hidden /> Open tracker
          </Link>
        </Panel>

        {recent.length > 0 && (
          <Panel>
            <PanelTitle>Continue where you left off</PanelTitle>
            <ul className="space-y-1">
              {recent.map((r) => (
                <li key={r.href}>
                  <Link to={r.href} className="m-focus flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs text-m-ink hover:bg-m-raised">
                    <span className="truncate">{r.title}</span>
                    <span className="shrink-0 text-[10px] uppercase tracking-wider text-m-muted">{r.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <Panel>
          <PanelTitle icon={UserCheck}>Talk to someone who won it</PanelTitle>
          <p className="text-xs leading-relaxed text-m-body">
            Your first live call with any alumni mentor is free. Mentors in{' '}
            {Array.isArray(preferredCountries) && preferredCountries.length ? preferredCountries.slice(0, 2).join(' and ') : 'your target countries'} can review your shortlist.
          </p>
          <Button to="/mentors" variant="outline" size="sm" className="mt-3">
            Browse mentors
          </Button>
        </Panel>
      </ContextPanel>
    </div>
  );
}
