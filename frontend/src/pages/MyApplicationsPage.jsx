import React, { useState, useEffect } from 'react';
import { Calendar, FileText } from 'lucide-react';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar } from '../components/meridian';
import api from '../services/api';

const STATUS_STYLE = {
  accepted: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  rejected: 'border-m-coral/50 bg-m-coral/10 text-m-coral',
  pending: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApps = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/service-requests/my-applications');
      setApplications(res.data || []);
    } catch (err) {
      console.error('Failed to fetch apps', err);
      setError(err.response?.data?.error || 'Failed to load your proposals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={FileText}
        eyebrow="Reverse marketplace"
        title="My submitted proposals"
        subtitle="Track student service requests you have applied to."
      />

      {loading ? (
        <LoadingState message="Loading your proposals…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchApps} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No proposals submitted yet"
          description="Browse open student requests to offer SOP reviews, interview prep, or application advice."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {applications.map((app) => (
            <Panel key={app.id} className="flex flex-col justify-between p-0 overflow-hidden">
              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                      STATUS_STYLE[app.status] || STATUS_STYLE.pending
                    }`}
                  >
                    {app.status}
                  </span>
                  <span className="inline-flex items-center gap-1 font-data text-[11px] text-m-muted">
                    <Calendar className="h-3 w-3" aria-hidden />
                    {new Date(app.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-base font-medium text-m-ink">{app.request.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-m-teal">{app.request.category}</p>
                </div>

                <div className="rounded-lg border border-m-line bg-m-raised/60 p-3 text-xs leading-relaxed text-m-body">
                  “{app.message}”
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-m-line bg-m-raised/40 px-5 py-3">
                <div className="flex items-center gap-2">
                  <Avatar src={app.request.student.avatar_url} name={app.request.student.name} size={28} />
                  <span className="text-xs font-semibold text-m-ink">{app.request.student.name}</span>
                </div>
                <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2.5 py-1 font-data text-xs font-semibold text-m-teal">
                  ${app.proposed_price}
                </span>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
