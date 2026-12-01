import React, { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adminNotes, setAdminNotes] = useState({});

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, qRes, mRes, modRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/queries'),
        api.get('/admin/mentors'),
        api.get('/admin/moderation'),
      ]);
      setOverview(ovRes.data);
      setQueries(qRes.data || []);
      setMentors(mRes.data || []);
      setModeration(modRes.data || { posts: [], reviews: [] });
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load admin console.');
    } finally {
      setLoading(false);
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
