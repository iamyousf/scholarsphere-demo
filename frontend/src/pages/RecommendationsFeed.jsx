import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  AlertCircle,
  Edit3,
  Bot,
  Scale,
  Clock
} from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import ScholarshipCompareModal from '../components/ScholarshipCompareModal';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function RecommendationsFeed() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [recommendations, setRecommendations] = useState([]);
  const [urgentReminders, setUrgentReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [filterIntake, setFilterIntake] = useState('All');
  const [filterWindow, setFilterWindow] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setError('');
      setRefreshing(true);
      const [recRes, remRes] = await Promise.all([
        api.post('/scholarships/recommendations'),
        api.get('/scholarships/reminders').catch(() => ({ data: { urgent_scholarships: [] } })),
      ]);
      setRecommendations(recRes.data || []);
      setUrgentReminders(remRes.data?.urgent_scholarships || []);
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

  const studentProfile = user?.student_profile;
  const preferredCountries = studentProfile?.preferred_countries || [];

  const filteredList = recommendations.filter((item) => {
    if (filterTier === 'high' && item.match_score < 80) return false;
    if (filterTier === 'good' && item.match_score < 60) return false;
    if (filterIntake !== 'All' && (item.intake || 'Unknown') !== filterIntake) return false;
    if (filterWindow !== 'all' && item.deadline_status !== filterWindow) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Sparkles}
        title="Scholarship Recommendations"
        subtitle="Ranked 0–100% by your academic profile, GPA threshold, and intake preferences"
        action={
          <div className="flex items-center gap-2 flex-wrap">
            {compareList.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-forest-900 text-white rounded-lg hover:bg-forest-950 transition-colors tabular-nums"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare ({compareList.length}/3)</span>
              </button>
            )}
            <Link
              to="/assistant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 rounded-lg border border-forest-200 transition-colors"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Advisor</span>
            </Link>
            <button
              type="button"
              onClick={fetchRecommendations}
              disabled={refreshing}
              title="Recalculate recommendations"
              className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`} />
            </button>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-campus-subtle rounded-lg border border-campus-border transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Profile</span>
            </Link>
          </div>
        }
      />

      {urgentReminders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-amber-900 font-semibold">
            <Clock className="w-4 h-4 flex-shrink-0" />
            <span>{urgentReminders.length} saved scholarship deadline(s) closing within 30 days.</span>
          </div>
          <Link to="/saved" className="font-semibold text-amber-900 hover:underline">
            Open Deadline Tracker
          </Link>
        </div>
      )}

      {studentProfile && (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs p-3.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-500 font-semibold mr-1">Scoring weights:</span>
          <span className="bg-campus-subtle border border-campus-border text-slate-800 font-medium px-2 py-0.5 rounded">
            {studentProfile.field_of_study} (+30)
          </span>
          <span className="bg-campus-subtle border border-campus-border text-slate-800 font-medium px-2 py-0.5 rounded">
            {Array.isArray(preferredCountries) && preferredCountries.length > 0
              ? preferredCountries.join(', ')
              : 'All Countries'}{' '}
            (+25)
          </span>
          <span className="bg-campus-subtle border border-campus-border text-slate-800 font-medium px-2 py-0.5 rounded tabular-nums">
            GPA {Number(studentProfile.gpa).toFixed(2)} (+20)
          </span>
          <span className="bg-campus-subtle border border-campus-border text-slate-800 font-medium px-2 py-0.5 rounded capitalize">
            {studentProfile.degree_level} (+15)
          </span>
          <span className="bg-campus-subtle border border-campus-border text-slate-800 font-medium px-2 py-0.5 rounded">
            {studentProfile.budget_range} (+10)
          </span>
        </div>
      )}

      {/* Tier, Window & Intake Filters */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setFilterTier('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors tabular-nums ${
              filterTier === 'all'
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-slate-700 hover:bg-campus-subtle border-campus-border'
            }`}
          >
            All Ranked ({recommendations.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTier('high')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
              filterTier === 'high'
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-slate-700 hover:bg-campus-subtle border-campus-border'
            }`}
          >
            Strong Match (80%+)
          </button>
          <button
            type="button"
            onClick={() => setFilterTier('good')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
              filterTier === 'good'
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-slate-700 hover:bg-campus-subtle border-campus-border'
            }`}
          >
            Good Match (60%+)
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={filterWindow}
            onChange={(e) => setFilterWindow(e.target.value)}
            aria-label="Filter by window status"
            className="px-2.5 py-1.5 bg-white border border-campus-border rounded-lg font-medium text-slate-700 outline-none focus:border-forest-800"
          >
            <option value="all">All Windows</option>
            <option value="open">Open Now</option>
            <option value="closing_soon">Closing Soon</option>
            <option value="upcoming">Opening Later</option>
          </select>

          <select
            value={filterIntake}
            onChange={(e) => setFilterIntake(e.target.value)}
            aria-label="Filter by intake"
            className="px-2.5 py-1.5 bg-white border border-campus-border rounded-lg font-medium text-slate-700 outline-none focus:border-forest-800"
          >
            <option value="All">All Intakes</option>
            <option value="Fall">Fall</option>
            <option value="Spring">Spring</option>
            <option value="Rolling">Rolling</option>
          </select>

          <span className="text-[11px] text-slate-500 font-medium tabular-nums">
            {filteredList.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Computing transparent recommendation scores..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRecommendations} />
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No scholarships match this combination"
          description="Try resetting your tier, window, or intake filter."
          action={
            <button
              type="button"
              onClick={() => {
                setFilterTier('all');
                setFilterIntake('All');
                setFilterWindow('all');
              }}
              className="px-4 py-2 bg-forest-900 text-white text-xs font-semibold rounded-lg hover:bg-forest-950 transition-colors"
            >
              Show All Ranked
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredList.map((scholarship) => (
            <ScholarshipCard
              key={scholarship.id}
              scholarship={scholarship}
              onSaveToggle={() => refreshUser()}
              isCompared={compareList.some((c) => c.id === scholarship.id)}
              onCompareToggle={handleCompareToggle}
            />
          ))}
        </div>
      )}

      <p className="text-[11px] text-slate-400 text-center pt-1">
        ScholarSphere is an independent platform and is not affiliated with any university.
      </p>

      <ScholarshipCompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        scholarships={compareList}
      />
    </div>
  );
}
