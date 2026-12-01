import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, CalendarClock, CalendarDays, ExternalLink, RefreshCw, Scale, Trash2 } from 'lucide-react';
import ScholarshipCompareModal from '../components/ScholarshipCompareModal';
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, PanelTitle } from '../components/ui/Primitives';
import { Button, Countdown, staggerChild, staggerParent } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
import { ContextPanel } from '../components/shell/ShellContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const TRACKER_STAGES = ['Saved', 'Preparing', 'Applied', 'Interview', 'Result'];
const STAGE_HINT = {
  Saved: 'Read the official page and confirm eligibility.',
  Preparing: 'Work through the document checklist; ask a mentor to review your SOP.',
  Applied: 'Note the submission date and any referee follow-ups.',
  Interview: 'Book a mock interview with a mentor who held this award.',
  Result: 'Record the outcome. It helps you plan the next cycle.',
};

export default function SavedScholarshipsPage() {
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [savedScholarships, setSavedScholarships] = useState([]);
  const [urgentReminders, setUrgentReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('tracker');
  const [noteDrafts, setNoteDrafts] = useState({});
  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const fetchSaved = async () => {
    setLoading(true);
    setError('');
    try {
      const [savedRes, remRes] = await Promise.all([api.get('/scholarships/saved'), api.get('/scholarships/reminders')]);
      const list = savedRes.data || [];
      setSavedScholarships(list);
      setUrgentReminders(remRes.data?.urgent_scholarships || []);
      const notes = {};
      list.forEach((s) => {
        notes[s.id] = s.tracker_notes || '';
      });
      setNoteDrafts(notes);
    } catch (e) {
      console.error('Failed to load saved scholarships:', e);
      setError(e.response?.data?.error || 'Failed to load saved scholarships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleRemove = async (id) => {
    try {
      await api.delete(`/scholarships/${id}/save`);
      setSavedScholarships((prev) => prev.filter((s) => s.id !== id));
      setCompareList((prev) => prev.filter((s) => s.id !== id));
      toast.success('Removed from tracker.');
      refreshUser();
    } catch (e) {
      toast.error('Failed to remove saved scholarship.');
    }
  };

  const handleStageChange = async (id, stage) => {
    try {
      await api.patch(`/scholarships/${id}/tracker`, { tracker_status: stage });
      setSavedScholarships((prev) => prev.map((s) => (s.id === id ? { ...s, tracker_status: stage } : s)));
      toast.success(`Stage updated to “${stage}”.`);
    } catch (e) {
      toast.error('Failed to update tracker stage.');
    }
  };

  const handleSaveNotes = async (id) => {
    try {
      await api.patch(`/scholarships/${id}/tracker`, { tracker_notes: noteDrafts[id] || '' });
      toast.success('Note saved.');
    } catch (e) {
      toast.error('Failed to save notes.');
    }
  };

  const toggleCompare = (s) => {
    setCompareList((prev) => {
      if (prev.some((i) => i.id === s.id)) return prev.filter((i) => i.id !== s.id);
      if (prev.length >= 3) {
        toast.info('Select up to 3 scholarships to compare.');
        return prev;
      }
      return [...prev, s];
    });
  };

  const groupedByMonth = [...savedScholarships]
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .reduce((acc, s) => {
      const label = new Date(s.deadline).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      (acc[label] = acc[label] || []).push(s);
      return acc;
    }, {});

  const counts = TRACKER_STAGES.map((st) => ({ st, n: savedScholarships.filter((s) => (s.tracker_status || 'Saved') === st).length }));
  const total = savedScholarships.length || 1;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Your shortlist"
        title="Application tracker"
        subtitle="Move each program from Saved to Result, with real deadline countdowns and private notes."
        action={
          <>
            {compareList.length > 0 && (
              <Button size="sm" onClick={() => setCompareOpen(true)}>
                <Scale className="h-3.5 w-3.5" aria-hidden /> Compare <span className="font-data">{compareList.length}/3</span>
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={fetchSaved} aria-label="Refresh tracker">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
            </Button>
          </>
        }
      />

      {urgentReminders.length > 0 && (
        <div className="rounded-xl border border-m-coral/40 bg-m-coral/[0.08] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-m-coral">
            <CalendarClock className="h-4 w-4" aria-hidden />
            <span className="font-data">{urgentReminders.length}</span> tracked award{urgentReminders.length === 1 ? '' : 's'} due within 30 days
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {urgentReminders.map((u) => (
              <Link key={u.id} to={`/scholarships/${u.id}`} className="m-focus rounded-lg border border-m-line bg-m-panel px-2.5 py-1 text-[11px] text-m-ink hover:border-m-line-strong">
                {u.title} · <span className="font-data text-m-coral">{u.days_remaining}d</span> · {u.tracker_status || 'Saved'}
              </Link>
            ))}
          </div>
        </div>
      )}

      {savedScholarships.length > 0 && (
        <Panel>
          <PanelTitle>Pipeline</PanelTitle>
          <div className="flex h-2 overflow-hidden rounded-full bg-m-line" role="img" aria-label={counts.map((c) => `${c.st} ${c.n}`).join(', ')}>
            {counts.map((c, i) => (
              <motion.span
                key={c.st}
                initial={{ width: 0 }}
                animate={{ width: `${(c.n / total) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                className="h-full"
                style={{ background: `rgb(var(--m-teal) / ${0.35 + i * 0.16})` }}
              />
            ))}
          </div>
          <ul className="mt-3 grid grid-cols-5 gap-1 text-center">
            {counts.map((c) => (
              <li key={c.st}>
                <span className={`block font-data text-lg ${c.n ? 'text-m-teal' : 'text-m-muted'}`}>{c.n}</span>
                <span className="text-[10.5px] text-m-muted">{c.st}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Tabs
        value={viewMode}
        onChange={setViewMode}
        tabs={[
          { id: 'tracker', label: 'Pipeline', count: savedScholarships.length },
          { id: 'calendar', label: 'Deadline calendar' },
        ]}
      />

      {loading ? (
        <LoadingState message="Loading application tracker…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchSaved} />
      ) : savedScholarships.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your shortlist is empty"
          description="Bookmark 2–3 scholarships you would genuinely apply to. Each one gets a stage, a countdown and a notes field here."
          action={<Button to="/dashboard" size="sm">See your best matches</Button>}
        />
      ) : viewMode === 'calendar' ? (
        <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-3">
          {Object.entries(groupedByMonth).map(([monthLabel, items]) => (
            <motion.div key={monthLabel} variants={staggerChild}>
              <Panel>
                <PanelTitle icon={CalendarDays}>{monthLabel}</PanelTitle>
                <ul className="divide-y divide-m-line">
                  {items.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="w-10 text-center">
                          <span className="block font-data text-lg leading-none text-m-gold">{new Date(item.deadline).getDate()}</span>
                          <span className="text-[10px] uppercase text-m-muted">{new Date(item.deadline).toLocaleDateString(undefined, { weekday: 'short' })}</span>
                        </span>
                        <div>
                          <Link to={`/scholarships/${item.id}`} className="m-focus rounded font-semibold text-m-ink hover:text-m-teal">
                            {item.title}
                          </Link>
                          <p className="text-[11px] text-m-muted">{item.country} · {item.tracker_status || 'Saved'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Countdown deadline={item.deadline} days={item.days_remaining} status={item.deadline_status} />
                        {item.official_url && (
                          <a href={item.official_url} target="_blank" rel="noopener noreferrer" className="m-focus inline-flex items-center gap-1 rounded font-semibold text-m-teal hover:underline">
                            Apply <ExternalLink className="h-3 w-3" aria-hidden />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-3">
          {savedScholarships.map((s) => {
            const stage = s.tracker_status || 'Saved';
            const stageIdx = TRACKER_STAGES.indexOf(stage);
            const compared = compareList.some((c) => c.id === s.id);
            return (
              <motion.div key={s.id} variants={staggerChild}>
                <Panel>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded border border-m-line px-1.5 py-0.5 text-m-body">{s.country}</span>
                        {s.intake && <span className="text-m-muted">{s.intake} intake</span>}
                        <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} />
                      </div>
                      <Link to={`/scholarships/${s.id}`} state={{ preview: s }} className="m-focus mt-1.5 block rounded font-display text-lg leading-snug text-m-ink hover:text-m-teal">
                        {s.title}
                      </Link>
                      <p className="text-xs text-m-muted">{s.provider}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCompare(s)}
                        aria-pressed={compared}
                        className={`m-focus inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold ${
                          compared ? 'border-m-teal/60 bg-m-teal/10 text-m-teal' : 'border-m-line text-m-body hover:border-m-line-strong'
                        }`}
                      >
                        <Scale className="h-3.5 w-3.5" aria-hidden /> {compared ? 'Selected' : 'Compare'}
                      </button>
                      <button type="button" onClick={() => handleRemove(s.id)} aria-label={`Remove ${s.title} from tracker`} className="m-focus inline-flex h-8 w-8 items-center justify-center rounded-lg border border-m-line text-m-muted hover:border-m-coral/50 hover:text-m-coral">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <fieldset className="mt-4">
                    <legend className="m-label mb-2">Stage</legend>
                    <div className="grid grid-cols-5 gap-1">
                      {TRACKER_STAGES.map((st, i) => {
                        const reached = i <= stageIdx;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleStageChange(s.id, st)}
                            aria-pressed={stage === st}
                            className={`m-focus relative rounded-md px-1 pb-1.5 pt-2.5 text-[11px] font-semibold transition-colors duration-150 ${
                              stage === st ? 'text-m-ink' : reached ? 'text-m-body' : 'text-m-muted hover:text-m-ink'
                            }`}
                          >
                            <span aria-hidden className={`absolute inset-x-0 top-0 h-1 rounded-full ${reached ? 'bg-m-teal' : 'bg-m-line'}`} />
                            {st}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-m-body"><span className="text-m-muted">Next:</span> {STAGE_HINT[stage]}</p>
                  </fieldset>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <label htmlFor={`note-${s.id}`} className="sr-only">Private note for {s.title}</label>
                    <input
                      id={`note-${s.id}`}
                      type="text"
                      value={noteDrafts[s.id] ?? ''}
                      onChange={(e) => setNoteDrafts({ ...noteDrafts, [s.id]: e.target.value })}
                      placeholder="Private note (e.g. referee reminder, SOP draft v2)…"
                      className="m-input h-9 flex-1 py-0 text-xs"
                    />
                    <Button variant="secondary" size="sm" onClick={() => handleSaveNotes(s.id)}>Save note</Button>
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <ScholarshipCompareModal isOpen={compareOpen} onClose={() => setCompareOpen(false)} scholarships={compareList} />

      <ContextPanel>
        <Panel>
          <PanelTitle icon={CalendarClock}>Next five deadlines</PanelTitle>
          {savedScholarships.length === 0 ? (
            <p className="text-xs text-m-body">Deadlines for your saved programs will appear here.</p>
          ) : (
            <ul className="space-y-2">
              {[...savedScholarships]
                .filter((s) => s.days_remaining >= 0)
                .sort((a, b) => a.days_remaining - b.days_remaining)
                .slice(0, 5)
                .map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                    <Link to={`/scholarships/${s.id}`} className="m-focus truncate rounded text-m-ink hover:text-m-teal">{s.title}</Link>
                    <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} compact />
                  </li>
                ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <PanelTitle>Stage guide</PanelTitle>
          <ol className="space-y-2 text-xs">
            {TRACKER_STAGES.map((st, i) => (
              <li key={st} className="flex gap-2">
                <span className="font-data text-m-teal">{i + 1}</span>
                <span><span className="font-semibold text-m-ink">{st}.</span> <span className="text-m-body">{STAGE_HINT[st]}</span></span>
              </li>
            ))}
          </ol>
        </Panel>
      </ContextPanel>
    </div>
  );
}
