import React, { useState, useEffect } from 'react';
import { Filter, Clock, DollarSign, CheckCircle, Briefcase } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, LoadingState, ErrorState, EmptyState, DemoBadge } from '../components/ui/Primitives';
import api from '../services/api';

const CATEGORIES = [
  'All Categories',
  'SOP review',
  'Visa guidance',
  'Interview prep',
  'Recommendation letter help',
  'University shortlisting',
  'Scholarship application review',
  'IELTS-TOEFL coaching',
  'Other',
];

const BrowseRequestsPage = () => {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [sort, setSort] = useState('Newest');
  const [applyingTo, setApplyingTo] = useState(null);
  const [applyForm, setApplyForm] = useState({ proposed_price: '', message: '' });
  const [applyLoading, setApplyLoading] = useState(false);
  const [appliedSet, setAppliedSet] = useState(new Set());

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/service-requests');
      setRequests(res.data || []);
    } catch (err) {
      console.error('Failed to fetch requests', err);
      setError(err.response?.data?.error || 'Failed to load open student requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApplySubmit = async (e, reqId) => {
    e.preventDefault();
    setApplyLoading(true);
    try {
      await api.post(`/service-requests/${reqId}/apply`, {
        proposed_price: Number(applyForm.proposed_price),
        message: applyForm.message,
      });
      setAppliedSet((prev) => new Set([...prev, reqId]));
      setApplyingTo(null);
      setApplyForm({ proposed_price: '', message: '' });
      toast.success('Proposal submitted to student.');
    } catch (err) {
      toast.error(
        err.response?.data?.error || err.response?.data?.message || 'Failed to submit proposal.'
      );
    } finally {
      setApplyLoading(false);
    }
  };

  const filtered = requests
    .filter((r) => category === 'All Categories' || r.category === category)
    .sort((a, b) => {
      if (sort === 'Budget: High to Low') return b.budget_max - a.budget_max;
      if (sort === 'Budget: Low to High') return a.budget_min - b.budget_min;
      return new Date(b.created_at) - new Date(a.created_at);
    });

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Briefcase}
        title="Open Student Service Requests"
        subtitle="Review open student requests and submit tailored mentorship proposals"
      />

      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            className="bg-campus-subtle border border-campus-border text-slate-800 text-xs font-medium rounded-lg focus:border-forest-800 outline-none w-full sm:w-60 p-2"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">Sort by:</span>
          <select
            className="bg-campus-subtle border border-campus-border text-slate-800 text-xs font-medium rounded-lg focus:border-forest-800 outline-none w-full sm:w-48 p-2"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {['Newest', 'Budget: High to Low', 'Budget: Low to High'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading open requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Open Requests Found"
          description="Try switching to All Categories to view every active student request."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-xl shadow-xs border border-campus-border p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={getAvatarUrl(req.student)}
                    alt={req.student.name}
                    className="w-10 h-10 rounded-full border border-campus-border object-cover bg-campus-subtle"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-semibold text-slate-900">{req.student.name}</h3>
                      {req.student.is_demo && <DemoBadge />}
                    </div>
                    <p className="text-[11px] text-slate-500">{req.student.headline || 'Student'}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-forest-50 text-forest-900 border border-forest-200">
                  {req.category}
                </span>
              </div>

              <div>
                <h2 className="font-serif text-base font-semibold text-slate-900">{req.title}</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{req.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1 tabular-nums">
                <div className="flex items-center gap-1 font-semibold text-forest-900 bg-forest-50 border border-forest-200 px-2.5 py-1 rounded">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>
                    ${req.budget_min} – ${req.budget_max}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Due {new Date(req.deadline).toLocaleDateString()}</span>
                </div>
                <div className="bg-campus-subtle border border-campus-border px-2.5 py-1 rounded text-slate-700 font-medium">
                  {req._count?.applications ?? req.applications_count ?? 0} proposals
                </div>
              </div>

              {appliedSet.has(req.id) ? (
                <div className="flex items-center gap-2 text-forest-900 text-xs font-semibold bg-forest-50 p-3 rounded-lg border border-forest-200">
                  <CheckCircle className="w-4 h-4" />
                  <span>Proposal Submitted</span>
                </div>
              ) : applyingTo === req.id ? (
                <form
                  onSubmit={(e) => handleApplySubmit(e, req.id)}
                  className="bg-campus-subtle p-4 rounded-xl border border-campus-border space-y-3"
                >
                  <h4 className="text-xs font-semibold text-slate-900">Submit Proposal</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Proposed Price ($)
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="w-full px-3 py-2 border border-campus-border rounded-lg text-xs bg-white focus:border-forest-800 outline-none tabular-nums"
                        value={applyForm.proposed_price}
                        onChange={(e) =>
                          setApplyForm({ ...applyForm, proposed_price: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Message to Student
                      </label>
                      <textarea
                        required
                        rows="2"
                        className="w-full px-3 py-2 border border-campus-border rounded-lg text-xs bg-white focus:border-forest-800 outline-none resize-none"
                        placeholder="Describe your relevant scholarship experience and turnaround..."
                        value={applyForm.message}
                        onChange={(e) => setApplyForm({ ...applyForm, message: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setApplyingTo(null)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={applyLoading}
                      className="px-4 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                    >
                      {applyLoading ? 'Submitting...' : 'Submit Proposal'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setApplyingTo(req.id)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-forest-900 hover:bg-forest-950 transition-colors"
                >
                  Submit Proposal
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseRequestsPage;
