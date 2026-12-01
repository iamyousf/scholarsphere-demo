import React, { useEffect, useState } from 'react';
import { Bell, RefreshCw, CheckCheck } from 'lucide-react';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/notifications/mine');
      setNotifications(res.data.notifications || []);
    } catch (e) {
      console.error('Failed to load notifications:', e);
      setError(e.response?.data?.error || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  const markSingleRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Bell}
        title="Notifications"
        subtitle="Session confirmations, connection requests, and marketplace updates"
        action={
          <>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-lg transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              type="button"
              onClick={fetchNotifications}
              className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
              title="Refresh notifications"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
            </button>
          </>
        }
      />

      {loading ? (
        <LoadingState message="Loading notifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotifications} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No Notifications Yet"
          description="You will see updates here when mentors accept connections, confirm live sessions, or apply to requests."
        />
      ) : (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs divide-y divide-campus-border overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markSingleRead(notif.id)}
              className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-campus-subtle/60 transition-colors ${
                !notif.is_read ? 'bg-forest-50/50' : ''
              }`}
            >
              <div
                className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                  !notif.is_read ? 'bg-forest-800' : 'bg-transparent'
                }`}
              />
              <div className="flex-1">
                <p className="text-xs text-slate-800 leading-relaxed font-medium">{notif.message}</p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {new Date(notif.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
