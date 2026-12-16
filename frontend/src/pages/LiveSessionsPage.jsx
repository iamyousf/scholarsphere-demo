import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Video, RefreshCw, FileText, Sparkles, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import JoinCallModal from '../components/JoinCallModal';
import VideoCallRoom from '../components/VideoCallRoom';
import RecordingPlayerModal from '../components/RecordingPlayerModal';
import { PageHeader, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function LiveSessionsPage() {
  const { isStudent, isMentor } = useAuth();
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedCallSession, setSelectedCallSession] = useState(null);
  const [activeVideoCall, setActiveVideoCall] = useState(null);
  const [selectedRecording, setSelectedRecording] = useState(null);

  const fetchSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = isStudent ? '/live-sessions/mine' : '/live-sessions/mentor-view';
      const res = await api.get(endpoint);
      setSessions(res.data || []);
    } catch (e) {
      console.error('Failed to load live sessions:', e);
      setError(e.response?.data?.error || 'Failed to load live sessions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isStudent && !isMentor) return;
    fetchSessions();
  }, [isStudent, isMentor]);

  const upcomingSessions = sessions.filter((s) => !s.is_past && s.status !== 'completed');
  const pastSessions = sessions.filter((s) => s.is_past || s.status === 'completed');

  if (activeVideoCall) {
    return (
      <VideoCallRoom
        session={activeVideoCall}
        onLeaveCall={async () => {
          try {
            await api.post(`/live-sessions/${activeVideoCall.id}/complete`);
            toast.success('Session completed and recording saved.');
          } catch (e) {
            console.error('Failed to complete session', e);
            toast.error('Session ended, but recording sync failed.');
          }
          setActiveVideoCall(null);
          fetchSessions();
        }}
      />
    );
  }

  const statusBadge = (status) => {
    const map = {
      requested: 'bg-amber-50 text-amber-800 border-amber-200',
      confirmed: 'bg-forest-50 text-forest-900 border-forest-200',
      completed: 'bg-slate-100 text-slate-800 border-slate-200',
      declined: 'bg-red-50 text-red-800 border-red-200',
      cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={Video}
        title="1:1 Live Mentorship Calls"
        subtitle="Scheduled consultations, live room access, debrief notes, and recordings"
        action={
          <button
            type="button"
            onClick={fetchSessions}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:text-forest-900 hover:bg-campus-subtle transition-colors"
            title="Refresh sessions"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs px-4 pt-2 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('upcoming')}
          className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
            activeTab === 'upcoming'
              ? 'border-forest-900 text-forest-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming Calls ({upcomingSessions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('past')}
          className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
            activeTab === 'past'
              ? 'border-forest-900 text-forest-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Past & Recordings ({pastSessions.length})
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading your scheduled sessions..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchSessions} />
      ) : activeTab === 'upcoming' ? (
        upcomingSessions.length === 0 ? (
          <EmptyState
            icon={Video}
            title="No Upcoming Live Calls"
            description="Your first 1:1 session with any new mentor is 100% free once connected."
            action={
              isStudent && (
                <Link
                  to="/mentors"
                  className="inline-block px-4 py-2 bg-forest-900 text-white font-semibold text-xs rounded-lg hover:bg-forest-950 transition-colors"
                >
                  Browse Mentors
                </Link>
              )
            }
          />
        ) : (
          <div className="space-y-3">
            {upcomingSessions.map((session) => {
              const partner = isStudent ? session.mentor : session.student;
              return (
                <div
                  key={session.id}
                  className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-campus-border">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif font-semibold text-slate-900 text-sm">{session.title}</h3>
                        {session.is_free_first_session ? (
                          <span className="text-[10px] bg-forest-50 text-forest-900 border border-forest-200 font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            1st Call Free
                          </span>
                        ) : (
                          <span className="text-[10px] bg-campus-subtle text-slate-700 border border-campus-border font-semibold px-2 py-0.5 rounded-full tabular-nums">
                            Paid (${parseFloat(session.price).toFixed(2)})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {new Date(session.scheduled_datetime).toLocaleString()} · {session.duration_minutes} mins
                      </p>
                    </div>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${statusBadge(
                        session.status
                      )}`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={getAvatarUrl(partner)}
                        alt={partner?.name}
                        className="w-10 h-10 rounded-full border border-campus-border bg-campus-subtle object-cover"
                      />
                      <div>
                        <p className="font-semibold text-xs text-slate-900">{partner?.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {partner?.current_university || partner?.university}
                        </p>
                        {partner?.scholarship_they_hold && (
                          <p className="text-[10px] text-forest-900 font-semibold">
                            {partner.scholarship_they_hold}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/queries?live_session_id=${session.id}${isStudent && partner?.id ? `&mentor_id=${partner.id}` : ''}`}
                        className="px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-slate-700 font-semibold text-xs transition-colors"
                      >
                        Raise a Query
                      </Link>
                      {session.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => setActiveVideoCall(session)}
                          className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Call</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : pastSessions.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No Completed Sessions Yet"
          description="Completed mentorship sessions, debrief notes, and recordings will appear here."
        />
      ) : (
        <div className="space-y-3">
          {pastSessions.map((session) => {
            const partner = isStudent ? session.mentor : session.student;
            const recObj =
              session.recording ||
              (session.recording_url
                ? {
                    video_url: session.recording_url,
                    duration_minutes: session.duration_minutes,
                    created_at: session.scheduled_datetime,
                  }
                : null);

            return (
              <div
                key={session.id}
                className="bg-white rounded-xl border border-campus-border p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-campus-border">
                  <div>
                    <h3 className="font-serif font-semibold text-slate-900 text-sm">{session.title}</h3>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {new Date(session.scheduled_datetime).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {session.duration_minutes} mins
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-campus-subtle text-slate-700 border border-campus-border capitalize">
                    {session.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={getAvatarUrl(partner)}
                      alt={partner?.name}
                      className="w-9 h-9 rounded-full border border-campus-border bg-campus-subtle object-cover"
                    />
                    <div>
                      <p className="font-semibold text-xs text-slate-900">{partner?.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {partner?.current_university || partner?.university}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/queries?live_session_id=${session.id}${isStudent && partner?.id ? `&mentor_id=${partner.id}` : ''}`}
                      className="px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-slate-700 font-semibold text-xs transition-colors"
                    >
                      Raise a Query
                    </Link>
                    {recObj?.video_url && (
                      <button
                        type="button"
                        onClick={() => setSelectedRecording({ session, recording: recObj })}
                        className="px-3 py-1.5 bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Watch Recording</span>
                      </button>
                    )}
                  </div>
                </div>

                {session.meeting_note && (
                  <div className="bg-campus-subtle border border-campus-border rounded-lg p-3 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900 text-[11px]">
                      <FileText className="w-3.5 h-3.5 text-forest-800" />
                      <span>Mentor Debrief & Action Items</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">"{session.meeting_note}"</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <JoinCallModal
        isOpen={!!selectedCallSession}
        onClose={() => setSelectedCallSession(null)}
        session={selectedCallSession}
      />

      {selectedRecording && (
        <RecordingPlayerModal
          isOpen={true}
          onClose={() => setSelectedRecording(null)}
          recording={selectedRecording.recording}
          session={selectedRecording.session}
        />
      )}
    </div>
  );
}
