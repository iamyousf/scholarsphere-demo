import React, { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Trash2, CheckCircle2, AlertTriangle, Bot, ExternalLink, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  VerifiedFeedbackBadge,
  DemoBadge
} from '../components/ui/Primitives';
import api from '../services/api';

export default function AdminDashboardPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('queries');
  const [overview, setOverview] = useState(null);
  const [queries, setQueries] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [moderation, setModeration] = useState({ posts: [], reviews: [] });
  const [agentProposals, setAgentProposals] = useState([]);
  const [agentScholarships, setAgentScholarships] = useState([]);
  const [selectedScholarshipId, setSelectedScholarshipId] = useState('');
  const [runningAgent, setRunningAgent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adminNotes, setAdminNotes] = useState({});

  const loadAdminData = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [ovRes, qRes, mRes, modRes, agentRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/queries'),
        api.get('/admin/mentors'),
        api.get('/admin/moderation'),
        api.get('/admin/scholarship-agent/proposals'),
      ]);
      setOverview(ovRes.data);
      setQueries(qRes.data || []);
      setMentors(mRes.data || []);
      setModeration(modRes.data || { posts: [], reviews: [] });
      setAgentProposals(agentRes.data?.proposals || []);
      setAgentScholarships(agentRes.data?.scholarships || []);
    } catch (e) {
      if (!silent) setError(e.response?.data?.error || 'Failed to load admin console.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleResolveQuery = async (queryId, status, issueRefund = false) => {
    try {
      await api.post(`/admin/queries/${queryId}/resolve`, {
        status,
        admin_notes: adminNotes[queryId] || `Updated by Admin to ${status}.`,
        issue_refund: issueRefund,
        refund_amount: issueRefund ? 25.0 : 0,
      });
      toast.success(`Query #${queryId} updated to ${status}.`);
      loadAdminData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to update query.');
    }
  };

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/admin/posts/${id}`);
      toast.success('Post removed.');
      loadAdminData();
    } catch (e) {
      toast.error('Failed to remove post.');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review removed and mentor rating recalculated.');
      loadAdminData();
    } catch (e) {
      toast.error('Failed to remove review.');
    }
  };

  const handleRunAgent = async () => {
    setRunningAgent(true);
    try {
      const payload = selectedScholarshipId ? { scholarship_id: parseInt(selectedScholarshipId, 10) } : { limit: 4 };
      const res = await api.post('/admin/scholarship-agent/run', payload);
      toast.success(`Checked ${res.data.checked_count} scholarship URL(s). Review proposals below before approving.`);
      await loadAdminData(true);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to run scholarship update check.');
    } finally {
      setRunningAgent(false);
    }
  };

  const handleApproveProposal = async (id) => {
    try {
      await api.post(`/admin/scholarship-agent/proposals/${id}/approve`);
      toast.success(`Approved proposal #${id}. Live scholarship updated.`);
      loadAdminData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to approve proposal.');
    }
  };

  const handleRejectProposal = async (id) => {
    try {
      await api.post(`/admin/scholarship-agent/proposals/${id}/reject`);
      toast.info(`Rejected proposal #${id}. Scholarship left unchanged.`);
      loadAdminData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to reject proposal.');
    }
  };

  if (loading) return <LoadingState message="Loading Admin Moderation Console..." />;
  if (error) return <ErrorState message={error} onRetry={loadAdminData} />;

  return (
    <div className="space-y-4">
      <PageHeader
        icon={ShieldCheck}
        title="Admin Moderation & Trust Dashboard"
        subtitle="Review raised queries, enforce Feedback Verified status, and moderate community content"
        action={
          <button
            type="button"
            onClick={loadAdminData}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:bg-campus-subtle"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        }
      />

      {/* Overview KPIs */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
          <div className="bg-white rounded-xl border border-campus-border p-3.5">
            <span className="text-[10px] font-bold uppercase text-slate-500">Students</span>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{overview.students_count}</p>
          </div>
          <div className="bg-white rounded-xl border border-campus-border p-3.5">
            <span className="text-[10px] font-bold uppercase text-slate-500">Mentors</span>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{overview.mentors_count}</p>
          </div>
          <div className="bg-white rounded-xl border border-campus-border p-3.5">
            <span className="text-[10px] font-bold uppercase text-slate-500">Open Queries</span>
            <p className="text-xl font-bold text-amber-800 mt-0.5">{overview.open_queries_count}</p>
          </div>
          <div className="bg-white rounded-xl border border-campus-border p-3.5">
            <span className="text-[10px] font-bold uppercase text-slate-500">Upheld Disputes</span>
            <p className="text-xl font-bold text-red-800 mt-0.5">{overview.upheld_complaints_count}</p>
          </div>
          <div className="bg-white rounded-xl border border-campus-border p-3.5">
            <span className="text-[10px] font-bold uppercase text-slate-500">Non-Demo Reviews</span>
            <p className="text-xl font-bold text-forest-900 mt-0.5">{overview.real_reviews_count}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-campus-border p-2 flex flex-wrap gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('queries')}
          className={`px-3 py-1.5 rounded-lg font-semibold ${
            activeTab === 'queries' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Raised Queries ({queries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('mentors')}
          className={`px-3 py-1.5 rounded-lg font-semibold ${
            activeTab === 'mentors' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Mentor Trust Audit ({mentors.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`px-3 py-1.5 rounded-lg font-semibold ${
            activeTab === 'moderation' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Posts & Reviews Moderation
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('agent')}
          className={`px-3 py-1.5 rounded-lg font-semibold ${
            activeTab === 'agent' ? 'bg-forest-900 text-white' : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Scholarship Agent ({agentProposals.filter((p) => p.status === 'pending').length} pending)
        </button>
      </div>

      {activeTab === 'queries' && (
        <div className="space-y-3">
          {queries.map((q) => (
            <div key={q.id} className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-campus-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-campus-subtle border border-campus-border">
                      {q.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      Reporter: <strong>{q.reporter?.name}</strong>
                      {q.target_mentor ? ` · Mentor: ${q.target_mentor.name}` : ''}
                    </span>
                  </div>
                  <h3 className="font-serif font-semibold text-sm text-slate-900 mt-1">{q.reason}</h3>
                </div>
                <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border bg-campus-subtle border-campus-border text-slate-800">
                  {q.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-slate-700">{q.description}</p>
              {q.mentor_response && (
                <div className="bg-campus-subtle p-2.5 rounded border border-campus-border text-xs">
                  <strong>Mentor Response:</strong> {q.mentor_response}
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-campus-border">
                <input
                  type="text"
                  value={adminNotes[q.id] ?? (q.admin_notes || '')}
                  onChange={(e) => setAdminNotes({ ...adminNotes, [q.id]: e.target.value })}
                  placeholder="Admin moderation note..."
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-campus-border outline-none focus:border-forest-800"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleResolveQuery(q.id, 'under_review')}
                    className="px-3 py-1.5 bg-campus-subtle hover:bg-campus-muted border border-campus-border text-slate-800 text-xs font-semibold rounded-lg"
                  >
                    Mark Under Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveQuery(q.id, 'upheld', true)}
                    className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Uphold Complaint & Issue Refund</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveQuery(q.id, 'dismissed')}
                    className="px-3 py-1.5 bg-white hover:bg-campus-subtle border border-campus-border text-slate-700 text-xs font-semibold rounded-lg"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveQuery(q.id, 'resolved')}
                    className="px-3 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'mentors' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-600 bg-campus-subtle border border-campus-border rounded-lg px-3.5 py-2">
            “Feedback Verified” requires 5+ non-demo completed-session reviews, 4.3+ average rating, and 0 upheld complaints. It does not prove university enrollment.
          </p>
          <div className="bg-white rounded-xl border border-campus-border overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-campus-subtle border-b border-campus-border text-[11px] uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Mentor</th>
                <th className="py-3 px-4">University</th>
                <th className="py-3 px-4">Non-Demo Reviews</th>
                <th className="py-3 px-4">Upheld Disputes</th>
                <th className="py-3 px-4">Trust Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-campus-border tabular-nums">
              {mentors.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span>{m.name}</span>
                      {m.is_demo && <DemoBadge />}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{m.current_university}</td>
                  <td className="py-3 px-4 text-slate-700">
                    {m.non_demo_reviews_count} ({m.non_demo_average_rating}/5)
                  </td>
                  <td className="py-3 px-4 font-semibold text-red-700">{m.upheld_complaints_count}</td>
                  <td className="py-3 px-4">
                    <VerifiedFeedbackBadge
                      verified={m.feedback_verified}
                      count={m.non_demo_reviews_count}
                      rating={m.non_demo_average_rating}
                      compact={true}
                    />
                    {!m.feedback_verified && (
                      <span className="text-[11px] text-slate-500">Not verified yet</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {activeTab === 'agent' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-forest-800" />
                  <span>Scholarship Update Agent (Admin-Approved Only)</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Checks official URLs respectfully (honors robots.txt &amp; &gt;=1s rate limit per host), updates <em>last checked</em>, and proposes before/after diffs. Nothing mutates live scholarships until you click Approve.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedScholarshipId}
                  onChange={(e) => setSelectedScholarshipId(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-campus-border bg-campus-subtle outline-none max-w-[230px]"
                >
                  <option value="">Next 4 oldest-checked scholarships</option>
                  {agentScholarships.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.country})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleRunAgent}
                  disabled={runningAgent}
                  className="px-3.5 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                >
                  {runningAgent ? 'Checking URLs...' : 'Run Source Check'}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {agentProposals.length === 0 ? (
              <div className="bg-white rounded-xl border border-campus-border p-5 text-xs text-slate-600">
                No agent check logs or pending update proposals yet. Run a source check above to inspect live official portals.
              </div>
            ) : (
              agentProposals.map((p) => (
                <div key={p.id} className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-campus-border">
                    <div>
                      <h4 className="font-serif font-semibold text-sm text-slate-900">
                        {p.scholarship?.title || `Scholarship #${p.scholarship_id}`}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        <span>Last checked: {new Date(p.checked_at).toLocaleString()}</span>
                        {p.source_url && p.source_url !== 'Unknown' && (
                          <a
                            href={p.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-forest-900 font-semibold hover:underline"
                          >
                            <span>Official Source</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-campus-border bg-campus-subtle text-slate-700">
                        {p.fetch_status}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                          p.status === 'pending'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : p.status === 'approved'
                            ? 'bg-forest-50 text-forest-900 border-forest-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>

                  {p.fetch_error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 text-red-900">
                      <strong>Source Fetch Notice:</strong> {p.fetch_error}
                    </div>
                  )}

                  {p.diff?.length > 0 && (
                    <div className="overflow-x-auto border border-campus-border rounded-lg">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-campus-subtle border-b border-campus-border text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="py-2 px-3">Field</th>
                            <th className="py-2 px-3">Current (Before)</th>
                            <th className="py-2 px-3">Proposed (After)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-campus-border">
                          {p.diff.map((d, i) => (
                            <tr key={i}>
                              <td className="py-2 px-3 font-semibold text-slate-800">{d.label}</td>
                              <td className="py-2 px-3 text-slate-600">{d.before}</td>
                              <td className="py-2 px-3 font-semibold text-forest-900">{d.after}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {p.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleRejectProposal(p.id)}
                        className="px-3 py-1.5 border border-campus-border rounded-lg text-slate-700 font-semibold hover:bg-campus-subtle inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproveProposal(p.id)}
                        className="px-3.5 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold rounded-lg inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Update</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-campus-border p-4 space-y-3">
            <h3 className="font-serif font-semibold text-sm text-slate-900">Recent Community Posts</h3>
            <div className="space-y-2.5">
              {moderation.posts.map((p) => (
                <div key={p.id} className="p-3 rounded-lg border border-campus-border bg-campus-canvas flex justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{p.user?.name}</p>
                    <p className="text-slate-600 line-clamp-2 mt-0.5">{p.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(p.id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded self-start"
                    title="Delete post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-campus-border p-4 space-y-3">
            <h3 className="font-serif font-semibold text-sm text-slate-900">Recent Reviews</h3>
            <div className="space-y-2.5">
              {moderation.reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-lg border border-campus-border bg-campus-canvas flex justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {r.student_name} → {r.mentor?.user?.name} ({r.rating}/5)
                    </p>
                    <p className="text-slate-600 line-clamp-2 mt-0.5">"{r.comment}"</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(r.id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded self-start"
                    title="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
