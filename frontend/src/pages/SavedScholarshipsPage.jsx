import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, RefreshCw } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function SavedScholarshipsPage() {
  const { refreshUser } = useAuth();
  const [savedScholarships, setSavedScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSaved = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/scholarships/saved');
      setSavedScholarships(res.data || []);
    } catch (e) {
      console.error('Failed to load saved scholarships:', e);
      setError(e.response?.data?.error || 'Failed to load saved scholarships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleRemove = (id) => {
    setSavedScholarships((prev) => prev.filter((s) => s.id !== id));
    refreshUser();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Bookmark}
        title={`Saved Scholarships (${savedScholarships.length})`}
        subtitle="Scholarships bookmarked for your upcoming study abroad applications"
        action={
          <button
            type="button"
            onClick={fetchSaved}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            title="Refresh saved list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {loading ? (
        <LoadingState message="Loading saved scholarships..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchSaved} />
      ) : savedScholarships.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Saved Scholarships Yet"
          description="Use the bookmark button on any scholarship card in Recommendations or the Directory to track it here."
          action={
            <Link
              to="/scholarships"
              className="inline-block px-4 py-2 bg-forest-900 text-white font-semibold text-xs rounded-lg hover:bg-forest-950 transition-colors"
            >
              Browse Scholarships
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {savedScholarships.map((s) => (
            <ScholarshipCard
              key={s.id}
              scholarship={{ ...s, is_saved: true }}
              onSaveToggle={(id, isSaved) => {
                if (!isSaved) handleRemove(id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
