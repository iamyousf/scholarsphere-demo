import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, Send, RefreshCw, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Button } from '../components/meridian';
import api from '../services/api';

const CATEGORIES = [
  'Service Quality',
  'Session Issue',
  'Refund Dispute',
  'Verification Concern',
  'Other',
];

const STATUS_STYLE = {
  open: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
  under_review: 'border-m-line-strong bg-m-raised text-m-ink',
  mentor_responded: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  upheld: 'border-m-coral/50 bg-m-coral/10 text-m-coral',
  dismissed: 'border-m-line bg-m-raised text-m-muted',
  resolved: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
};

export default function QueriesPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [queries, setQueries] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    target_mentor_id: searchParams.get('mentor_id') || '',
    booking_id: searchParams.get('booking_id') || '',
    live_session_id: searchParams.get('live_session_id') || '',
    category: searchParams.get('live_session_id') ? 'Session Issue' : CATEGORIES[0],
    reason: '',
    description: '',
    evidence_url: '',
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [qRes, mRes] = await Promise.all([api.get('/queries/mine'), api.get('/mentors')]);
      setQueries(qRes.data || []);
      setMentors(mRes.data || []);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load queries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/queries', {
        ...form,
        target_mentor_id: form.target_mentor_id || null,
        booking_id: form.booking_id || null,
        live_session_id: form.live_session_id || null,
      });
      toast.success('Query submitted for review. All parties have been notified.');
      setForm({
        target_mentor_id: '',
        booking_id: '',
        live_session_id: '',
        category: CATEGORIES[0],
        reason: '',
        description: '',
        evidence_url: '',
      });
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to submit query.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEvidenceFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 400 * 1024) {
      toast.info('Large file attached by reference name; files under 400KB embed directly.');
      setForm((prev) => ({ ...prev, evidence_url: `attached-file://${file.name}` }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, evidence_url: reader.result }));
        toast.success(`Attached evidence file: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ShieldAlert}
        eyebrow="Trust & support"
        title="Raise a query & dispute resolution"
        subtitle="Report booking or session issues, request a simulated refund, and track moderator review."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={loadData} aria-label="Refresh queries">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      <Panel>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-medium text-m-ink">Submit a new query</h2>
            {(form.booking_id || form.live_session_id) && (
              <div className="flex items-center gap-2 rounded-lg border border-m-teal/40 bg-m-teal/10 px-2.5 py-1 text-[11px] text-m-teal">
                <span>
                  Linked to{' '}
                  {form.booking_id ? `Booking #${form.booking_id}` : `Live Session #${form.live_session_id}`}
                </span>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, booking_id: '', live_session_id: '' }))}
                  className="m-focus font-semibold underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="q-cat" className="mb-1 block text-xs font-semibold text-m-body">
                Category
              </label>
              <select
                id="q-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="m-input h-10 py-0 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="q-mentor" className="mb-1 block text-xs font-semibold text-m-body">
                Related Mentor (optional)
              </label>
              <select
                id="q-mentor"
                value={form.target_mentor_id}
                onChange={(e) => setForm({ ...form, target_mentor_id: e.target.value })}
                className="m-input h-10 py-0 text-xs"
              >
                <option value="">General Platform Support</option>
                {mentors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.scholarship_they_hold})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="q-reason" className="mb-1 block text-xs font-semibold text-m-body">
                Subject / Reason <span className="text-m-coral">*</span>
              </label>
              <input
                id="q-reason"
                type="text"
                required
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="e.g., Delayed SOP delivery or missed session"
                className="m-input h-10 text-xs"
              />
            </div>

            <div>
              <label htmlFor="q-evidence" className="mb-1 block text-xs font-semibold text-m-body">
                Evidence Link or File Upload (optional)
              </label>
              <div className="space-y-1.5">
                <input
                  id="q-evidence"
                  type="text"
                  value={form.evidence_url}
                  onChange={(e) => setForm({ ...form, evidence_url: e.target.value })}
                  placeholder="https://drive.google.com/... or attach file below"
                  className="m-input h-10 text-xs"
                />
                <input
                  aria-label="Upload evidence file"
                  type="file"
                  accept="image/*,.pdf,.txt,.doc,.docx"
                  onChange={handleEvidenceFile}
                  className="block w-full text-[11px] text-m-muted file:mr-2 file:rounded-md file:border file:border-m-line file:bg-m-raised file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-m-ink hover:file:border-m-line-strong"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="q-desc" className="mb-1 block text-xs font-semibold text-m-body">
              Detailed Explanation <span className="text-m-coral">*</span>
            </label>
            <textarea
              id="q-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe dates, booking context, and desired resolution..."
              className="m-input text-xs resize-none"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={submitting}>
              <Send className="h-3.5 w-3.5" aria-hidden />
              <span>{submitting ? 'Submitting…' : 'Submit Query'}</span>
            </Button>
          </div>
        </form>
      </Panel>

      {loading ? (
        <LoadingState message="Loading query history…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : queries.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No queries raised"
          description="Any booking or live session disputes you raise will track here with mentor replies and admin decisions."
        />
      ) : (
        <div className="space-y-3">
          {queries.map((q) => (
            <Panel key={q.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-m-line pb-2.5">
                <div>
                  <span className="rounded border border-m-line bg-m-raised px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-body">
                    {q.category}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-medium text-m-ink">{q.reason}</h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-m-muted">
                    {q.target_mentor && <span>Against mentor: {q.target_mentor.name}</span>}
                    {q.booking_id && <span className="font-data">· Booking #{q.booking_id}</span>}
                    {q.live_session_id && <span className="font-data">· Live Session #{q.live_session_id}</span>}
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    STATUS_STYLE[q.status] || STATUS_STYLE.under_review
                  }`}
                >
                  {q.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-m-body">{q.description}</p>

              {q.evidence_url && (
                <a
                  href={q.evidence_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m-focus inline-flex items-center gap-1 text-xs font-semibold text-m-teal hover:underline"
                >
                  <span>View Attached Evidence</span>
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              )}

              <div className="space-y-2 rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs">
                <p className="m-label">Dispute status timeline</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {[
                    { key: 'submitted', label: '1. Submitted', active: true },
                    {
                      key: 'mentor',
                      label: '2. Mentor Reply / Under Review',
                      active:
                        !!q.mentor_response ||
                        ['under_review', 'mentor_responded', 'upheld', 'dismissed', 'resolved'].includes(q.status),
                    },
                    {
                      key: 'decision',
                      label: `3. Decision (${q.status.replace('_', ' ')})`,
                      active: ['upheld', 'dismissed', 'resolved'].includes(q.status),
                    },
                  ].map((step) => (
                    <span
                      key={step.key}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${
                        step.active
                          ? 'border-m-teal/50 bg-m-teal/10 font-semibold text-m-teal'
                          : 'border-m-line bg-m-panel text-m-muted'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden />
                      <span>{step.label}</span>
                    </span>
                  ))}
                </div>
                <div className="font-data text-[11px] text-m-muted">
                  Opened {new Date(q.created_at).toLocaleString()}
                  {q.resolved_at ? ` · Closed ${new Date(q.resolved_at).toLocaleString()}` : ''}
                </div>
                {q.mentor_response && (
                  <div className="rounded border border-m-line bg-m-panel p-2.5 text-xs text-m-body">
                    <strong className="text-m-ink">Mentor Response:</strong> {q.mentor_response}
                  </div>
                )}
                {q.admin_notes && (
                  <div className="rounded border border-m-line bg-m-panel p-2.5 text-xs text-m-body">
                    <strong className="text-m-ink">Admin Resolution Note:</strong> {q.admin_notes}
                  </div>
                )}
                {q.refund_issued && (
                  <div className="rounded border border-m-teal/40 bg-m-teal/10 p-2 font-data text-xs font-semibold text-m-teal">
                    Simulated Refund Issued: ${Number(q.refund_amount || 0).toFixed(2)}
                  </div>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
