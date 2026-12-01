import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  Star,
  MapPin,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Video,
  Layers,
  MessageSquare,
  UserPlus,
  Send,
  Briefcase,
  Award,
  Languages,
  ShieldAlert,
  MessageSquarePlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import FakeCheckoutModal from '../components/FakeCheckoutModal';
import ConnectModal from '../components/ConnectModal';
import {
  DemoBadge,
  VerifiedFeedbackBadge,
  LoadingState,
  ErrorState
} from '../components/ui/Primitives';
import api from '../services/api';

export default function MentorProfilePage() {
  const { id } = useParams();
  const { isStudent, refreshUser } = useAuth();
  const toast = useToast();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [eligibility, setEligibility] = useState({
    is_free_first_session: true,
    price: 0.0,
    previous_sessions_count: 0,
  });

  const [connectionStatus, setConnectionStatus] = useState('none');
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  const [sessionDate, setSessionDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    tomorrow.setHours(16, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  });
  const [duration, setDuration] = useState(30);
  const [bookingLiveSession, setBookingLiveSession] = useState(false);
  const [liveSessionSuccess, setLiveSessionSuccess] = useState(null);

  // Review submission state (Phase 4)
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [checkoutModal, setCheckoutModal] = useState({
    isOpen: false,
    itemTitle: '',
    amount: 0,
    relatedType: 'live_session',
    relatedId: null,
    onSuccessCallback: null,
  });

  const loadMentorData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/mentors/${id}`);
      setMentor(res.data);
      if (res.data?.eligible_sessions?.length > 0) {
        setSelectedSessionId(String(res.data.eligible_sessions[0].id));
      } else {
        setSelectedSessionId('');
      }
      if (res.data?.eligible_sessions?.length > 0) {
        setSelectedSessionId(String(res.data.eligible_sessions[0].id));
      }

      if (isStudent) {
        const [eligRes, connRes] = await Promise.all([
          api.get(`/mentors/${id}/live-sessions/eligibility`),
          api.get(`/connections/status/${id}`),
        ]);
        setEligibility(eligRes.data);
        setConnectionStatus(connRes.data.status || 'none');
      }
    } catch (e) {
      console.error('Failed to load mentor:', e);
      setError(e.response?.data?.error || 'Failed to load mentor profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentorData();
  }, [id, isStudent]);

  const handleBookLiveSession = async (e) => {
    e.preventDefault();
    if (!isStudent) {
      toast.info('Please sign in with a student account to schedule a call.');
      return;
    }

    const isFree = eligibility.is_free_first_session;

    if (isFree) {
      setBookingLiveSession(true);
      try {
        const res = await api.post('/live-sessions', {
          mentor_id: mentor.id,
          scheduled_datetime: sessionDate,
          duration_minutes: duration,
          title: `Free 1:1 Strategy Call (${duration}m)`,
        });

        setLiveSessionSuccess({
          isFree: true,
          title: res.data.session?.title,
          datetime: res.data.session?.scheduled_datetime,
        });
        toast.success('Free 1:1 session requested. Waiting for mentor approval.');
        await refreshUser();
        setEligibility((prev) => ({
          ...prev,
          is_free_first_session: false,
          previous_sessions_count: prev.previous_sessions_count + 1,
        }));
      } catch (err) {
        console.error('Free session booking failed:', err);
        toast.error(err.response?.data?.error || 'Failed to schedule free session.');
      } finally {
        setBookingLiveSession(false);
      }
    } else {
      const price = duration === 60 ? 35.0 : 25.0;

      setCheckoutModal({
        isOpen: true,
        itemTitle: `1:1 Live Mentorship Call (${duration}m) with ${mentor.name}`,
        amount: price,
        relatedType: 'live_session',
        relatedId: mentor.id,
        onSuccessCallback: async (paymentData) => {
          setCheckoutModal((prev) => ({ ...prev, isOpen: false }));
          setBookingLiveSession(true);
          try {
            const res = await api.post('/live-sessions', {
              mentor_id: mentor.id,
              scheduled_datetime: sessionDate,
              duration_minutes: duration,
              title: `1:1 Live Strategy Call (${duration}m)`,
              payment_id: paymentData.payment_id,
            });

            setLiveSessionSuccess({
              isFree: false,
              amount: price,
              title: res.data.session?.title,
              datetime: res.data.session?.scheduled_datetime,
            });
            toast.success('Paid session requested and payment recorded.');
            await refreshUser();
          } catch (err) {
            console.error('Paid session booking failed:', err);
            toast.error(err.response?.data?.error || 'Failed to complete session booking.');
          } finally {
            setBookingLiveSession(false);
          }
        },
      });
    }
  };

  const handleBookService = (service) => {
    if (!isStudent) {
      toast.info('Please sign in with a student account to book services.');
      return;
    }

    setCheckoutModal({
      isOpen: true,
      itemTitle: `${service.title} (${service.category}) by ${mentor.name}`,
      amount: service.price,
      relatedType: 'service_booking',
      relatedId: service.id,
      onSuccessCallback: async (paymentData) => {
        try {
          await api.post('/bookings', {
            service_id: service.id,
            notes: 'Requested from mentor profile page.',
            payment_id: paymentData.payment_id,
          });
          setCheckoutModal((prev) => ({ ...prev, isOpen: false }));
          toast.success(`Booked "${service.title}" successfully.`);
          await refreshUser();
        } catch (err) {
          console.error('Service booking failed:', err);
          toast.error(err.response?.data?.error || 'Failed to book service.');
        }
      },
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await api.post(`/mentors/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
        ...(selectedSessionId ? { session_id: parseInt(selectedSessionId, 10) } : {}),
      });
      toast.success('Thank you! Your verified review has been published.');
      setReviewComment('');
      setReviewRating(5);
      await loadMentorData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingState message="Loading mentor profile..." />;
  if (error || !mentor) {
    return (
      <ErrorState
        message={error || 'The requested mentor profile could not be found.'}
        onRetry={loadMentorData}
      />
    );
  }

  const isDemo = mentor.email?.endsWith('@demo.com') || mentor.is_demo;

  return (
    <div className="space-y-4">
      {/* 1. Academic Profile Hero */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        <div className="h-28 sm:h-36 bg-forest-900 border-b border-forest-950 overflow-hidden">
          {mentor.cover_image_url && (
            <img
              src={mentor.cover_image_url}
              alt={`${mentor.name} university backdrop`}
              className="w-full h-full object-cover opacity-90"
            />
          )}
        </div>

        <div className="px-5 sm:px-6 pb-6 pt-0 relative">
          <div className="-mt-14 sm:-mt-16 mb-3 flex flex-wrap items-end justify-between gap-3">
            <img
              src={getAvatarUrl(mentor)}
              alt={mentor.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white bg-campus-subtle object-cover"
            />

            <div className="flex items-center gap-2 flex-wrap">
              <div className="bg-campus-subtle border border-campus-border px-3 py-1.5 rounded-lg text-right tabular-nums">
                <span className="font-bold text-slate-900 text-xs">{mentor.stats?.connections_count || 0}</span>
                <p className="text-[10px] text-slate-500">Connections</p>
              </div>
              <div className="bg-campus-subtle border border-campus-border px-3 py-1.5 rounded-lg text-right tabular-nums">
                <span className="font-bold text-slate-900 text-xs">{mentor.stats?.completed_sessions_count || 0}</span>
                <p className="text-[10px] text-slate-500">Calls done</p>
              </div>
              <div className="bg-campus-subtle border border-campus-border px-3 py-1.5 rounded-lg text-right tabular-nums">
                <div className="flex items-center gap-1 font-bold text-slate-900 text-xs justify-end">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{Number(mentor.rating).toFixed(1)}</span>
                </div>
                <p className="text-[10px] text-slate-500">{mentor.total_reviews} reviews</p>
              </div>
              <div className="bg-campus-subtle border border-campus-border px-3 py-1.5 rounded-lg text-right tabular-nums">
                <span className="font-bold text-slate-900 text-xs">{mentor.response_time_hours}h</span>
                <p className="text-[10px] text-slate-500">Avg. response</p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 leading-tight">
                {mentor.name}
              </h1>
              {isDemo && <DemoBadge label="Demo Profile" />}
              <span className="text-[11px] bg-forest-50 text-forest-900 font-semibold px-2.5 py-0.5 rounded-full border border-forest-200 inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-forest-800" />
                Verified Scholar
              </span>
              <VerifiedFeedbackBadge
                verified={!!mentor.feedback_verified}
                count={mentor.non_demo_reviews_count || 0}
                rating={mentor.non_demo_average_rating || 0}
              />
            </div>

            <p className="text-sm font-semibold text-forest-900">{mentor.scholarship_they_hold}</p>
            <p className="text-xs text-slate-600">
              {mentor.headline || `${mentor.current_university} · ${mentor.country}`}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {mentor.country}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                {mentor.current_university}
              </span>
              <span>·</span>
              <span className="tabular-nums">{mentor.years_experience_mentoring} yrs mentoring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Connection Bar */}
      {isStudent && (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-700">
            {connectionStatus === 'accepted' ? (
              <span className="flex items-center gap-1.5 text-forest-900 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-forest-800" />
                Connected with {mentor.name} — live sessions and service booking unlocked.
              </span>
            ) : connectionStatus === 'pending' ? (
              <span className="text-amber-800 font-medium">
                Your connection request is pending approval from {mentor.name}.
              </span>
            ) : (
              <span>
                Connect with {mentor.name} first to unlock 1:1 live calls and async service bookings.
              </span>
            )}
          </div>
          {connectionStatus === 'none' && (
            <button
              type="button"
              onClick={() => setConnectModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors self-start sm:self-auto"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Connect</span>
            </button>
          )}
          {connectionStatus === 'pending' && (
            <span className="px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-xs rounded-lg">
              Request Pending
            </span>
          )}
        </div>
      )}

      {/* 2. About */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-3">
        <h2 className="font-serif text-base font-semibold text-slate-900">About & Mentorship Focus</h2>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {mentor.bio}
        </p>
        <div className="pt-1 flex flex-wrap gap-1.5">
          {(mentor.service_categories || []).map((cat, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-campus-subtle text-slate-700 border border-campus-border"
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      {/* 3. Academic Background */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-4">
        <h2 className="font-serif text-base font-semibold text-slate-900">Scholarship & Education</h2>

        <div className="space-y-4 divide-y divide-campus-border">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-900 flex-shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-xs text-slate-900">{mentor.current_university}</h3>
              <p className="text-xs text-slate-600 capitalize">
                {mentor.degree_level} in {mentor.field_of_study}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Host Country: {mentor.country} · Award: <strong className="text-forest-900">{mentor.scholarship_they_hold}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4">
            <div className="w-9 h-9 rounded-lg bg-campus-subtle border border-campus-border flex items-center justify-center text-slate-600 flex-shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-xs text-slate-900">Home Origin</h3>
              <p className="text-xs text-slate-600">International Alumni from {mentor.country_of_origin}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Book 1:1 Live Strategy Call */}
      <div className="bg-slate-900 text-white rounded-xl p-5 sm:p-6 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              <h2 className="font-serif text-lg font-semibold text-white">
                Schedule 1:1 Live Strategy Call
              </h2>
            </div>
            <p className="text-xs text-slate-300">
              Direct video consultation on university shortlisting, SOP strategy, and interviews.
            </p>
          </div>

          {eligibility.is_free_first_session ? (
            <span className="bg-emerald-950 border border-emerald-700 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 tabular-nums">
              <Sparkles className="w-3.5 h-3.5" />
              1st Session Free ($0.00)
            </span>
          ) : (
            <span className="bg-slate-800 border border-slate-700 text-slate-200 px-3 py-1 rounded-full text-xs font-semibold tabular-nums">
              Standard Rate (${duration === 60 ? '35.00' : '25.00'})
            </span>
          )}
        </div>

        {liveSessionSuccess ? (
          <div className="bg-slate-950 border border-emerald-700 rounded-xl p-4 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
            <h4 className="font-serif font-semibold text-base text-white">Session Request Submitted</h4>
            <p className="text-xs text-slate-300">
              "{liveSessionSuccess.title}" for {new Date(liveSessionSuccess.datetime).toLocaleString()} is awaiting mentor confirmation.
            </p>
            <Link
              to="/live-sessions"
              className="inline-block px-4 py-2 bg-forest-800 hover:bg-forest-700 text-white font-semibold text-xs rounded-lg transition-colors mt-1"
            >
              Open Live Calls
            </Link>
          </div>
        ) : (
          <form onSubmit={handleBookLiveSession} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Call Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-emerald-500 outline-none"
                >
                  <option value={30}>
                    30 Minutes {eligibility.is_free_first_session ? '(FREE)' : '($25.00)'}
                  </option>
                  <option value={60}>
                    60 Minutes {eligibility.is_free_first_session ? '(FREE)' : '($35.00)'}
                  </option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <span className="text-xs text-slate-300">
                {eligibility.is_free_first_session
                  ? 'Your first session with this mentor is $0.00 with no card required.'
                  : `You have ${eligibility.previous_sessions_count} prior session(s) with ${mentor.name}. Standard rate applies.`}
              </span>

              <button
                type="submit"
                disabled={bookingLiveSession || (isStudent && connectionStatus !== 'accepted')}
                title={isStudent && connectionStatus !== 'accepted' ? 'Accepted connection required first' : ''}
                className="w-full sm:w-auto px-5 py-2.5 bg-forest-700 hover:bg-forest-600 text-white font-semibold text-xs rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap tabular-nums"
              >
                {bookingLiveSession
                  ? 'Scheduling...'
                  : eligibility.is_free_first_session
                  ? 'Request Free Session'
                  : `Pay & Request ($${duration === 60 ? '35.00' : '25.00'})`}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 5. Async Mentorship Services */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-forest-800" />
            <h2 className="font-serif text-base font-semibold text-slate-900">
              Async Mentorship Services
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">Document audits & review packages</span>
        </div>

        <div className="space-y-3 pt-1">
          {(mentor.services || []).map((service) => (
            <div
              key={service.id}
              className="p-4 rounded-xl border border-campus-border bg-campus-canvas/50 hover:border-slate-300 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                    {service.category}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {service.delivery_time_days} days delivery
                  </span>
                </div>
                <h3 className="font-semibold text-xs sm:text-sm text-slate-900">{service.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{service.description}</p>
              </div>

              <div className="flex items-center sm:flex-col sm:items-end gap-2 flex-shrink-0 w-full sm:w-auto justify-between">
                <span className="text-base font-bold text-slate-900 tabular-nums">
                  ${parseFloat(service.price).toFixed(2)}
                </span>
                <button
                  type="button"
                  disabled={isStudent && connectionStatus !== 'accepted'}
                  title={isStudent && connectionStatus !== 'accepted' ? 'Accepted connection required first' : ''}
                  onClick={() => handleBookService(service)}
                  className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  Book Service
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Reviews & Verified Feedback */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-forest-800" />
            <h2 className="font-serif text-base font-semibold text-slate-900">
              Student Reviews & Verified Feedback
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <VerifiedFeedbackBadge
              verified={!!mentor.feedback_verified}
              count={mentor.non_demo_reviews_count || 0}
              rating={mentor.non_demo_average_rating || 0}
            />
            <span className="text-xs font-bold text-amber-800 flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              {Number(mentor.rating).toFixed(1)} / 5.0
            </span>
          </div>
        </div>

        {/* Review Submission Form (Only for students who completed a session with this mentor) */}
        {isStudent && (
          mentor.can_leave_review ? (
            <form
              onSubmit={handleSubmitReview}
              className="bg-campus-subtle border border-campus-border rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-900">
                  Leave a Verified Student Review
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share specific feedback from your completed mentorship session..."
                className="w-full px-3 py-2 text-xs bg-white border border-campus-border rounded-lg focus:outline-none focus:border-forest-800"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingReview ? 'Submitting...' : 'Submit Review'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-campus-canvas border border-campus-border rounded-lg px-3.5 py-2.5 text-[11px] text-slate-600">
              {mentor.has_reviewed
                ? 'You have already submitted a verified review for this mentor.'
                : 'Only students who have completed a live mentorship session with this mentor can leave a review.'}
            </div>
          )
        )}

        <div className="space-y-3 divide-y divide-campus-border">
          {(mentor.reviews || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No reviews recorded yet.</p>
          ) : (
            mentor.reviews.map((rev) => (
              <div key={rev.id} className="pt-3 first:pt-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {rev.student_avatar_url ? (
                      <img
                        src={rev.student_avatar_url}
                        alt={rev.student_name}
                        className="w-7 h-7 rounded-full border border-campus-border object-cover bg-campus-subtle"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-campus-subtle border border-campus-border text-slate-700 font-semibold text-xs flex items-center justify-center">
                        {rev.student_name?.[0] || 'S'}
                      </div>
                    )}
                    <span className="font-semibold text-xs text-slate-900">{rev.student_name}</span>
                    {rev.is_demo !== false ? (
                      <DemoBadge />
                    ) : (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                        Verified Session
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700 pl-9 leading-relaxed">"{rev.comment}"</p>
                <span className="text-[10px] text-slate-400 pl-9 block">
                  {new Date(rev.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <FakeCheckoutModal
        isOpen={checkoutModal.isOpen}
        onClose={() => setCheckoutModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={(paymentData) => {
          if (checkoutModal.onSuccessCallback) {
            checkoutModal.onSuccessCallback(paymentData);
          }
        }}
        itemTitle={checkoutModal.itemTitle}
        amount={checkoutModal.amount}
        relatedType={checkoutModal.relatedType}
        relatedId={checkoutModal.relatedId}
      />

      {isStudent && (
        <ConnectModal
          isOpen={connectModalOpen}
          onClose={() => setConnectModalOpen(false)}
          mentor={mentor}
          onSuccess={() => {
            setConnectModalOpen(false);
            setConnectionStatus('pending');
          }}
        />
      )}
    </div>
  );
}
