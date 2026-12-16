import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Clock, RefreshCw } from 'lucide-react';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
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
    <div className="space-y-5">
      <PageHeader
        icon={Layers}
        eyebrow="Async services"
        title="My service bookings"
        subtitle="Track SOP reviews, visa guidance packages, and interview preparation."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={fetchBookings} aria-label="Refresh bookings">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      {loading ? (
        <LoadingState message="Loading your service bookings…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchBookings} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services booked yet"
          description="Need structured feedback on your motivation letter or visa dossier? Browse alumni scholar mentors."
          action={<Button to="/mentors" size="sm">Find a Mentor Service</Button>}
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <Panel key={booking.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3 border-b border-m-line pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-teal">
                      {booking.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-data text-[11px] text-m-muted">
                      <Clock className="h-3 w-3" aria-hidden />
                      {booking.delivery_time_days} days delivery
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-medium text-m-ink">{booking.title}</h3>
                </div>

                <div className="shrink-0 text-right">
                  <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-m-teal">
                    {booking.status}
                  </span>
                  <p className="mt-1 font-data text-[11px] text-m-muted">
                    Paid: ${parseFloat(booking.amount_paid).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Avatar src={booking.mentor.avatar_url} name={booking.mentor.name} size={36} />
                  <div>
                    <Link
                      to={`/mentors/${booking.mentor.id}`}
                      className="m-focus text-xs font-semibold text-m-ink hover:text-m-teal hover:underline"
                    >
                      {booking.mentor.name}
                    </Link>
                    <p className="text-[11px] text-m-muted">{booking.mentor.current_university}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-m-muted">
                  <span className="font-data">
                    {new Date(booking.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <Link
                    to={`/queries?booking_id=${booking.id}&mentor_id=${booking.mentor.id}`}
                    className="m-focus rounded-lg border border-m-line bg-m-raised px-2.5 py-1 font-semibold text-m-ink transition-colors hover:border-m-line-strong"
                  >
                    Raise a Query
                  </Link>
                </div>
              </div>

              {booking.notes && (
                <div className="rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs text-m-body">
                  <span className="font-semibold text-m-ink">Instructions: </span>
                  {booking.notes}
                </div>
              )}
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
