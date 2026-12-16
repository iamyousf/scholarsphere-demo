import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, RefreshCw, Video, Users, Layers, Briefcase, ShieldAlert, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import JoinCallModal from '../components/JoinCallModal';
import { Panel, DemoBadge, LoadingState, ErrorState, EmptyState, StatTile } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
import api from '../services/api';

const QUERY_STATUS = {
  open: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
  under_review: 'border-m-line-strong bg-m-raised text-m-ink',
  mentor_responded: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  upheld: 'border-m-coral/50 bg-m-coral/10 text-m-coral',
  dismissed: 'border-m-line bg-m-raised text-m-muted',
  resolved: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
};

export default function MentorDashboardPage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('sessions');
  const [sessions, setSessions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [connections, setConnections] = useState([]);
  const [queries, setQueries] = useState([]);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCallSession, setSelectedCallSession] = useState(null);

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [newService, setNewService] = useState({
    title: '',
    category: 'SOP Review',
    price: '35',
    delivery_time_days: '3',
    description: '',
  });
  const [addingService, setAddingService] = useState(false);

  const fetchMentorData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sessionsRes, bookingsRes, connectionsRes, queriesRes] = await Promise.all([
        api.get('/live-sessions/mentor-view'),
        api.get('/bookings/mentor-view'),
        api.get('/connections/mentor-view').catch(() => ({ data: [] })),
        api.get('/queries/mentor-view').catch(() => ({ data: [] })),
      ]);
      setSessions(sessionsRes.data || []);
      setBookings(bookingsRes.data || []);
      setConnections(connectionsRes.data || []);
      setQueries(queriesRes.data || []);
    } catch (e) {
      console.error('Failed to load mentor dashboard:', e);
      setError(e.response?.data?.error || 'Failed to load mentor portal data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentorData();
  }, []);

  const handleSessionAction = async (sessionId, action) => {
    try {
      await api.post(`/live-sessions/${sessionId}/${action}`);
      toast.success(`Session ${action === 'approve' ? 'confirmed' : 'declined'}.`);
      fetchMentorData();
    } catch (e) {
      console.error(`Failed to ${action} session:`, e);
      toast.error(e.response?.data?.error || `Failed to ${action} session.`);
    }
  };

  const handleConnectionAction = async (connId, action) => {
    try {
      await api.post(`/connections/${connId}/respond`, { action });
      toast.success(`Connection request ${action}.`);
      fetchMentorData();
    } catch (e) {
      console.error(`Failed to ${action} connection:`, e);
      toast.error(e.response?.data?.error || 'Failed to update connection.');
    }
  };

  const handleSaveNotes = async (sessionId) => {
    setSavingNote(true);
    try {
      await api.post(`/live-sessions/${sessionId}/notes`, { meeting_note: noteText });
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, meeting_note: noteText, status: 'completed' } : s))
      );
      setEditingNoteId(null);
      setNoteText('');
      toast.success('Meeting debrief saved and session marked completed.');
    } catch (e) {
      console.error('Failed to save notes:', e);
      toast.error(e.response?.data?.error || 'Failed to save meeting notes.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleRespondQuery = async (queryId) => {
    const responseText = (replyDrafts[queryId] || '').trim();
    if (responseText.length < 5) {
      toast.info('Please write at least 5 characters in your response.');
      return;
    }
    try {
      await api.post(`/queries/${queryId}/mentor-respond`, { mentor_response: responseText });
      toast.success('Your response was submitted to the student and moderator.');
      fetchMentorData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to submit response.');
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(`Booking marked as ${status.replace('_', ' ')}.`);
      fetchMentorData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to update booking status.');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setAddingService(true);
    try {
      await api.post('/mentors/services', newService);
      toast.success('Service package added to your public profile.');
      setNewService({ title: '', category: 'SOP Review', price: '35', delivery_time_days: '3', description: '' });
      if (refreshUser) await refreshUser();
      fetchMentorData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create service.');
    } finally {
      setAddingService(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    try {
      await api.delete(`/mentors/services/${serviceId}`);
      toast.success('Service package removed.');
      if (refreshUser) await refreshUser();
      fetchMentorData();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to delete service.');
    }
  };

  const mentorProfile = user?.mentor_profile;
  const isDemo = user?.email?.endsWith('@demo.com') || user?.is_demo;

  return (
    <div className="space-y-5">
      <Panel className="space-y-4">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <Avatar src={user?.avatar_url} name={user?.name} size={56} ring />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-medium text-m-ink">{user?.name}</h1>
                <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-m-teal">
                  Mentor Portal
                </span>
                {isDemo && <DemoBadge />}
              </div>
              <p className="mt-0.5 text-xs font-semibold text-m-teal">
                {mentorProfile?.scholarship_they_hold}
              </p>
              <p className="text-[11px] text-m-muted">
                {mentorProfile?.current_university} · {mentorProfile?.country}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button to={`/mentors/${user?.id}`} variant="outline" size="sm">
              Preview Public Profile
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={fetchMentorData} aria-label="Refresh mentor portal">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-m-line pt-4 sm:grid-cols-4">
          <StatTile label="Live Sessions" value={sessions.length} />
          <StatTile label="Async Bookings" value={bookings.length} />
          <StatTile
            label="Rating"
            tone="text-m-gold"
            value={
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-m-gold text-m-gold" aria-hidden />
                {Number(mentorProfile?.rating || 5.0).toFixed(1)}
              </span>
            }
          />
          <StatTile label="Response Time" value={`${mentorProfile?.response_time_hours || 24}h`} />
        </div>
      </Panel>

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'sessions', label: 'Live Sessions', count: sessions.length },
          {
            id: 'connections',
            label: 'Connection Requests',
            count: connections.filter((c) => c.status === 'pending').length,
          },
          { id: 'bookings', label: 'Service Bookings', count: bookings.length },
          { id: 'services', label: 'My Services' },
          { id: 'queries', label: 'Queries & Disputes', count: queries.length },
        ]}
      />

      {loading ? (
        <LoadingState message="Loading mentor workspace…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMentorData} />
      ) : activeTab === 'sessions' ? (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No live call requests yet"
              description="Student requests for 1:1 strategy calls will appear here for approval."
            />
          ) : (
            sessions.map((s) => (
              <Panel key={s.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-medium text-m-ink">{s.title}</h3>
                    <p className="font-data text-[11px] text-m-muted">
                      {new Date(s.scheduled_datetime).toLocaleString()} · {s.duration_minutes} mins
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 font-data text-[10px] font-semibold text-m-teal">
                      {s.is_free_first_session ? 'First Session Free' : `Paid ($${s.price})`}
                    </span>
                    <span className="rounded-full border border-m-line bg-m-raised px-2 py-0.5 text-[10px] font-semibold capitalize text-m-body">
                      {s.status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-m-line pt-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={s.student?.avatar_url} name={s.student?.name} size={32} />
                    <div>
                      <p className="text-xs font-semibold text-m-ink">{s.student?.name}</p>
                      <p className="text-[10px] text-m-muted">
                        {s.student?.university} · GPA: <span className="font-data">{s.student?.gpa || 'N/A'}</span> ·{' '}
                        {s.student?.field_of_study}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/queries?live_session_id=${s.id}`}
                      className="m-focus rounded-lg border border-m-line bg-m-raised px-2.5 py-1.5 text-xs font-semibold text-m-ink transition-colors hover:border-m-line-strong"
                    >
                      Raise a Query
                    </Link>
                    {s.status === 'requested' && (
                      <>
                        <Button type="button" size="sm" onClick={() => handleSessionAction(s.id, 'approve')}>
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => handleSessionAction(s.id, 'decline')}
                        >
                          Decline
                        </Button>
                      </>
                    )}
                    {s.status === 'confirmed' && (
                      <Button type="button" size="sm" onClick={() => setSelectedCallSession(s)}>
                        Start Call Preview
                      </Button>
                    )}
                    {(s.status === 'completed' || s.status === 'confirmed') && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditingNoteId(s.id);
                          setNoteText(s.meeting_note || '');
                        }}
                      >
                        {s.meeting_note ? 'Edit Notes' : 'Add Notes'}
                      </Button>
                    )}
                  </div>
                </div>

                {editingNoteId === s.id ? (
                  <div className="space-y-2 rounded-lg border border-m-line bg-m-raised/50 p-3">
                    <label className="block text-[11px] font-semibold text-m-ink">
                      Debrief Notes &amp; Action Items for {s.student?.name}
                    </label>
                    <textarea
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Summarize target programs, SOP pointers, and next steps..."
                      className="m-input text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSaveNotes(s.id)}
                        disabled={savingNote}
                      >
                        {savingNote ? 'Saving…' : 'Save Notes'}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setEditingNoteId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : s.meeting_note ? (
                  <div className="rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs text-m-body">
                    <span className="text-[11px] font-semibold text-m-ink">Saved Debrief: </span>
                    <span>{s.meeting_note}</span>
                  </div>
                ) : null}
              </Panel>
            ))
          )}
        </div>
      ) : activeTab === 'connections' ? (
        <div className="space-y-3">
          {connections.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No connection requests yet"
              description="Students requesting to connect with you before booking a call will appear here."
            />
          ) : (
            connections.map((c) => (
              <Panel key={c.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar src={c.student?.avatar_url} name={c.student?.name} size={40} />
                    <div>
                      <Link
                        to={`/students/${c.student?.id}`}
                        className="m-focus text-xs font-semibold text-m-ink hover:text-m-teal hover:underline"
                      >
                        {c.student?.name}
                      </Link>
                      <p className="text-[11px] text-m-muted">
                        {c.student?.headline || c.student?.university}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === 'accepted' && (
                      <Link
                        to={`/messages?partner=${c.student?.id}`}
                        className="m-focus text-[11px] font-semibold text-m-teal hover:underline"
                      >
                        Message
                      </Link>
                    )}
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        c.status === 'pending'
                          ? 'border-m-gold/50 bg-m-gold/10 text-m-gold'
                          : c.status === 'accepted'
                          ? 'border-m-teal/50 bg-m-teal/10 text-m-teal'
                          : 'border-m-coral/50 bg-m-coral/10 text-m-coral'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                </div>
                {c.message && (
                  <div className="rounded-lg border border-m-line bg-m-raised/50 p-2.5 text-xs text-m-body">
                    “{c.message}”
                  </div>
                )}
                {c.status === 'pending' && (
                  <div className="flex items-center gap-2 border-t border-m-line pt-2.5">
                    <Button type="button" size="sm" onClick={() => handleConnectionAction(c.id, 'accepted')}>
                      Accept
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleConnectionAction(c.id, 'declined')}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </Panel>
            ))
          )}
        </div>
      ) : activeTab === 'bookings' ? (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No service bookings yet"
              description="Student bookings for your SOP reviews and guidance services will appear here."
            />
          ) : (
            bookings.map((b) => (
              <Panel key={b.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="rounded border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-teal">
                      {b.category}
                    </span>
                    <h3 className="mt-1 font-display text-sm font-medium text-m-ink">{b.service_title}</h3>
                  </div>
                  <span className="rounded border border-m-teal/40 bg-m-teal/10 px-2.5 py-0.5 font-data text-xs font-semibold text-m-teal">
                    Paid: ${parseFloat(b.amount_paid).toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 border-t border-m-line pt-2 text-xs">
                  <Avatar src={b.student?.avatar_url} name={b.student?.name} size={28} />
                  <div>
                    <span className="font-semibold text-m-ink">{b.student?.name}</span>
                    <span className="ml-1.5 text-m-muted">({b.student?.university})</span>
                  </div>
                </div>

                {b.notes && (
                  <div className="rounded border border-m-line bg-m-raised/50 p-2.5 text-xs text-m-body">
                    <strong className="text-m-ink">Student Notes:</strong> {b.notes}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-m-line pt-2.5 text-xs">
                  <span className="text-[11px] capitalize text-m-muted">
                    Status: <strong className="text-m-ink">{String(b.status || 'confirmed').replace('_', ' ')}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/queries?booking_id=${b.id}`}
                      className="m-focus rounded-lg border border-m-line bg-m-raised px-2.5 py-1 font-semibold text-m-ink transition-colors hover:border-m-line-strong"
                    >
                      Raise a Query
                    </Link>
                    {b.status !== 'completed' && (
                      <Button type="button" size="sm" onClick={() => handleBookingStatus(b.id, 'completed')}>
                        Mark Delivered
                      </Button>
                    )}
                  </div>
                </div>
              </Panel>
            ))
          )}
        </div>
      ) : activeTab === 'queries' ? (
        <div className="space-y-3">
          {queries.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title="No student queries targeting you"
              description="Any booking disputes or clarification queries raised by students will appear here for your response."
            />
          ) : (
            queries.map((q) => (
              <Panel key={q.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-m-line pb-2.5">
                  <div>
                    <span className="rounded border border-m-line bg-m-raised px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-body">
                      {q.category}
                    </span>
                    <h3 className="mt-1 font-display text-sm font-medium text-m-ink">{q.reason}</h3>
                    <p className="text-[11px] text-m-muted">
                      From{' '}
                      <Link
                        to={`/students/${q.reporter?.id}`}
                        className="m-focus font-semibold text-m-teal hover:underline"
                      >
                        {q.reporter?.name}
                      </Link>
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      QUERY_STATUS[q.status] || QUERY_STATUS.under_review
                    }`}
                  >
                    {q.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-m-body">{q.description}</p>

                {q.mentor_response ? (
                  <div className="rounded-lg border border-m-teal/40 bg-m-teal/10 p-3 text-xs text-m-teal">
                    <strong>Your Response:</strong> {q.mentor_response}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 border-t border-m-line pt-2.5 sm:flex-row">
                    <input
                      type="text"
                      value={replyDrafts[q.id] || ''}
                      onChange={(e) => setReplyDrafts({ ...replyDrafts, [q.id]: e.target.value })}
                      placeholder="Write your official response for the student and moderator..."
                      className="m-input h-9 flex-1 text-xs"
                    />
                    <Button type="button" size="sm" onClick={() => handleRespondQuery(q.id)}>
                      <Send className="h-3.5 w-3.5" aria-hidden />
                      <span>Submit Reply</span>
                    </Button>
                  </div>
                )}
              </Panel>
            ))
          )}
        </div>
      ) : (
        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-m-teal" aria-hidden />
              <h3 className="font-display text-sm font-medium text-m-ink">Active mentorship services</h3>
            </div>
            <span className="text-xs text-m-muted">Fixed-rate packages</span>
          </div>

          <form
            onSubmit={handleAddService}
            className="space-y-3 rounded-xl border border-m-line bg-m-raised/50 p-4 text-xs"
          >
            <p className="font-semibold text-m-ink">Add a New Service Package</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                required
                value={newService.title}
                onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                placeholder="e.g., Full DAAD SOP Critique"
                className="m-input h-9 text-xs sm:col-span-2"
              />
              <select
                value={newService.category}
                onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                className="m-input h-9 py-0 text-xs"
              >
                <option value="SOP Review">SOP Review</option>
                <option value="Mock Interview">Mock Interview</option>
                <option value="Visa Guidance">Visa Guidance</option>
                <option value="Full Strategy">Full Strategy</option>
              </select>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  required
                  min="5"
                  value={newService.price}
                  onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                  placeholder="$ Price"
                  className="m-input h-9 w-1/2 px-2 font-data text-xs"
                />
                <input
                  type="number"
                  required
                  min="1"
                  value={newService.delivery_time_days}
                  onChange={(e) => setNewService({ ...newService, delivery_time_days: e.target.value })}
                  placeholder="Days"
                  className="m-input h-9 w-1/2 px-2 font-data text-xs"
                />
              </div>
            </div>
            <textarea
              rows={2}
              required
              value={newService.description}
              onChange={(e) => setNewService({ ...newService, description: e.target.value })}
              placeholder="Describe deliverables and turnaround..."
              className="m-input text-xs resize-none"
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={addingService}>
                {addingService ? 'Adding…' : 'Add Service'}
              </Button>
            </div>
          </form>

          <div className="space-y-3">
            {(mentorProfile?.services || []).length === 0 ? (
              <p className="text-xs text-m-muted">Your services are visible on your public mentor profile.</p>
            ) : (
              mentorProfile.services.map((srv, idx) => (
                <div
                  key={srv.id || idx}
                  className="flex items-center justify-between gap-3 rounded-xl border border-m-line bg-m-raised/40 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-teal">
                        {srv.category}
                      </span>
                      <span className="font-data text-[11px] text-m-muted">
                        {srv.delivery_time_days} days delivery
                      </span>
                    </div>
                    <h4 className="mt-1 text-xs font-semibold text-m-ink">{srv.title}</h4>
                    <p className="mt-0.5 text-[11px] text-m-body">{srv.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-data text-base font-bold text-m-ink">${srv.price}</span>
                    {srv.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        className="m-focus text-[11px] font-semibold text-m-coral hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Panel>
      )}

      <JoinCallModal
        isOpen={!!selectedCallSession}
        onClose={() => setSelectedCallSession(null)}
        session={selectedCallSession}
      />
    </div>
  );
}
