import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Clock, RefreshCw } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings/mine');
      setBookings(res.data || []);
    } catch (e) {
      console.error('Failed to load bookings:', e);
      setError(e.response?.data?.error || 'Failed to load service bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Layers}
        title="My Service Bookings"
        subtitle="Track SOP reviews, visa guidance packages, and interview preparation"
        action={
          <button
            type="button"
            onClick={fetchBookings}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            title="Refresh bookings"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {loading ? (
        <LoadingState message="Loading your service bookings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchBookings} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No Services Booked Yet"
          description="Need structured feedback on your motivation letter or visa dossier? Browse verified scholar mentors."
          action={
            <Link
              to="/mentors"
              className="inline-block px-4 py-2 bg-forest-900 text-white font-semibold text-xs rounded-lg hover:bg-forest-950 transition-colors"
            >
              Find a Mentor Service
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-campus-border">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                      {booking.category}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {booking.delivery_time_days} days delivery
                    </span>
                  </div>
                  <h3 className="font-serif font-semibold text-slate-900 text-sm mt-1">
                    {booking.title}
                  </h3>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 capitalize">
                    {booking.status}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    Paid: ${parseFloat(booking.amount_paid).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src={getAvatarUrl(booking.mentor)}
                    alt={booking.mentor.name}
                    className="w-9 h-9 rounded-full border border-campus-border bg-campus-subtle object-cover"
                  />
                  <div>
                    <Link
                      to={`/mentors/${booking.mentor.id}`}
                      className="font-semibold text-xs text-slate-900 hover:text-forest-900 hover:underline"
                    >
                      {booking.mentor.name}
                    </Link>
                    <p className="text-[11px] text-slate-500">{booking.mentor.current_university}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {new Date(booking.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <Link
                    to={`/queries?booking_id=${booking.id}&mentor_id=${booking.mentor.id}`}
                    className="px-2.5 py-1 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-slate-800 font-semibold transition-colors"
                  >
                    Raise a Query
                  </Link>
                </div>
              </div>

              {booking.notes && (
                <div className="bg-campus-subtle border border-campus-border rounded-lg p-3 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Instructions: </span>
                  {booking.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
