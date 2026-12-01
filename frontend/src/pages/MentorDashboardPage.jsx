import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, RefreshCw, Video, Users, Layers, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import JoinCallModal from '../components/JoinCallModal';
import { DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function MentorDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('sessions');
  const [sessions, setSessions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCallSession, setSelectedCallSession] = useState(null);

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const fetchMentorData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sessionsRes, bookingsRes, connectionsRes] = await Promise.all([
        api.get('/live-sessions/mentor-view'),
        api.get('/bookings/mentor-view'),
        api.get('/connections/mentor-view').catch(() => ({ data: [] })),
      ]);
      setSessions(sessionsRes.data || []);
      setBookings(bookingsRes.data || []);
      setConnections(connectionsRes.data || []);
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

                  <div className="flex items-center gap-2">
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
                      <h3 className="font-semibold text-slate-900 text-xs">{c.student?.name}</h3>
                      <p className="text-[11px] text-slate-500">
                        {c.student?.headline || c.student?.university}
                      </p>
                    </div>
                  </div>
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

          <div className="space-y-3">
            {(mentorProfile?.services || []).length === 0 ? (
              <p className="text-xs text-slate-500">
                Your services are visible on your public mentor profile.
              </p>
            ) : (
              mentorProfile.services.map((srv, idx) => (
                <div
                  key={idx}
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
                  <span className="text-base font-bold text-slate-900 tabular-nums">${srv.price}</span>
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
