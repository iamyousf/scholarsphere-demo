import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, Award, Star } from 'lucide-react';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState, DemoBadge } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
import api from '../services/api';

const STATUS_CLS = {
  accepted: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  pending: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
  declined: 'border-m-coral/50 bg-m-coral/10 text-m-coral',
};

export default function ConnectionsPage() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const fetchConnections = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/connections/mine');
      setConnections(response.data || []);
    } catch (err) {
      console.error('Failed to fetch connections:', err);
      setError(err.response?.data?.error || 'Failed to load connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const filteredConnections = connections.filter((conn) => {
    if (filter === 'All') return true;
    return conn.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Users}
        eyebrow="Mentorship network"
        title="My mentor connections"
        subtitle="Manage accepted and pending connections with alumni scholars."
      />

      <Tabs
        value={filter}
        onChange={setFilter}
        tabs={[
          { id: 'All', label: 'All', count: connections.length },
          { id: 'Accepted', label: 'Accepted', count: connections.filter((c) => c.status === 'accepted').length },
          { id: 'Pending', label: 'Pending', count: connections.filter((c) => c.status === 'pending').length },
        ]}
      />

      {loading ? (
        <LoadingState message="Loading connections…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchConnections} />
      ) : filteredConnections.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No connections found"
          description={`You do not have any ${filter !== 'All' ? filter.toLowerCase() + ' ' : ''}mentor connections yet.`}
          action={<Button to="/mentors" size="sm">Find Mentors</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredConnections.map((conn) => (
            <Panel key={conn.id} className="flex flex-col justify-between overflow-hidden p-0">
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={conn.mentor.avatar_url} name={conn.mentor.name} size={44} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/mentors/${conn.mentor.id}`}
                          className="m-focus block truncate font-display text-sm font-medium text-m-ink hover:text-m-teal"
                        >
                          {conn.mentor.name}
                        </Link>
                        {conn.mentor.is_demo && <DemoBadge />}
                      </div>
                      <p className="truncate text-[11px] text-m-muted">{conn.mentor.headline}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      STATUS_CLS[conn.status] || STATUS_CLS.pending
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-m-body">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-m-muted" aria-hidden />
                    <span className="truncate">{conn.mentor.current_university}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 shrink-0 text-m-teal" aria-hidden />
                    <span className="truncate">{conn.mentor.scholarship_they_hold}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-m-line bg-m-raised/40 px-4 py-3 text-xs">
                <div className="flex items-center gap-1 font-data text-m-ink">
                  <Star className="h-3.5 w-3.5 fill-m-gold text-m-gold" aria-hidden />
                  <span className="font-semibold">{Number(conn.mentor.rating || 0).toFixed(1)}</span>
                  <span className="text-m-muted">({conn.mentor.total_reviews || 0})</span>
                </div>
                <div className="flex items-center gap-3">
                  {conn.status === 'accepted' && (
                    <Link
                      to={`/messages?partner=${conn.mentor.id}`}
                      className="m-focus font-semibold text-m-body hover:text-m-teal hover:underline"
                    >
                      Message
                    </Link>
                  )}
                  <Link
                    to={`/mentors/${conn.mentor.id}`}
                    className="m-focus font-semibold text-m-teal hover:underline"
                  >
                    {conn.status === 'accepted' ? 'Book Session' : 'View Profile'}
                  </Link>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
