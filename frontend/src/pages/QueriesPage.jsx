import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, Send, RefreshCw, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

const CATEGORIES = [
  'Service Quality',
  'Session Issue',
  'Refund Dispute',
  'Verification Concern',
  'Other',
];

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
      toast.info('Large file attached by reference name; for previews under 400KB it embeds directly.');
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

  const statusBadge = (status) => {
    const map = {
      open: 'bg-amber-50 text-amber-800 border-amber-200',
      under_review: 'bg-slate-100 text-slate-800 border-slate-300',
      mentor_responded: 'bg-forest-50 text-forest-900 border-forest-200',
      upheld: 'bg-red-50 text-red-800 border-red-200',
      dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
      resolved: 'bg-forest-50 text-forest-900 border-forest-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={ShieldAlert}
        title="Raise a Query & Dispute Resolution"
        subtitle="Report booking issues, request a simulated refund, or track moderator review status"
        action={
          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:bg-campus-subtle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {/* Submit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-base font-semibold text-slate-900">Submit a New Query</h2>
          {(form.booking_id || form.live_session_id) && (
            <div className="flex items-center gap-2 text-[11px] bg-forest-50 text-forest-900 border border-forest-200 px-2.5 py-1 rounded-lg">
              <span>
                Linked to {form.booking_id ? `Booking #${form.booking_id}` : `Live Session #${form.live_session_id}`}
              </span>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, booking_id: '', live_session_id: '' }))}
                className="underline font-semibold"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border bg-campus-subtle outline-none focus:border-forest-800"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Related Mentor (optional)
            </label>
            <select
              value={form.target_mentor_id}
              onChange={(e) => setForm({ ...form, target_mentor_id: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border bg-campus-subtle outline-none focus:border-forest-800"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject / Reason <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g., Delayed SOP delivery or missed session"
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Evidence Link or File Upload (optional)
            </label>
            <div className="space-y-1.5">
              <input
                type="text"
                value={form.evidence_url}
                onChange={(e) => setForm({ ...form, evidence_url: e.target.value })}
                placeholder="https://drive.google.com/... or attach file below"
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
              />
              <input
                type="file"
                accept="image/*,.pdf,.txt,.doc,.docx"
                onChange={handleEvidenceFile}
                className="block w-full text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border file:border-campus-border file:text-[11px] file:font-semibold file:bg-campus-subtle file:text-slate-700 hover:file:bg-campus-muted"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Detailed Explanation <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe dates, booking context, and desired resolution..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none resize-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting...' : 'Submit Query'}</span>
          </button>
        </div>
      </form>

      {/* Query Timeline History */}
      {loading ? (
        <LoadingState message="Loading query history..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : queries.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No Queries Raised"
          description="Any booking or mentorship disputes you raise will track here with mentor and admin updates."
        />
      ) : (
        <div className="space-y-3">
          {queries.map((q) => (
            <div key={q.id} className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-campus-border">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-campus-subtle border border-campus-border text-slate-700">
                    {q.category}
                  </span>
                  <h3 className="font-serif font-semibold text-sm text-slate-900 mt-1">{q.reason}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                    {q.target_mentor && <span>Against mentor: {q.target_mentor.name}</span>}
                    {q.booking_id && <span>· Booking #{q.booking_id}</span>}
                    {q.live_session_id && <span>· Live Session #{q.live_session_id}</span>}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${statusBadge(
                    q.status
                  )}`}
                >
                  {q.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{q.description}</p>

              {q.evidence_url && (
                <a
                  href={q.evidence_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest-900 hover:underline"
                >
                  <span>View Attached Evidence</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              {/* Timeline */}
              <div className="bg-campus-canvas border border-campus-border rounded-lg p-3 space-y-2 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Dispute Status Timeline
                </p>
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
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                        step.active
                          ? 'bg-forest-50 text-forest-900 border-forest-200 font-semibold'
                          : 'bg-white text-slate-400 border-campus-border'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{step.label}</span>
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-slate-600">
                  Opened {new Date(q.created_at).toLocaleString()}
                  {q.resolved_at ? ` · Closed ${new Date(q.resolved_at).toLocaleString()}` : ''}
                </div>
                {q.mentor_response && (
                  <div className="p-2.5 bg-white border border-campus-border rounded text-xs text-slate-700">
                    <strong>Mentor Response:</strong> {q.mentor_response}
                  </div>
                )}
                {q.admin_notes && (
                  <div className="p-2.5 bg-white border border-campus-border rounded text-xs text-slate-700">
                    <strong>Admin Resolution Note:</strong> {q.admin_notes}
                  </div>
                )}
                {q.refund_issued && (
                  <div className="p-2 bg-forest-50 border border-forest-200 rounded text-xs font-semibold text-forest-900 tabular-nums">
                    Simulated Refund Issued: ${Number(q.refund_amount || 0).toFixed(2)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
