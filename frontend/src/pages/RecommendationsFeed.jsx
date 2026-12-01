import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, RefreshCw, AlertCircle, Edit3 } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function RecommendationsFeed() {
  const { user, refreshUser } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setError('');
      setRefreshing(true);
      const res = await api.post('/scholarships/recommendations');
      setRecommendations(res.data || []);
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

  const studentProfile = user?.student_profile;
  const preferredCountries = studentProfile?.preferred_countries || [];

  const filteredList = recommendations.filter((item) => {
    if (filterTier === 'high') return item.match_score >= 80;
    if (filterTier === 'good') return item.match_score >= 60;
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Sparkles}
        title="Scholarship Recommendations"
        subtitle="Ranked 0–100% by your academic profile and funding preferences"
        action={
          <>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 rounded-lg border border-forest-200 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </Link>
          </>
        }
      />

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

      {/* Tier Filters */}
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

        <span className="text-[11px] text-slate-500 font-medium tabular-nums">
          Showing {filteredList.length} results
        </span>
      </div>

      {loading ? (
        <LoadingState message="Computing transparent recommendation scores..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRecommendations} />
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No scholarships match this tier"
          description="Try switching to All Ranked or updating your academic preferences."
          action={
            <button
              type="button"
              onClick={() => setFilterTier('all')}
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
