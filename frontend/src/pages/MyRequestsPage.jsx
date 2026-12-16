import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ChevronDown, ChevronUp, Check, CheckCircle, Briefcase } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import api from '../services/api';

const STATUS_STYLE = {
  open: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  in_progress: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
  completed: 'border-m-line-strong bg-m-raised text-m-body',
};

export default function MyRequestsPage() {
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

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Briefcase}
        eyebrow="Reverse marketplace"
        title="My service requests"
        subtitle="Review incoming mentor proposals and track custom service progress."
        action={
          <Button to="/post-request" size="sm">
            <Plus className="h-3.5 w-3.5" aria-hidden />
            <span>Post Request</span>
          </Button>
        }
      />

      {loading ? (
        <LoadingState message="Loading your requests…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No service requests posted"
          description="Need tailored help with an application or visa review? Post a request to invite proposals from mentors."
          action={<Button to="/post-request" size="sm">Post Your First Request</Button>}
        />
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Panel key={req.id} className="overflow-hidden p-0">
              <div
                className="cursor-pointer p-4 transition-colors hover:bg-m-raised/40 sm:p-5"
                onClick={() => toggleExpand(req.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-medium text-m-ink">{req.title}</h3>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          STATUS_STYLE[req.status] || STATUS_STYLE.open
                        }`}
                      >
                        {req.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="font-data text-xs text-m-muted">
                      {req.category} · Budget ${req.budget_min}–${req.budget_max} · Due{' '}
                      {new Date(req.deadline).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-data text-xs font-semibold text-m-ink">
                      {req.applications?.length || 0} bids
                    </span>
                    {expandedReq === req.id ? (
                      <ChevronUp className="h-4 w-4 text-m-muted" aria-hidden />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-m-muted" aria-hidden />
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
                    className="m-focus mt-3 inline-flex items-center gap-1 text-xs font-semibold text-m-teal hover:underline"
                  >
                    <CheckCircle className="h-3.5 w-3.5" aria-hidden />
                    <span>Mark as Completed</span>
                  </button>
                )}
              </div>

              {expandedReq === req.id && (
                <div className="border-t border-m-line bg-m-raised/40 p-4 sm:p-5">
                  <h4 className="m-label mb-3 font-data">
                    Mentor Proposals ({req.applications?.length || 0})
                  </h4>
                  {(req.applications || []).length === 0 ? (
                    <p className="text-xs text-m-muted">No mentor proposals submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {req.applications.map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-m-line bg-m-panel p-4 sm:flex-row"
                        >
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2.5">
                              <Avatar src={app.mentor.avatar_url} name={app.mentor.name} size={36} />
                              <div>
                                <Link
                                  to={`/mentors/${app.mentor.id}`}
                                  className="m-focus text-xs font-semibold text-m-ink hover:text-m-teal hover:underline"
                                >
                                  {app.mentor.name}
                                </Link>
                                <p className="text-[11px] text-m-muted">{app.mentor.headline}</p>
                              </div>
                            </div>
                            <div className="rounded-lg border border-m-line bg-m-raised/60 p-3 text-xs leading-relaxed text-m-body">
                              “{app.message}”
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                            <div className="font-data text-base font-bold text-m-teal">${app.proposed_price}</div>
                            {app.status === 'pending' && req.status === 'open' ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleAcceptApp(req.id, app.id)}
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden />
                                <span>Accept Proposal</span>
                              </Button>
                            ) : (
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                  app.status === 'accepted'
                                    ? 'border-m-teal/50 bg-m-teal/10 text-m-teal'
                                    : app.status === 'rejected'
                                    ? 'border-m-coral/50 bg-m-coral/10 text-m-coral'
                                    : 'border-m-line bg-m-raised text-m-muted'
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
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
