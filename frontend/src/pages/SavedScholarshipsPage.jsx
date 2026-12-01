import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  RefreshCw,
  Calendar,
  Clock,
  CheckCircle2,
  Scale,
  ExternalLink
} from 'lucide-react';
import ScholarshipCompareModal from '../components/ScholarshipCompareModal';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const TRACKER_STAGES = ['Saved', 'Preparing', 'Applied', 'Interview', 'Result'];

export default function SavedScholarshipsPage() {
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [savedScholarships, setSavedScholarships] = useState([]);
  const [urgentReminders, setUrgentReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('tracker'); // 'tracker' | 'calendar'
  const [noteDrafts, setNoteDrafts] = useState({});
  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const fetchSaved = async () => {
    setLoading(true);
    setError('');
    try {
      const [savedRes, remRes] = await Promise.all([
        api.get('/scholarships/saved'),
        api.get('/scholarships/reminders'),
      ]);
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
      setSavedScholarships((prev) =>
        prev.map((s) => (s.id === id ? { ...s, tracker_status: stage } : s))
      );
      toast.success(`Application stage updated to "${stage}".`);
    } catch (e) {
      toast.error('Failed to update tracker stage.');
    }
  };

  const handleSaveNotes = async (id) => {
    try {
      await api.patch(`/scholarships/${id}/tracker`, { tracker_notes: noteDrafts[id] || '' });
      toast.success('Application notes saved.');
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

  // Group tracked scholarships by month for Deadline Calendar
  const groupedByMonth = savedScholarships.reduce((acc, s) => {
    const label = new Date(s.deadline).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
    if (!acc[label]) acc[label] = [];
    acc[label].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Bookmark}
        title={`Application Tracker & Deadlines (${savedScholarships.length})`}
        subtitle="Track stages from Saved to Result, monitor deadline reminders, and compare programs"
        action={
          <div className="flex items-center gap-2">
            {compareList.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold tabular-nums"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare ({compareList.length}/3)</span>
              </button>
            )}
            <button
              type="button"
              onClick={fetchSaved}
              className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
              title="Refresh saved list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
            </button>
          </div>
        }
      />

      {/* In-App Deadline Reminders Banner */}
      {urgentReminders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-900 font-semibold text-xs">
            <Clock className="w-4 h-4" />
            <span>In-App Deadline Reminders: {urgentReminders.length} tracked award(s) due within 30 days</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {urgentReminders.map((u) => (
              <Link
                key={u.id}
                to={`/scholarships/${u.id}`}
                className="text-[11px] bg-white border border-amber-200 text-amber-900 px-2.5 py-1 rounded-lg hover:bg-amber-100/60 font-medium tabular-nums"
              >
                {u.title} · {u.days_remaining}d left ({u.tracker_status || 'Saved'})
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* View Switcher */}
      <div className="bg-white rounded-xl border border-campus-border p-1.5 flex gap-1.5 text-xs w-fit">
        <button
          type="button"
          onClick={() => setViewMode('tracker')}
          className={`px-3 py-1.5 rounded-lg font-semibold ${
            viewMode === 'tracker' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Pipeline Tracker
        </button>
        <button
          type="button"
          onClick={() => setViewMode('calendar')}
          className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 ${
            viewMode === 'calendar' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Deadline Calendar</span>
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading application tracker..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchSaved} />
      ) : savedScholarships.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Saved Scholarships Yet"
          description="Use the bookmark button on any scholarship card in Recommendations or the Directory to track it here."
          action={
            <Link
              to="/scholarships"
              className="inline-block px-4 py-2 bg-forest-900 text-white font-semibold text-xs rounded-lg hover:bg-forest-950 transition-colors"
            >
              Browse Scholarships
            </Link>
          }
        />
      ) : viewMode === 'calendar' ? (
        <div className="space-y-3">
          {Object.entries(groupedByMonth).map(([monthLabel, items]) => (
            <div key={monthLabel} className="bg-white rounded-xl border border-campus-border p-4 space-y-2.5 shadow-xs">
              <h2 className="font-serif font-semibold text-sm text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-forest-800" />
                <span>{monthLabel}</span>
              </h2>
              <div className="divide-y divide-campus-border">
                {items.map((item) => (
                  <div key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <Link
                        to={`/scholarships/${item.id}`}
                        className="font-semibold text-slate-900 hover:text-forest-900 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-[11px] text-slate-500">
                        {item.country} · Stage: <strong>{item.tracker_status || 'Saved'}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="font-semibold text-slate-800">
                        {new Date(item.deadline).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      {item.official_url && (
                        <a
                          href={item.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-forest-900 font-semibold inline-flex items-center gap-1 hover:underline"
                        >
                          <span>Apply</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {savedScholarships.map((s) => {
            const stage = s.tracker_status || 'Saved';
            const compared = compareList.some((c) => c.id === s.id);
            return (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-campus-border shadow-xs p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                        {s.country}
                      </span>
                      {s.intake && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-campus-subtle border border-campus-border text-slate-700">
                          {s.intake} Intake
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        Deadline: {new Date(s.deadline).toLocaleDateString()} ({s.days_remaining}d)
                      </span>
                    </div>
                    <Link
                      to={`/scholarships/${s.id}`}
                      className="font-serif font-semibold text-base text-slate-900 hover:text-forest-900 hover:underline mt-1 block"
                    >
                      {s.title}
                    </Link>
                    <p className="text-xs text-slate-500">{s.provider}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(s)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 ${
                        compared
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
                      }`}
                    >
                      <Scale className="w-3 h-3" />
                      <span>{compared ? 'Selected' : 'Compare'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(s.id)}
                      className="px-2.5 py-1 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Stage Progression Stepper */}
                <div className="pt-2 border-t border-campus-border space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Application Stage
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {TRACKER_STAGES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStageChange(s.id, st)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1 transition-colors ${
                          stage === st
                            ? 'bg-forest-900 text-white border-forest-900'
                            : 'bg-campus-canvas text-slate-700 border-campus-border hover:bg-campus-subtle'
                        }`}
                      >
                        {stage === st && <CheckCircle2 className="w-3 h-3" />}
                        <span>{st}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDrafts[s.id] ?? ''}
                    onChange={(e) => setNoteDrafts({ ...noteDrafts, [s.id]: e.target.value })}
                    placeholder="Personal tracker note (e.g., referee reminder, SOP draft v2)..."
                    className="flex-1 px-3 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:bg-white focus:border-forest-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveNotes(s.id)}
                    className="px-3.5 py-1.5 bg-white hover:bg-campus-subtle border border-campus-border text-slate-800 font-semibold text-xs rounded-lg"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ScholarshipCompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        scholarships={compareList}
      />
    </div>
  );
}
