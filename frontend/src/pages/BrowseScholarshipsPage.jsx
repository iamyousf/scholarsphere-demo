import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Award, RefreshCw, X, Clock, Calendar, CheckCircle2 } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function BrowseScholarshipsPage() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();

  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState('All');
  const [field, setField] = useState('All');
  const [degreeLevel, setDegreeLevel] = useState('All');
  const [fundingType, setFundingType] = useState('All');
  const [statusTab, setStatusTab] = useState('all'); // 'all' | 'open' | 'closing_soon' | 'upcoming'

  const fetchScholarships = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (country !== 'All') params.country = country;
      if (field !== 'All') params.field = field;
      if (degreeLevel !== 'All') params.degree_level = degreeLevel;
      if (fundingType !== 'All') params.funding_type = fundingType;

      const res = await api.get('/scholarships', { params });
      setScholarships(res.data || []);
    } catch (e) {
      console.error('Failed to load scholarships:', e);
      setError(e.response?.data?.error || 'Failed to load scholarships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
  }, [country, field, degreeLevel, fundingType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchScholarships();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCountry('All');
    setField('All');
    setDegreeLevel('All');
    setFundingType('All');
    setStatusTab('all');
  };

  const getWindowStatus = (s) => {
    if (s.deadline_status) return s.deadline_status;
    if (s.opens_at && new Date(s.opens_at) > new Date()) return 'upcoming';
    if (s.is_closing_soon || (s.days_remaining >= 0 && s.days_remaining <= 30)) return 'closing_soon';
    if (s.days_remaining >= 0) return 'open';
    return 'closed';
  };

  const closingSoonList = scholarships.filter((s) => getWindowStatus(s) === 'closing_soon');
  const openList = scholarships.filter((s) => getWindowStatus(s) === 'open');
  const upcomingList = scholarships.filter((s) => getWindowStatus(s) === 'upcoming');

  const filteredByStatus =
    statusTab === 'all'
      ? scholarships
      : scholarships.filter((s) => getWindowStatus(s) === statusTab);

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Award}
        title="Scholarship Directory"
        subtitle="Explore verified international scholarships organized by application window"
        action={
          <button
            type="button"
            onClick={fetchScholarships}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            title="Refresh list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, university, provider, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-20 py-2 bg-campus-subtle focus:bg-white text-xs text-slate-800 rounded-lg border border-campus-border focus:border-forest-800 focus:outline-none focus:ring-1 focus:ring-forest-800 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-md transition-colors"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Country
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:outline-none focus:border-forest-800 font-medium text-slate-800"
            >
              <option value="All">All Countries</option>
              <option value="Germany">Germany</option>
              <option value="UK">United Kingdom</option>
              <option value="Canada">Canada</option>
              <option value="USA">United States</option>
              <option value="Turkey">Turkey</option>
              <option value="China">China</option>
              <option value="Australia">Australia</option>
              <option value="Netherlands">Netherlands</option>
              <option value="South Korea">South Korea</option>
              <option value="UAE">UAE</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Field of Study
            </label>
            <select
              value={field}
              onChange={(e) => setField(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:outline-none focus:border-forest-800 font-medium text-slate-800"
            >
              <option value="All">All Fields</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Data Science">Data Science</option>
              <option value="Engineering">Engineering</option>
              <option value="Business">Business</option>
              <option value="Medicine">Medicine</option>
              <option value="Public Health">Public Health</option>
              <option value="Law">Law</option>
              <option value="Architecture">Architecture</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Degree Level
            </label>
            <select
              value={degreeLevel}
              onChange={(e) => setDegreeLevel(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:outline-none focus:border-forest-800 font-medium text-slate-800"
            >
              <option value="All">All Levels</option>
              <option value="graduate">Graduate (Masters/PhD)</option>
              <option value="undergraduate">Undergraduate</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Funding Type
            </label>
            <select
              value={fundingType}
              onChange={(e) => setFundingType(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:outline-none focus:border-forest-800 font-medium text-slate-800"
            >
              <option value="All">All Funding</option>
              <option value="full">Full Funding (100%)</option>
              <option value="partial">Partial Funding</option>
            </select>
          </div>
        </div>

        {/* Status Window Pills */}
        <div className="pt-2 border-t border-campus-border flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <button
              type="button"
              onClick={() => setStatusTab('all')}
              className={`px-2.5 py-1 rounded-full font-semibold border transition-colors tabular-nums ${
                statusTab === 'all'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
              }`}
            >
              All ({scholarships.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusTab('open')}
              className={`px-2.5 py-1 rounded-full font-semibold border transition-colors inline-flex items-center gap-1 tabular-nums ${
                statusTab === 'open'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              Open ({openList.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusTab('closing_soon')}
              className={`px-2.5 py-1 rounded-full font-semibold border transition-colors inline-flex items-center gap-1 tabular-nums ${
                statusTab === 'closing_soon'
                  ? 'bg-amber-800 text-white border-amber-800'
                  : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
              }`}
            >
              <Clock className="w-3 h-3" />
              Closing Soon ({closingSoonList.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusTab('upcoming')}
              className={`px-2.5 py-1 rounded-full font-semibold border transition-colors inline-flex items-center gap-1 tabular-nums ${
                statusTab === 'upcoming'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
              }`}
            >
              <Calendar className="w-3 h-3" />
              Upcoming ({upcomingList.length})
            </button>
          </div>

          {(country !== 'All' || field !== 'All' || degreeLevel !== 'All' || fundingType !== 'All' || search || statusTab !== 'all') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-forest-800 hover:text-forest-950 font-semibold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading scholarships..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchScholarships} />
      ) : filteredByStatus.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No scholarships match your filters"
          description="Try broadening your country, field, or application window filter."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 bg-forest-900 text-white font-semibold text-xs rounded-lg hover:bg-forest-950 transition-colors"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredByStatus.map((s) => (
            <ScholarshipCard key={s.id} scholarship={s} onSaveToggle={() => refreshUser()} />
          ))}
        </div>
      )}
    </div>
  );
}
