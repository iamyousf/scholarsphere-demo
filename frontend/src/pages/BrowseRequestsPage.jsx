import React, { useState, useEffect } from 'react';
import { Filter, Clock, DollarSign, CheckCircle, Briefcase } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState, DemoBadge } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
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

export default function BrowseRequestsPage() {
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
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Failed to submit proposal.');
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
    <div className="space-y-5">
      <PageHeader
        icon={Briefcase}
        eyebrow="Reverse marketplace"
        title="Open student service requests"
        subtitle="Review open student requests and submit tailored mentorship proposals."
      />

      <Panel className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Filter className="h-4 w-4 shrink-0 text-m-muted" aria-hidden />
          <select
            aria-label="Filter by category"
            className="m-input h-9 w-full py-0 text-xs sm:w-60"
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

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="whitespace-nowrap text-xs font-semibold text-m-body">Sort by:</span>
          <select
            aria-label="Sort requests"
            className="m-input h-9 w-full py-0 text-xs sm:w-48"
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
      </Panel>

      {loading ? (
        <LoadingState message="Loading open requests…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No open requests found"
          description="Try switching to All Categories to view every active student request."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <Panel key={req.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar src={req.student.avatar_url} name={req.student.name} size={40} />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-semibold text-m-ink">{req.student.name}</h3>
                      {req.student.is_demo && <DemoBadge />}
                    </div>
                    <p className="text-[11px] text-m-muted">{req.student.headline || 'Student'}</p>
                  </div>
                </div>
                <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2.5 py-0.5 text-[10px] font-semibold text-m-teal">
                  {req.category}
                </span>
              </div>

              <div>
                <h2 className="font-display text-base font-medium text-m-ink">{req.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-m-body">{req.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 font-data text-xs text-m-body">
                <div className="inline-flex items-center gap-1 rounded border border-m-teal/40 bg-m-teal/10 px-2.5 py-1 font-semibold text-m-teal">
                  <DollarSign className="h-3.5 w-3.5" aria-hidden />
                  <span>
                    ${req.budget_min} – ${req.budget_max}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 text-m-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  <span>Due {new Date(req.deadline).toLocaleDateString()}</span>
                </div>
                <div className="rounded border border-m-line bg-m-raised px-2.5 py-1 font-medium text-m-body">
                  {req._count?.applications ?? req.applications_count ?? 0} proposals
                </div>
              </div>

              {appliedSet.has(req.id) ? (
                <div className="flex items-center gap-2 rounded-lg border border-m-teal/40 bg-m-teal/10 p-3 text-xs font-semibold text-m-teal">
                  <CheckCircle className="h-4 w-4" aria-hidden />
                  <span>Proposal Submitted</span>
                </div>
              ) : applyingTo === req.id ? (
                <form
                  onSubmit={(e) => handleApplySubmit(e, req.id)}
                  className="space-y-3 rounded-xl border border-m-line bg-m-raised/50 p-4"
                >
                  <h4 className="text-xs font-semibold text-m-ink">Submit Proposal</h4>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-m-body">Proposed Price ($)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="m-input h-9 font-data text-xs"
                        value={applyForm.proposed_price}
                        onChange={(e) => setApplyForm({ ...applyForm, proposed_price: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-m-body">Message to Student</label>
                      <textarea
                        required
                        rows="2"
                        className="m-input text-xs resize-none"
                        placeholder="Describe your relevant scholarship experience and turnaround..."
                        value={applyForm.message}
                        onChange={(e) => setApplyForm({ ...applyForm, message: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setApplyingTo(null)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={applyLoading}>
                      {applyLoading ? 'Submitting…' : 'Submit Proposal'}
                    </Button>
                  </div>
                </form>
              ) : (
                <Button type="button" size="sm" onClick={() => setApplyingTo(req.id)}>
                  Submit Proposal
                </Button>
              )}
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
