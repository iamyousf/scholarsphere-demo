import React, { useState, useEffect } from 'react';
import { DollarSign, Calendar, FileText } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

const MyApplicationsPage = () => {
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

  const getStatusStyle = (status) => {
    if (status === 'accepted') return 'bg-forest-50 text-forest-900 border-forest-200';
    if (status === 'rejected') return 'bg-red-50 text-red-800 border-red-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={FileText}
        title="My Submitted Proposals"
        subtitle="Track student service requests you have applied to"
      />

      {loading ? (
        <LoadingState message="Loading your proposals..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchApps} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No Proposals Submitted Yet"
          description="Browse open student requests to offer SOP reviews, interview prep, or application advice."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-xl shadow-xs border border-campus-border overflow-hidden flex flex-col justify-between"
            >
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getStatusStyle(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3" />
                    {new Date(app.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-base font-semibold text-slate-900">
                    {app.request.title}
                  </h3>
                  <p className="text-xs font-medium text-forest-900 mt-0.5">{app.request.category}</p>
                </div>

                <div className="bg-campus-canvas rounded-lg p-3 text-xs text-slate-700 border border-campus-border">
                  "{app.message}"
                </div>
              </div>

              <div className="bg-campus-subtle px-5 py-3 border-t border-campus-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={getAvatarUrl(app.request.student)}
                    alt={app.request.student.name}
                    className="w-7 h-7 rounded-full border border-campus-border object-cover bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-800">{app.request.student.name}</span>
                </div>
                <div className="flex items-center text-forest-900 font-bold text-xs bg-forest-50 px-2.5 py-1 rounded-full border border-forest-200 tabular-nums">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>{app.proposed_price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplicationsPage;
