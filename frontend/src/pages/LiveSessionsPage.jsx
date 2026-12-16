import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Video, RefreshCw, FileText, Sparkles, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import JoinCallModal from '../components/JoinCallModal';
import VideoCallRoom from '../components/VideoCallRoom';
import RecordingPlayerModal from '../components/RecordingPlayerModal';
import { PageHeader, Panel, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
import api from '../services/api';

const STATUS_STYLE = {
  requested: 'border-m-gold/50 bg-m-gold/10 text-m-gold',
  confirmed: 'border-m-teal/50 bg-m-teal/10 text-m-teal',
  completed: 'border-m-line-strong bg-m-raised text-m-ink',
  declined: 'border-m-coral/50 bg-m-coral/10 text-m-coral',
  cancelled: 'border-m-line bg-m-raised text-m-muted',
};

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

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Video}
        eyebrow="1:1 mentorship"
        title="1:1 live mentorship calls"
        subtitle="Scheduled consultations, live room access, debrief notes, and recordings."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={fetchSessions} aria-label="Refresh sessions">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'upcoming', label: 'Upcoming Calls', count: upcomingSessions.length },
          { id: 'past', label: 'Past & Recordings', count: pastSessions.length },
        ]}
      />

      {loading ? (
        <LoadingState message="Loading your scheduled sessions…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchSessions} />
      ) : activeTab === 'upcoming' ? (
        upcomingSessions.length === 0 ? (
          <EmptyState
            icon={Video}
            title="No upcoming live calls"
            description="Your first 1:1 session with any new mentor is 100% free once connected."
            action={isStudent && <Button to="/mentors" size="sm">Browse Mentors</Button>}
          />
        ) : (
          <div className="space-y-3">
            {upcomingSessions.map((session) => {
              const partner = isStudent ? session.mentor : session.student;
              return (
                <Panel key={session.id} className="space-y-3">
                  <div className="flex flex-col items-start justify-between gap-2 border-b border-m-line pb-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-medium text-m-ink">{session.title}</h3>
                        {session.is_free_first_session ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-m-teal/40 bg-m-teal/10 px-2 py-0.5 text-[10px] font-semibold text-m-teal">
                            <Sparkles className="h-3 w-3" aria-hidden />
                            1st Call Free
                          </span>
                        ) : (
                          <span className="rounded-full border border-m-line bg-m-raised px-2 py-0.5 font-data text-[10px] font-semibold text-m-body">
                            Paid (${parseFloat(session.price).toFixed(2)})
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-data text-xs text-m-muted">
                        {new Date(session.scheduled_datetime).toLocaleString()} · {session.duration_minutes} mins
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_STYLE[session.status] || STATUS_STYLE.cancelled
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={partner?.avatar_url} name={partner?.name} size={40} />
                      <div>
                        <p className="text-xs font-semibold text-m-ink">{partner?.name}</p>
                        <p className="text-[11px] text-m-muted">
                          {partner?.current_university || partner?.university}
                        </p>
                        {partner?.scholarship_they_hold && (
                          <p className="text-[10px] font-semibold text-m-teal">{partner.scholarship_they_hold}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/queries?live_session_id=${session.id}${isStudent && partner?.id ? `&mentor_id=${partner.id}` : ''}`}
                        className="m-focus rounded-lg border border-m-line bg-m-raised px-2.5 py-1.5 text-xs font-semibold text-m-ink transition-colors hover:border-m-line-strong"
                      >
                        Raise a Query
                      </Link>
                      {session.status === 'confirmed' && (
                        <Button type="button" size="sm" onClick={() => setActiveVideoCall(session)}>
                          <Video className="h-3.5 w-3.5" aria-hidden />
                          <span>Join Call</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </Panel>
              );
            })}
          </div>
        )
      ) : pastSessions.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No completed sessions yet"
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
              <Panel key={session.id} className="space-y-3">
                <div className="flex items-center justify-between border-b border-m-line pb-2.5">
                  <div>
                    <h3 className="font-display text-sm font-medium text-m-ink">{session.title}</h3>
                    <p className="font-data text-[11px] text-m-muted">
                      {new Date(session.scheduled_datetime).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {session.duration_minutes} mins
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      STATUS_STYLE[session.status] || STATUS_STYLE.completed
                    }`}
                  >
                    {session.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={partner?.avatar_url} name={partner?.name} size={36} />
                    <div>
                      <p className="text-xs font-semibold text-m-ink">{partner?.name}</p>
                      <p className="text-[11px] text-m-muted">
                        {partner?.current_university || partner?.university}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/queries?live_session_id=${session.id}${isStudent && partner?.id ? `&mentor_id=${partner.id}` : ''}`}
                      className="m-focus rounded-lg border border-m-line bg-m-raised px-2.5 py-1.5 text-xs font-semibold text-m-ink transition-colors hover:border-m-line-strong"
                    >
                      Raise a Query
                    </Link>
                    {recObj?.video_url && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedRecording({ session, recording: recObj })}
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden />
                        <span>Watch Recording</span>
                      </Button>
                    )}
                  </div>
                </div>

                {session.meeting_note && (
                  <div className="space-y-1 rounded-lg border border-m-line bg-m-raised/50 p-3 text-xs text-m-body">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-m-ink">
                      <FileText className="h-3.5 w-3.5 text-m-teal" aria-hidden />
                      <span>Mentor Debrief &amp; Action Items</span>
                    </div>
                    <p className="leading-relaxed">“{session.meeting_note}”</p>
                  </div>
                )}
              </Panel>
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
