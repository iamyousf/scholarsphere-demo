import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ChevronDown, ChevronUp, Check, CheckCircle, Briefcase } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

const MyRequestsPage = () => {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedReq, setExpandedReq] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/service-requests/mine');
      setRequests(res.data || []);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
      setError(err.response?.data?.error || 'Failed to load your service requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const toggleExpand = (id) => {
    setExpandedReq((prev) => (prev === id ? null : id));
  };

  const handleAcceptApp = async (reqId, appId) => {
    try {
      await api.post(`/service-requests/${reqId}/applications/${appId}/accept`);
      toast.success('Proposal accepted and service booking created.');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Error accepting proposal.');
    }
  };

  const handleMarkComplete = async (reqId) => {
    try {
      await api.post(`/service-requests/${reqId}/complete`);
      toast.success('Request marked as completed.');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Error completing request.');
    }
  };

  const getStatusColor = (status) => {
    if (status === 'completed') return 'bg-slate-100 text-slate-800 border-slate-200';
    if (status === 'in_progress') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-forest-50 text-forest-900 border-forest-200';
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Briefcase}
        title="My Service Requests"
        subtitle="Review incoming mentor proposals and track custom service progress"
        action={
          <Link
            to="/post-request"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-forest-900 hover:bg-forest-950 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post Request</span>
          </Link>
        }
      />

      {loading ? (
        <LoadingState message="Loading your requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Service Requests Posted"
          description="Need tailored help with an application or visa review? Post a request to invite proposals from mentors."
          action={
            <Link
              to="/post-request"
              className="inline-block px-4 py-2 bg-forest-900 text-white text-xs font-semibold rounded-lg hover:bg-forest-950 transition-colors"
            >
              Post Your First Request
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-xl shadow-xs border border-campus-border overflow-hidden"
            >
              <div
                className="p-4 sm:p-5 cursor-pointer hover:bg-campus-subtle/40 transition-colors"
                onClick={() => toggleExpand(req.id)}
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-serif text-base font-semibold text-slate-900">{req.title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase ${getStatusColor(
                          req.status
                        )}`}
                      >
                        {req.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {req.category} · Budget ${req.budget_min}–${req.budget_max} · Due{' '}
                      {new Date(req.deadline).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs font-semibold text-slate-700 tabular-nums">
                      {req.applications?.length || 0} bids
                    </span>
                    {expandedReq === req.id ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </div>

                {req.status === 'in_progress' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkComplete(req.id);
                    }}
                    className="mt-3 text-xs font-semibold text-forest-900 hover:text-forest-950 inline-flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Mark as Completed</span>
                  </button>
                )}
              </div>

              {expandedReq === req.id && (
                <div className="border-t border-campus-border bg-campus-subtle/60 p-4 sm:p-5">
                  <h4 className="font-semibold text-xs text-slate-700 uppercase tracking-wider mb-3 tabular-nums">
                    Mentor Proposals ({req.applications?.length || 0})
                  </h4>
                  {(req.applications || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No mentor proposals submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {req.applications.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white p-4 rounded-xl border border-campus-border flex flex-col sm:flex-row justify-between gap-4"
                        >
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={getAvatarUrl(app.mentor)}
                                alt={app.mentor.name}
                                className="w-9 h-9 rounded-full border border-campus-border object-cover bg-campus-subtle"
                              />
                              <div>
                                <Link
                                  to={`/mentors/${app.mentor.id}`}
                                  className="text-xs font-semibold text-slate-900 hover:text-forest-900 hover:underline"
                                >
                                  {app.mentor.name}
                                </Link>
                                <p className="text-[11px] text-slate-500">{app.mentor.headline}</p>
                              </div>
                            </div>
                            <div className="text-xs text-slate-700 bg-campus-canvas p-3 rounded-lg border border-campus-border">
                              "{app.message}"
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                            <div className="text-base font-bold text-forest-900 tabular-nums">
                              ${app.proposed_price}
                            </div>
                            {app.status === 'pending' && req.status === 'open' ? (
                              <button
                                type="button"
                                onClick={() => handleAcceptApp(req.id, app.id)}
                                className="px-3.5 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1 transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept Proposal</span>
                              </button>
                            ) : (
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border uppercase ${
                                  app.status === 'accepted'
                                    ? 'bg-forest-50 text-forest-900 border-forest-200'
                                    : app.status === 'rejected'
                                    ? 'bg-red-50 text-red-800 border-red-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {app.status}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRequestsPage;
