import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, RefreshCw, Video, Users, Layers, Briefcase, ShieldAlert, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import JoinCallModal from '../components/JoinCallModal';
import { DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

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
      toast.error(e.response?.data?.error || `Failed to update connection.`);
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
    <div className="space-y-4">
      {/* Mentor Header */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={getAvatarUrl(user)}
              alt={user?.name}
              className="w-14 h-14 rounded-full border border-campus-border bg-campus-subtle object-cover"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif font-semibold text-slate-900 text-lg">{user?.name}</h1>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200">
                  Mentor Portal
                </span>
                {isDemo && <DemoBadge />}
              </div>
              <p className="text-xs text-forest-900 font-semibold mt-0.5">
                {mentorProfile?.scholarship_they_hold}
              </p>
              <p className="text-[11px] text-slate-500">
                {mentorProfile?.current_university} · {mentorProfile?.country}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/mentors/${user?.id}`}
              className="px-3.5 py-2 bg-forest-50 hover:bg-forest-100 text-forest-900 font-semibold text-xs rounded-lg border border-forest-200 transition-colors"
            >
              Preview Public Profile
            </Link>
            <button
              type="button"
              onClick={fetchMentorData}
              className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
              title="Refresh data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-campus-border text-xs tabular-nums">
          <div className="bg-campus-subtle border border-campus-border p-3 rounded-lg">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Live Sessions</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">{sessions.length}</span>
          </div>
          <div className="bg-campus-subtle border border-campus-border p-3 rounded-lg">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Async Bookings</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">{bookings.length}</span>
          </div>
          <div className="bg-campus-subtle border border-campus-border p-3 rounded-lg">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Rating</span>
            <span className="text-lg font-bold text-amber-700 mt-0.5 flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {Number(mentorProfile?.rating || 5.0).toFixed(1)}
            </span>
          </div>
          <div className="bg-campus-subtle border border-campus-border p-3 rounded-lg">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Response Time</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">
              {mentorProfile?.response_time_hours || 24}h
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-2 flex flex-wrap items-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('sessions')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors tabular-nums ${
            activeTab === 'sessions'
              ? 'bg-forest-900 text-white'
              : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Live Sessions ({sessions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('connections')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors tabular-nums ${
            activeTab === 'connections'
              ? 'bg-forest-900 text-white'
              : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Connection Requests ({connections.filter((c) => c.status === 'pending').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors tabular-nums ${
            activeTab === 'bookings'
              ? 'bg-forest-900 text-white'
              : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Service Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'services'
              ? 'bg-forest-900 text-white'
              : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          My Services
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('queries')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors tabular-nums ${
            activeTab === 'queries'
              ? 'bg-forest-900 text-white'
              : 'text-slate-600 hover:bg-campus-subtle'
          }`}
        >
          Queries & Disputes ({queries.length})
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading mentor workspace..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMentorData} />
      ) : activeTab === 'sessions' ? (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No Live Call Requests Yet"
              description="Student requests for 1:1 strategy calls will appear here for approval."
            />
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-campus-border p-4 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif font-semibold text-slate-900 text-sm">{s.title}</h3>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {new Date(s.scheduled_datetime).toLocaleString()} · {s.duration_minutes} mins
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 tabular-nums">
                      {s.is_free_first_session ? 'First Session Free' : `Paid ($${s.price})`}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-campus-subtle text-slate-700 border border-campus-border capitalize">
                      {s.status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-campus-border">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={getAvatarUrl(s.student)}
                      alt={s.student?.name}
                      className="w-8 h-8 rounded-full border border-campus-border bg-campus-subtle object-cover"
                    />
                    <div>
                      <p className="font-semibold text-xs text-slate-900">{s.student?.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {s.student?.university} · GPA: {s.student?.gpa || 'N/A'} · {s.student?.field_of_study}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/queries?live_session_id=${s.id}`}
                      className="px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-slate-700 font-semibold text-xs transition-colors"
                    >
                      Raise a Query
                    </Link>
                    {s.status === 'requested' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSessionAction(s.id, 'approve')}
                          className="px-3 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSessionAction(s.id, 'decline')}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 font-semibold text-xs rounded-lg transition-colors"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {s.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCallSession(s)}
                        className="px-3 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors"
                      >
                        Start Call Preview
                      </button>
                    )}
                    {(s.status === 'completed' || s.status === 'confirmed') && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(s.id);
                          setNoteText(s.meeting_note || '');
                        }}
                        className="px-3 py-1.5 bg-campus-subtle hover:bg-campus-muted text-slate-700 border border-campus-border font-semibold text-xs rounded-lg transition-colors"
                      >
                        {s.meeting_note ? 'Edit Notes' : 'Add Notes'}
                      </button>
                    )}
                  </div>
                </div>

                {editingNoteId === s.id ? (
                  <div className="bg-campus-subtle border border-campus-border p-3 rounded-lg space-y-2">
                    <label className="block text-[11px] font-semibold text-slate-800">
                      Debrief Notes & Action Items for {s.student?.name}
                    </label>
                    <textarea
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Summarize target programs, SOP pointers, and next steps..."
                      className="w-full p-2 text-xs border border-campus-border rounded-lg bg-white focus:outline-none focus:border-forest-800"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveNotes(s.id)}
                        disabled={savingNote}
                        className="px-3 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors"
                      >
                        {savingNote ? 'Saving...' : 'Save Notes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="px-3 py-1.5 text-slate-600 text-xs hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : s.meeting_note ? (
                  <div className="bg-campus-subtle p-3 rounded-lg text-xs text-slate-700 border border-campus-border">
                    <span className="font-semibold text-slate-900 text-[11px]">Saved Debrief: </span>
                    <span>{s.meeting_note}</span>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'connections' ? (
        <div className="space-y-3">
          {connections.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No Connection Requests Yet"
              description="Students requesting to connect with you before booking a call will appear here."
            />
          ) : (
            connections.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-xl border border-campus-border p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={getAvatarUrl(c.student)}
                      alt={c.student?.name}
                      className="w-10 h-10 rounded-full border border-campus-border bg-campus-subtle object-cover"
                    />
                    <div>
                      <Link
                        to={`/students/${c.student?.id}`}
                        className="font-semibold text-slate-900 text-xs hover:text-forest-900 hover:underline"
                      >
                        {c.student?.name}
                      </Link>
                      <p className="text-[11px] text-slate-500">
                        {c.student?.headline || c.student?.university}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === 'accepted' && (
                      <Link
                        to={`/messages?partner=${c.student?.id}`}
                        className="text-[11px] font-semibold text-forest-900 hover:underline"
                      >
                        Message
                      </Link>
                    )}
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                        c.status === 'pending'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : c.status === 'accepted'
                          ? 'bg-forest-50 text-forest-900 border-forest-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                </div>
                {c.message && (
                  <div className="bg-campus-subtle p-2.5 rounded-lg text-xs text-slate-700 border border-campus-border">
                    "{c.message}"
                  </div>
                )}
                {c.status === 'pending' && (
                  <div className="flex items-center gap-2 pt-2 border-t border-campus-border">
                    <button
                      type="button"
                      onClick={() => handleConnectionAction(c.id, 'accepted')}
                      className="px-3.5 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConnectionAction(c.id, 'declined')}
                      className="px-3.5 py-1.5 bg-campus-subtle hover:bg-campus-muted text-slate-700 border border-campus-border font-semibold text-xs rounded-lg transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'bookings' ? (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No Service Bookings Yet"
              description="Student bookings for your SOP reviews and guidance services will appear here."
            />
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-xl border border-campus-border p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                      {b.category}
                    </span>
                    <h3 className="font-serif font-semibold text-sm text-slate-900 mt-1">
                      {b.service_title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-forest-900 bg-forest-50 border border-forest-200 px-2.5 py-0.5 rounded tabular-nums">
                    Paid: ${parseFloat(b.amount_paid).toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pt-2 border-t border-campus-border text-xs">
                  <img
                    src={getAvatarUrl(b.student)}
                    alt={b.student?.name}
                    className="w-7 h-7 rounded-full border border-campus-border bg-campus-subtle object-cover"
                  />
                  <div>
                    <span className="font-semibold text-slate-900">{b.student?.name}</span>
                    <span className="text-slate-500 ml-1.5">({b.student?.university})</span>
                  </div>
                </div>

                {b.notes && (
                  <div className="bg-campus-subtle border border-campus-border p-2.5 rounded text-xs text-slate-700">
                    <strong>Student Notes:</strong> {b.notes}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-campus-border text-xs">
                  <span className="text-[11px] text-slate-500 capitalize">
                    Status: <strong>{String(b.status || 'confirmed').replace('_', ' ')}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/queries?booking_id=${b.id}`}
                      className="px-2.5 py-1 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-slate-700 font-semibold transition-colors"
                    >
                      Raise a Query
                    </Link>
                    {b.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b.id, 'completed')}
                        className="px-3 py-1 bg-forest-900 hover:bg-forest-950 text-white font-semibold rounded-lg transition-colors"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'queries' ? (
        <div className="space-y-3">
          {queries.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Student Queries Targeting You"
              description="Any booking disputes or clarification queries raised by students will appear here for your response."
            />
          ) : (
            queries.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-campus-border">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-campus-subtle border border-campus-border text-slate-700">
                      {q.category}
                    </span>
                    <h3 className="font-serif font-semibold text-sm text-slate-900 mt-1">{q.reason}</h3>
                    <p className="text-[11px] text-slate-500">
                      From{' '}
                      <Link
                        to={`/students/${q.reporter?.id}`}
                        className="font-semibold text-forest-900 hover:underline"
                      >
                        {q.reporter?.name}
                      </Link>
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                    {q.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{q.description}</p>

                {q.mentor_response ? (
                  <div className="bg-forest-50 border border-forest-200 rounded-lg p-3 text-xs text-forest-950">
                    <strong>Your Response:</strong> {q.mentor_response}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-campus-border">
                    <input
                      type="text"
                      value={replyDrafts[q.id] || ''}
                      onChange={(e) => setReplyDrafts({ ...replyDrafts, [q.id]: e.target.value })}
                      placeholder="Write your official response for the student and moderator..."
                      className="flex-1 px-3 py-2 text-xs bg-campus-subtle border border-campus-border rounded-lg focus:bg-white focus:border-forest-800 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRespondQuery(q.id)}
                      className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      Submit Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-campus-border p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-forest-800" />
              <h3 className="font-serif font-semibold text-sm text-slate-900">
                Active Mentorship Services
              </h3>
            </div>
            <span className="text-xs text-slate-500">Fixed-rate packages</span>
          </div>

          <form onSubmit={handleAddService} className="p-4 rounded-xl border border-campus-border bg-campus-canvas space-y-3 text-xs">
            <p className="font-semibold text-slate-900">Add a New Service Package</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={newService.title}
                onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                placeholder="e.g., Full DAAD SOP Critique"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-campus-border bg-white outline-none focus:border-forest-800"
              />
              <select
                value={newService.category}
                onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                className="px-2.5 py-2 rounded-lg border border-campus-border bg-white outline-none"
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
                  className="w-1/2 px-2 py-2 rounded-lg border border-campus-border bg-white outline-none tabular-nums"
                />
                <input
                  type="number"
                  required
                  min="1"
                  value={newService.delivery_time_days}
                  onChange={(e) => setNewService({ ...newService, delivery_time_days: e.target.value })}
                  placeholder="Days"
                  className="w-1/2 px-2 py-2 rounded-lg border border-campus-border bg-white outline-none tabular-nums"
                />
              </div>
            </div>
            <textarea
              rows={2}
              required
              value={newService.description}
              onChange={(e) => setNewService({ ...newService, description: e.target.value })}
              placeholder="Describe deliverables and turnaround..."
              className="w-full px-3 py-2 rounded-lg border border-campus-border bg-white outline-none resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={addingService}
                className="px-4 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold rounded-lg disabled:opacity-50"
              >
                {addingService ? 'Adding...' : 'Add Service'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {(mentorProfile?.services || []).length === 0 ? (
              <p className="text-xs text-slate-500">
                Your services are visible on your public mentor profile.
              </p>
            ) : (
              mentorProfile.services.map((srv, idx) => (
                <div
                  key={srv.id || idx}
                  className="p-4 rounded-xl border border-campus-border bg-campus-canvas flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                        {srv.category}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {srv.delivery_time_days} days delivery
                      </span>
                    </div>
                    <h4 className="font-semibold text-xs text-slate-900 mt-1">{srv.title}</h4>
                    <p className="text-[11px] text-slate-600 mt-0.5">{srv.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-slate-900 tabular-nums">${srv.price}</span>
                    {srv.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        className="text-[11px] text-red-700 hover:underline font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <JoinCallModal
        isOpen={!!selectedCallSession}
        onClose={() => setSelectedCallSession(null)}
        session={selectedCallSession}
      />
    </div>
  );
}
