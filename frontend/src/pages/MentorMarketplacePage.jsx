import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Search, RefreshCw, X, Sparkles } from 'lucide-react';
import MentorCard from '../components/MentorCard';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function MentorMarketplacePage() {
  const [searchParams] = useSearchParams();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [field, setField] = useState('All');

  const fetchMentors = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (country !== 'All') params.country = country;
      if (field !== 'All') params.field_of_study = field;

      const res = await api.get('/mentors', { params });
      setMentors(res.data || []);
    } catch (e) {
      console.error('Failed to load mentors:', e);
      setError(e.response?.data?.error || 'Failed to load alumni mentors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [category, country, field]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMentors();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setCountry('All');
    setField('All');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Users}
        title="Alumni & Scholar Mentors"
        subtitle="Connect with scholarship recipients from TU Munich, Toronto, Oxford, LSE, and more"
        action={
          <button
            type="button"
            onClick={fetchMentors}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            title="Refresh mentors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search mentor by name, university, scholarship, or keywords..."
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Service Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:outline-none focus:border-forest-800 font-medium text-slate-800"
            >
              <option value="All">All Services</option>
              <option value="SOP review">SOP review</option>
              <option value="Visa guidance">Visa guidance</option>
              <option value="Interview prep">Interview prep</option>
              <option value="Recommendation letter help">Recommendation letter help</option>
              <option value="University shortlisting">University shortlisting</option>
              <option value="Scholarship application review">Scholarship application review</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Host Country Abroad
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
              <option value="Switzerland">Switzerland</option>
              <option value="Singapore">Singapore</option>
              <option value="Netherlands">Netherlands</option>
              <option value="Australia">Australia</option>
              <option value="Turkey">Turkey</option>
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
        </div>

        <div className="bg-forest-50 border border-forest-200 rounded-lg px-3 py-2 flex items-center gap-2 text-xs text-forest-950">
          <Sparkles className="w-4 h-4 text-forest-800 flex-shrink-0" />
          <span>
            <strong>First Strategy Call Free:</strong> Your initial 1:1 session with any mentor is $0.00 once your connection request is accepted.
          </span>
        </div>

        {(category !== 'All' || country !== 'All' || field !== 'All' || search) && (
          <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-campus-border">
            <span className="tabular-nums">Showing {mentors.length} mentors</span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-forest-900 hover:text-forest-950 font-semibold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingState message="Loading alumni mentors..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMentors} />
      ) : mentors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No mentors match these filters"
          description="Try selecting a broader service category or destination country."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mentors.map((m) => (
            <MentorCard key={m.id} mentor={m} />
          ))}
        </div>
      )}
    </div>
  );
}
