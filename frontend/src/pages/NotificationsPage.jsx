import React, { useEffect, useState } from 'react';
import { Bell, RefreshCw, CheckCheck } from 'lucide-react';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Button } from '../components/meridian';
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
    <div className="space-y-5">
      <PageHeader
        icon={Bell}
        eyebrow="Activity feed"
        title="Notifications"
        subtitle="Session confirmations, connection requests, queries, and marketplace updates."
        action={
          <>
            <Button type="button" variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="h-3.5 w-3.5" aria-hidden />
              <span>Mark all read</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={fetchNotifications} aria-label="Refresh notifications">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
            </Button>
          </>
        }
      />

      {loading ? (
        <LoadingState message="Loading notifications…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotifications} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Updates appear here when mentors accept connections, confirm live sessions, respond to queries, or apply to requests."
        />
      ) : (
        <Panel className="overflow-hidden p-0">
          <ul className="divide-y divide-m-line">
            {notifications.map((notif) => (
              <li key={notif.id}>
                <button
                  type="button"
                  onClick={() => markSingleRead(notif.id)}
                  className={`m-focus flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-m-raised/60 ${
                    !notif.is_read ? 'bg-m-teal/[0.06]' : ''
                  }`}
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      !notif.is_read ? 'bg-m-teal' : 'bg-transparent'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed text-m-ink">{notif.message}</p>
                    <span className="mt-1 block font-data text-[11px] text-m-muted">
                      {new Date(notif.created_at).toLocaleString()}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
