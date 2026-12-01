import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, Award, Star } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

const ConnectionsPage = () => {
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
    <div className="space-y-4">
      <PageHeader
        icon={Users}
        title="My Mentor Connections"
        subtitle="Manage accepted and pending connections with alumni scholars"
      />

      <div className="bg-white rounded-xl border border-campus-border shadow-xs px-4 pt-2 flex items-center gap-4 overflow-x-auto">
        {['All', 'Accepted', 'Pending'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`pb-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              filter === tab
                ? 'border-forest-900 text-forest-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading connections..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchConnections} />
      ) : filteredConnections.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No connections found"
          description={`You do not have any ${filter !== 'All' ? filter.toLowerCase() + ' ' : ''}mentor connections yet.`}
          action={
            <Link
              to="/mentors"
              className="inline-block px-4 py-2 bg-forest-900 text-white text-xs font-semibold rounded-lg hover:bg-forest-950 transition-colors"
            >
              Find Mentors
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredConnections.map((conn) => (
            <div
              key={conn.id}
              className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getAvatarUrl(conn.mentor)}
                      alt={conn.mentor.name}
                      className="w-11 h-11 rounded-full border border-campus-border object-cover bg-campus-subtle flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/mentors/${conn.mentor.id}`}
                        className="font-serif font-semibold text-sm text-slate-900 hover:text-forest-900 hover:underline truncate block"
                      >
                        {conn.mentor.name}
                      </Link>
                      <p className="text-[11px] text-slate-500 truncate">{conn.mentor.headline}</p>
                    </div>
                  </div>
                  <span
                    className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${
                      conn.status === 'accepted'
                        ? 'bg-forest-50 text-forest-900 border-forest-200'
                        : conn.status === 'pending'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{conn.mentor.current_university}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-forest-800 flex-shrink-0" />
                    <span className="truncate">{conn.mentor.scholarship_they_hold}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-campus-subtle border-t border-campus-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-slate-700 tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span className="font-semibold">{Number(conn.mentor.rating || 0).toFixed(1)}</span>
                  <span className="text-slate-500">({conn.mentor.total_reviews || 0})</span>
                </div>
                <div className="flex items-center gap-3">
                  {conn.status === 'accepted' && (
                    <Link
                      to={`/messages?partner=${conn.mentor.id}`}
                      className="font-semibold text-slate-700 hover:text-forest-900 hover:underline"
                    >
                      Message
                    </Link>
                  )}
                  <Link
                    to={`/mentors/${conn.mentor.id}`}
                    className="font-semibold text-forest-900 hover:text-forest-950 hover:underline"
                  >
                    {conn.status === 'accepted' ? 'Book Session' : 'View Profile'}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConnectionsPage;
