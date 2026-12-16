import React, { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Trash2, CheckCircle2, AlertTriangle, Bot, ExternalLink, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import {
  PageHeader,
  Panel,
  LoadingState,
  ErrorState,
  VerifiedFeedbackBadge,
  DemoBadge,
  StatTile,
} from '../components/ui/Primitives';
import { Button } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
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
      loadAdminData(true);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to update query.');
    }
  };

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/admin/posts/${id}`);
      toast.success('Post removed.');
      loadAdminData(true);
    } catch (e) {
      toast.error('Failed to remove post.');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review removed and mentor rating recalculated.');
      loadAdminData(true);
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
      loadAdminData(true);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to approve proposal.');
    }
  };

  const handleRejectProposal = async (id) => {
    try {
      await api.post(`/admin/scholarship-agent/proposals/${id}/reject`);
      toast.info(`Rejected proposal #${id}. Scholarship left unchanged.`);
      loadAdminData(true);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to reject proposal.');
    }
  };

  if (loading) return <LoadingState message="Loading Admin Moderation Console…" />;
  if (error) return <ErrorState message={error} onRetry={loadAdminData} />;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ShieldCheck}
        eyebrow="Governance console"
        title="Admin moderation & trust dashboard"
        subtitle="Review raised queries, enforce Feedback Verified rules, moderate content, and approve official scholarship updates."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={() => loadAdminData()} aria-label="Refresh admin dashboard">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          </Button>
        }
      />

      {overview && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatTile label="Students" value={overview.students_count} />
          <StatTile label="Mentors" value={overview.mentors_count} />
          <StatTile label="Open Queries" value={overview.open_queries_count} tone="text-m-gold" />
          <StatTile label="Upheld Disputes" value={overview.upheld_complaints_count} tone="text-m-coral" />
          <StatTile label="Non-Demo Reviews" value={overview.real_reviews_count} tone="text-m-teal" />
        </div>
      )}

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'queries', label: 'Raised Queries', count: queries.length },
          { id: 'mentors', label: 'Mentor Trust Audit', count: mentors.length },
          { id: 'moderation', label: 'Posts & Reviews Moderation' },
          {
            id: 'agent',
            label: 'Scholarship Agent',
            count: agentProposals.filter((p) => p.status === 'pending').length,
          },
        ]}
      />

      {activeTab === 'queries' && (
        <div className="space-y-3">
          {queries.map((q) => (
            <Panel key={q.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-m-line pb-2.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-m-line bg-m-raised px-2 py-0.5 text-[10px] font-semibold uppercase text-m-body">
                      {q.category}
                    </span>
                    <span className="text-xs text-m-muted">
                      Reporter: <strong className="text-m-ink">{q.reporter?.name}</strong>
                      {q.target_mentor ? ` · Mentor: ${q.target_mentor.name}` : ''}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-sm font-medium text-m-ink">{q.reason}</h3>
                </div>
                <span className="rounded-full border border-m-line bg-m-raised px-2.5 py-0.5 text-[11px] font-semibold uppercase text-m-ink">
                  {q.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-m-body">{q.description}</p>
              {q.mentor_response && (
                <div className="rounded border border-m-line bg-m-raised/50 p-2.5 text-xs text-m-body">
                  <strong className="text-m-ink">Mentor Response:</strong> {q.mentor_response}
                </div>
              )}

              <div className="space-y-2 border-t border-m-line pt-2.5">
                <input
                  type="text"
                  value={adminNotes[q.id] ?? (q.admin_notes || '')}
                  onChange={(e) => setAdminNotes({ ...adminNotes, [q.id]: e.target.value })}
                  placeholder="Admin moderation note..."
                  className="m-input h-9 text-xs"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleResolveQuery(q.id, 'under_review')}>
                    Mark Under Review
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={() => handleResolveQuery(q.id, 'upheld', true)}>
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                    <span>Uphold Complaint &amp; Issue Refund</span>
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleResolveQuery(q.id, 'dismissed')}>
                    Dismiss
                  </Button>
                  <Button type="button" size="sm" onClick={() => handleResolveQuery(q.id, 'resolved')}>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                    <span>Mark Resolved</span>
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {activeTab === 'mentors' && (
        <div className="space-y-2.5">
          <p className="rounded-lg border border-m-line bg-m-raised/50 px-3.5 py-2 text-[11px] text-m-body">
            “Feedback Verified” requires 5+ non-demo completed-session reviews, 4.3+ average rating, and 0 upheld complaints. It does not prove university enrollment.
          </p>
          <Panel className="overflow-x-auto p-0">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-m-line bg-m-raised/50 text-[11px] uppercase text-m-muted">
                <tr>
                  <th className="px-4 py-3">Mentor</th>
                  <th className="px-4 py-3">University</th>
                  <th className="px-4 py-3">Non-Demo Reviews</th>
                  <th className="px-4 py-3">Upheld Disputes</th>
                  <th className="px-4 py-3">Trust Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-m-line font-data">
                {mentors.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-sans font-semibold text-m-ink">
                      <div className="flex items-center gap-1.5">
                        <span>{m.name}</span>
                        {m.is_demo && <DemoBadge />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-sans text-m-body">{m.current_university}</td>
                    <td className="px-4 py-3 text-m-body">
                      {m.non_demo_reviews_count} ({m.non_demo_average_rating}/5)
                    </td>
                    <td className="px-4 py-3 font-semibold text-m-coral">{m.upheld_complaints_count}</td>
                    <td className="px-4 py-3 font-sans">
                      <VerifiedFeedbackBadge
                        verified={m.feedback_verified}
                        count={m.non_demo_reviews_count}
                        rating={m.non_demo_average_rating}
                        compact={true}
                      />
                      {!m.feedback_verified && <span className="text-[11px] text-m-muted">Not verified yet</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Panel className="space-y-3">
            <h3 className="font-display text-sm font-medium text-m-ink">Recent Community Posts</h3>
            <div className="space-y-2.5">
              {moderation.posts.map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between gap-2 rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-m-ink">{p.user?.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-m-body">{p.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(p.id)}
                    className="m-focus self-start rounded p-1.5 text-m-coral hover:bg-m-coral/10"
                    title="Delete post"
                    aria-label="Delete post"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="space-y-3">
            <h3 className="font-display text-sm font-medium text-m-ink">Recent Reviews</h3>
            <div className="space-y-2.5">
              {moderation.reviews.map((r) => (
                <div
                  key={r.id}
                  className="flex justify-between gap-2 rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-m-ink">
                      {r.student_name} → {r.mentor?.user?.name} (<span className="font-data">{r.rating}/5</span>)
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-m-body">“{r.comment}”</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(r.id)}
                    className="m-focus self-start rounded p-1.5 text-m-coral hover:bg-m-coral/10"
                    title="Delete review"
                    aria-label="Delete review"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {activeTab === 'agent' && (
        <div className="space-y-4">
          <Panel className="space-y-3">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex items-center gap-1.5 font-display text-sm font-medium text-m-ink">
                  <Bot className="h-4 w-4 text-m-teal" aria-hidden />
                  <span>Scholarship Update Agent (Admin-Approved Only)</span>
                </h3>
                <p className="mt-0.5 text-xs text-m-body">
                  Checks official URLs respectfully (honors robots.txt &amp; &gt;=1s rate limit per host), updates{' '}
                  <em>last checked</em>, and proposes before/after diffs. Nothing mutates live scholarships until you
                  click Approve.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select scholarship to check"
                  value={selectedScholarshipId}
                  onChange={(e) => setSelectedScholarshipId(e.target.value)}
                  className="m-input h-9 max-w-[230px] py-0 text-xs"
                >
                  <option value="">Next 4 oldest-checked scholarships</option>
                  {agentScholarships.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.country})
                    </option>
                  ))}
                </select>
                <Button type="button" size="sm" onClick={handleRunAgent} disabled={runningAgent}>
                  {runningAgent ? 'Checking URLs…' : 'Run Source Check'}
                </Button>
              </div>
            </div>
          </Panel>

          <div className="space-y-3">
            {agentProposals.length === 0 ? (
              <Panel className="text-xs text-m-body">
                No agent check logs or pending update proposals yet. Run a source check above to inspect live official portals.
              </Panel>
            ) : (
              agentProposals.map((p) => (
                <Panel key={p.id} className="space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-m-line pb-2.5">
                    <div>
                      <h4 className="font-display text-sm font-medium text-m-ink">
                        {p.scholarship?.title || `Scholarship #${p.scholarship_id}`}
                      </h4>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 font-data text-[11px] text-m-muted">
                        <span>Last checked: {new Date(p.checked_at).toLocaleString()}</span>
                        {p.source_url && p.source_url !== 'Unknown' && (
                          <a
                            href={p.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m-focus inline-flex items-center gap-1 font-sans font-semibold text-m-teal hover:underline"
                          >
                            <span>Official Source</span>
                            <ExternalLink className="h-3 w-3" aria-hidden />
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-m-line bg-m-raised px-2 py-0.5 text-[10px] font-semibold uppercase text-m-body">
                        {p.fetch_status}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          p.status === 'pending'
                            ? 'border-m-gold/50 bg-m-gold/10 text-m-gold'
                            : p.status === 'approved'
                            ? 'border-m-teal/50 bg-m-teal/10 text-m-teal'
                            : 'border-m-line bg-m-raised text-m-muted'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>

                  {p.fetch_error && (
                    <div className="rounded-lg border border-m-coral/40 bg-m-coral/10 p-2.5 text-m-coral">
                      <strong>Source Fetch Notice:</strong> {p.fetch_error}
                    </div>
                  )}

                  {p.diff?.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border border-m-line">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-m-line bg-m-raised/50 text-[10px] uppercase text-m-muted">
                          <tr>
                            <th className="px-3 py-2">Field</th>
                            <th className="px-3 py-2">Current (Before)</th>
                            <th className="px-3 py-2">Proposed (After)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-m-line">
                          {p.diff.map((d, i) => (
                            <tr key={i}>
                              <td className="px-3 py-2 font-semibold text-m-ink">{d.label}</td>
                              <td className="px-3 py-2 text-m-muted">{d.before}</td>
                              <td className="px-3 py-2 font-semibold text-m-teal">{d.after}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {p.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button type="button" variant="secondary" size="sm" onClick={() => handleRejectProposal(p.id)}>
                        <XCircle className="h-3.5 w-3.5" aria-hidden />
                        <span>Reject</span>
                      </Button>
                      <Button type="button" size="sm" onClick={() => handleApproveProposal(p.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        <span>Approve Update</span>
                      </Button>
                    </div>
                  )}
                </Panel>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
