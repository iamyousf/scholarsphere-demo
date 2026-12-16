import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Heart,
  Languages,
  Layers,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import { rememberVisit } from '../utils/engagement';
import { useMediaQuery } from '../hooks/useMedia';
import FakeCheckoutModal from '../components/FakeCheckoutModal';
import ConnectModal from '../components/ConnectModal';
import { DemoBadge, ErrorState, LoadingState, Panel, PanelTitle, VerifiedFeedbackBadge } from '../components/ui/Primitives';
import { Avatar, Button, EASE, Magnetic, SuccessCheck, staggerChild, staggerParent } from '../components/meridian';
import Ring from '../components/meridian/Ring';
import Tabs from '../components/meridian/Tabs';
import { ContextPanel } from '../components/shell/ShellContext';
import api from '../services/api';

const MILESTONES = [5, 10, 25, 50, 100, 250];
const nextMilestone = (n) => MILESTONES.find((m) => m > n) || n;
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function MentorProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const { isStudent, refreshUser } = useAuth();
  const toast = useToast();
  const xl = useMediaQuery('(min-width: 1280px)');
  const preview = location.state?.preview && String(location.state.preview.id) === String(id) ? location.state.preview : null;

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('about');

  const [eligibility, setEligibility] = useState({ is_free_first_session: true, price: 0.0, previous_sessions_count: 0 });
  const [connectionStatus, setConnectionStatus] = useState('none');
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  const [sessionDate, setSessionDate] = useState(() => {
    const t = new Date();
    t.setDate(t.getDate() + 2);
    t.setHours(16, 0, 0, 0);
    return t.toISOString().slice(0, 16);
  });
  const [duration, setDuration] = useState(30);
  const [bookingLiveSession, setBookingLiveSession] = useState(false);
  const [liveSessionSuccess, setLiveSessionSuccess] = useState(null);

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
      setSelectedSessionId(res.data?.eligible_sessions?.length > 0 ? String(res.data.eligible_sessions[0].id) : '');
      rememberVisit({ kind: 'Mentor', title: res.data.name, href: `/mentors/${id}` });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        setLiveSessionSuccess({ isFree: true, title: res.data.session?.title, datetime: res.data.session?.scheduled_datetime });
        toast.success('Free 1:1 session requested. Waiting for mentor approval.');
        await refreshUser();
        setEligibility((prev) => ({ ...prev, is_free_first_session: false, previous_sessions_count: prev.previous_sessions_count + 1 }));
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
            setLiveSessionSuccess({ isFree: false, amount: price, title: res.data.session?.title, datetime: res.data.session?.scheduled_datetime });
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
          await api.post('/bookings', { service_id: service.id, notes: 'Requested from mentor profile page.', payment_id: paymentData.payment_id });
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

  const m = mentor || preview;
  if (!m && loading) return <LoadingState message="Loading mentor profile…" />;
  if (error || !m) return <ErrorState message={error || 'The requested mentor profile could not be found.'} onRetry={loadMentorData} />;

  const isDemo = m.email?.endsWith('@demo.com') || m.is_demo;
  const stats = mentor?.stats || {};
  const sessions = stats.completed_sessions_count || 0;
  const helped = stats.connections_count || 0;
  const reviews = mentor?.reviews || [];
  const posts = mentor?.posts || [];
  const services = mentor?.services || [];
  const locked = isStudent && connectionStatus !== 'accepted';
  const priceLabel = duration === 60 ? '35.00' : '25.00';

  const bookingPanel = (
    <Panel glow id="book">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-label">1:1 live call</p>
          <p className="mt-1 font-display text-lg text-m-ink">Strategy session</p>
        </div>
        {eligibility.is_free_first_session ? (
          <span className="rounded-full border border-m-teal/50 bg-m-teal/10 px-2.5 py-1 text-[11px] font-semibold text-m-teal">
            First call <span className="font-data">$0.00</span>
          </span>
        ) : (
          <span className="rounded-full border border-m-line-strong px-2.5 py-1 font-data text-[11px] text-m-ink">${priceLabel}</span>
        )}
      </div>

      {isStudent && (
        <div className="mt-3 rounded-lg border border-m-line bg-m-raised/50 px-3 py-2 text-xs">
          {connectionStatus === 'accepted' ? (
            <span className="flex items-center gap-1.5 font-semibold text-m-teal"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Connected. Booking unlocked.</span>
          ) : connectionStatus === 'pending' ? (
            <span className="text-m-gold">Connection request pending {m.name.split(' ')[0]}&apos;s approval.</span>
          ) : (
            <span className="text-m-body">Connect first to unlock calls and services.</span>
          )}
        </div>
      )}

      {liveSessionSuccess ? (
        <div className="mt-4 rounded-xl border border-m-teal/40 bg-m-teal/[0.07] p-4 text-center" role="status">
          <SuccessCheck className="mx-auto h-10 w-10 text-m-teal" />
          <p className="mt-2 font-display text-base text-m-ink">Request sent</p>
          <p className="mt-1 text-xs text-m-body">
            “{liveSessionSuccess.title}” on <span className="font-data">{new Date(liveSessionSuccess.datetime).toLocaleString()}</span> is awaiting confirmation.
          </p>
          <Button to="/live-sessions" variant="outline" size="sm" className="mt-3">Open calls</Button>
        </div>
      ) : (
        <form onSubmit={handleBookLiveSession} className="mt-4 space-y-3">
          <div>
            <label htmlFor="call-date" className="mb-1 block text-xs font-semibold text-m-body">Date and time</label>
            <input id="call-date" type="datetime-local" required value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} className="m-input h-10 py-0 text-sm" />
          </div>
          <div>
            <span className="mb-1 block text-xs font-semibold text-m-body" id="dur-label">Duration</span>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-labelledby="dur-label">
              {[30, 60].map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={duration === d}
                  onClick={() => setDuration(d)}
                  className={`m-focus rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150 ${duration === d ? 'border-m-teal/60 bg-m-teal/10 text-m-ink' : 'border-m-line text-m-body hover:border-m-line-strong'}`}
                >
                  <span className="block font-data text-sm">{d} min</span>
                  <span className="text-[11px] text-m-muted">{eligibility.is_free_first_session ? 'free' : `$${d === 60 ? '35.00' : '25.00'}`}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-m-muted">
            {eligibility.is_free_first_session
              ? 'Your first session with this mentor is $0.00. No card needed.'
              : `You have ${eligibility.previous_sessions_count} prior session(s) with ${m.name}. Standard rate applies.`}
          </p>
          <Magnetic className="w-full">
            <Button type="submit" className="w-full" disabled={bookingLiveSession || locked} title={locked ? 'Accepted connection required first' : undefined}>
              <Video className="h-4 w-4" aria-hidden />
              {bookingLiveSession ? 'Scheduling…' : eligibility.is_free_first_session ? 'Request free session' : `Pay and request ($${priceLabel})`}
            </Button>
          </Magnetic>
        </form>
      )}
    </Panel>
  );

  return (
    <div className="space-y-5">
      {/* Profile header */}
      <section className="overflow-hidden rounded-xl border border-m-line bg-m-panel/[0.94]" aria-labelledby="mentor-name">
        <div className="relative h-32 bg-m-raised sm:h-44">
          {m.cover_image_url ? (
            <img src={m.cover_image_url} alt="" className="h-full w-full object-cover opacity-80" />
          ) : (
            <div aria-hidden className="h-full w-full" style={{ backgroundImage: 'linear-gradient(rgb(var(--m-line)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--m-line)) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
          )}
          <span aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(var(--m-panel) / 0) 30%, rgb(var(--m-panel)) 100%)' }} />
        </div>

        <div className="relative px-5 pb-5 sm:px-7 sm:pb-7">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4 sm:-mt-16">
            <motion.div layoutId={`mentor-avatar-${m.id}`}>
              <img
                src={getAvatarUrl(m)}
                alt={m.name}
                className={`h-24 w-24 rounded-full border-4 border-m-panel object-cover sm:h-28 sm:w-28 ${m.feedback_verified ? 'ring-2 ring-m-teal' : ''}`}
              />
            </motion.div>
            <div className="flex flex-wrap gap-2">
              {isStudent && connectionStatus === 'none' && (
                <Magnetic>
                  <Button size="sm" onClick={() => setConnectModalOpen(true)}>
                    <UserPlus className="h-3.5 w-3.5" aria-hidden /> Connect
                  </Button>
                </Magnetic>
              )}
              {isStudent && connectionStatus === 'pending' && (
                <span className="inline-flex h-9 items-center rounded-lg border border-m-gold/50 px-3 text-xs font-semibold text-m-gold">Request pending</span>
              )}
              {isStudent && connectionStatus === 'accepted' && (
                <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-m-teal/50 px-3 text-xs font-semibold text-m-teal">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Connected
                </span>
              )}
              <Button to={`/messages?partner=${m.id}`} variant="secondary" size="sm">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden /> Message
              </Button>
              {!xl && (
                <Button variant="outline" size="sm" onClick={() => document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
                  <Video className="h-3.5 w-3.5" aria-hidden /> Book a call
                </Button>
              )}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 id="mentor-name" className="font-display text-2xl font-medium tracking-tight text-m-ink sm:text-3xl">{m.name}</h1>
              {isDemo && <DemoBadge label="Demo profile" />}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-m-teal">
              <Award className="h-4 w-4" aria-hidden /> {m.scholarship_they_hold}
            </p>
            <p className="mt-1 max-w-2xl text-sm text-m-body">{m.headline || `${m.current_university} · ${m.country}`}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-m-muted">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{m.country}</span>
              <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" aria-hidden />{m.current_university}</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />Replies in ~<span className="font-data">{m.response_time_hours}</span>h</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-m-line px-2 py-0.5 text-[11px] font-medium text-m-body">
                <ShieldCheck className="h-3 w-3 text-m-teal" aria-hidden /> Scholar profile
              </span>
              <VerifiedFeedbackBadge verified={!!m.feedback_verified} count={m.non_demo_reviews_count || 0} rating={m.non_demo_average_rating || 0} />
            </div>
          </div>

          {/* Stat rings */}
          <motion.div variants={staggerParent} initial="hidden" animate="show" className="mt-6 grid grid-cols-2 gap-4 border-t border-m-line pt-5 sm:grid-cols-4">
            <motion.div variants={staggerChild}>
              <Ring value={sessions} max={nextMilestone(sessions)} size={58} label="Sessions completed" sublabel={`next milestone ${nextMilestone(sessions)}`} />
            </motion.div>
            <motion.div variants={staggerChild}>
              <Ring value={helped} max={nextMilestone(helped)} size={58} tone="gold" label="Students helped" sublabel="accepted connections" />
            </motion.div>
            <motion.div variants={staggerChild}>
              <Ring value={Number(m.rating)} max={5} display={Number(m.rating).toFixed(1)} size={58} tone="gold" label="Rating" sublabel={`${m.total_reviews} reviews`} />
            </motion.div>
            <motion.div variants={staggerChild}>
              <Ring value={m.years_experience_mentoring || 0} max={Math.max(5, m.years_experience_mentoring || 0)} size={58} tone="muted" label="Years mentoring" sublabel={`${stats.posts_count ?? posts.length} posts`} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {!xl && bookingPanel}

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'about', label: 'About' },
          { id: 'experience', label: 'Experience' },
          { id: 'services', label: 'Services', count: services.length },
          { id: 'posts', label: 'Posts', count: posts.length },
          { id: 'reviews', label: 'Reviews', count: reviews.length },
        ]}
      />

      {loading && !mentor ? (
        <LoadingState rows={2} />
      ) : (
        <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE }} role="tabpanel" className="space-y-4">
          {tab === 'about' && (
            <>
              <Panel>
                <PanelTitle>About and mentorship focus</PanelTitle>
                <p className="max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-m-body">{m.bio}</p>
                {(m.service_categories || []).length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {m.service_categories.map((c) => (
                      <span key={c} className="rounded-full border border-m-teal/40 px-2.5 py-0.5 text-[11px] text-m-teal">{c}</span>
                    ))}
                  </div>
                )}
              </Panel>
              <div className="grid gap-4 md:grid-cols-2">
                {(mentor?.skills || []).length > 0 && (
                  <Panel>
                    <PanelTitle icon={Sparkles}>Skills</PanelTitle>
                    <div className="flex flex-wrap gap-1.5">
                      {mentor.skills.map((s) => <span key={s} className="rounded border border-m-line px-2 py-0.5 text-xs text-m-body">{s}</span>)}
                    </div>
                  </Panel>
                )}
                {(mentor?.languages || []).length > 0 && (
                  <Panel>
                    <PanelTitle icon={Languages}>Languages</PanelTitle>
                    <ul className="space-y-1.5 text-sm">
                      {mentor.languages.map((l) => (
                        <li key={l.language} className="flex justify-between gap-2"><span className="text-m-ink">{l.language}</span><span className="text-m-muted">{l.proficiency}</span></li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
              {(mentor?.achievements || []).length > 0 && (
                <Panel>
                  <PanelTitle icon={Award}>Achievements</PanelTitle>
                  <ul className="space-y-1.5">
                    {mentor.achievements.map((a) => (
                      <li key={a} className="flex items-start gap-2 text-sm text-m-body"><Award className="mt-0.5 h-4 w-4 shrink-0 text-m-gold" aria-hidden />{a}</li>
                    ))}
                  </ul>
                </Panel>
              )}
            </>
          )}

          {tab === 'experience' && (
            <Panel>
              <PanelTitle icon={GraduationCap}>Education</PanelTitle>
              <ol className="relative space-y-5 border-l border-m-line pl-5">
                {(mentor?.education?.length ? mentor.education : [{ school: m.current_university, degree: m.degree_level, field: m.field_of_study, year: '' }]).map((e, i) => (
                  <li key={i} className="relative">
                    <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-teal bg-m-panel" />
                    <p className="font-semibold text-m-ink">{e.school}</p>
                    <p className="text-sm capitalize text-m-body">{e.degree}{e.field ? ` · ${e.field}` : ''}</p>
                    {e.year && <p className="font-data text-xs text-m-muted">{e.year}</p>}
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-m-muted">
                Award <span className="text-m-teal">{m.scholarship_they_hold}</span> · host country {m.country} · originally from {m.country_of_origin}
              </p>
              {(mentor?.experience || []).length > 0 && (
                <>
                  <div className="my-5 border-t border-m-line" />
                  <PanelTitle icon={Briefcase}>Experience</PanelTitle>
                  <ol className="relative space-y-5 border-l border-m-line pl-5">
                    {mentor.experience.map((x, i) => (
                      <li key={i} className="relative">
                        <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-gold bg-m-panel" />
                        <p className="font-semibold text-m-ink">{x.role}</p>
                        <p className="text-sm text-m-body">{x.org}</p>
                        {x.period && <p className="font-data text-xs text-m-muted">{x.period}</p>}
                        {x.summary && <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-m-body">{x.summary}</p>}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </Panel>
          )}

          {tab === 'services' && (
            <div className="space-y-3">
              {services.length === 0 && <Panel><p className="text-sm text-m-body">No async services listed yet. Book a live call instead.</p></Panel>}
              {services.map((service) => (
                <Panel key={service.id} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded border border-m-teal/40 px-1.5 py-0.5 font-semibold text-m-teal">{service.category}</span>
                      <span className="flex items-center gap-1 text-m-muted"><Clock className="h-3 w-3" aria-hidden /><span className="font-data">{service.delivery_time_days}</span> days delivery</span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-m-ink">{service.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-m-body">{service.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span className="font-data text-xl text-m-ink">${parseFloat(service.price).toFixed(2)}</span>
                    <Button size="sm" disabled={locked} title={locked ? 'Accepted connection required first' : undefined} onClick={() => handleBookService(service)}>
                      <Layers className="h-3.5 w-3.5" aria-hidden /> Book service
                    </Button>
                  </div>
                </Panel>
              ))}
            </div>
          )}

          {tab === 'posts' && (
            <div className="space-y-3">
              {posts.length === 0 && <Panel><p className="text-sm text-m-body">No posts yet.</p></Panel>}
              {posts.map((p) => (
                <Panel key={p.id}>
                  <div className="flex items-center gap-3">
                    <Avatar src={getAvatarUrl(m)} name={m.name} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-m-ink">{m.name}</p>
                      <p className="font-data text-[11px] text-m-muted">{fmtDate(p.created_at)}</p>
                    </div>
                    {p.tag && <span className="rounded-full border border-m-line px-2 py-0.5 text-[11px] text-m-body">{p.tag}</span>}
                    {p.is_demo && <DemoBadge />}
                  </div>
                  <p className="mt-3 max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-m-body">{p.content}</p>
                  <div className="mt-3 flex items-center gap-4 border-t border-m-line pt-3 text-xs text-m-muted">
                    <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" aria-hidden /><span className="font-data">{p.likes_count}</span></span>
                    <Link to="/community" className="m-focus rounded font-semibold text-m-teal hover:underline">Discuss in Community</Link>
                  </div>
                </Panel>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <Panel>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-m-gold text-m-gold" aria-hidden />
                  <span className="font-data text-2xl text-m-ink">{Number(m.rating).toFixed(1)}</span>
                  <span className="text-xs text-m-muted">/ 5 · <span className="font-data">{m.total_reviews}</span> reviews</span>
                </div>
                <VerifiedFeedbackBadge verified={!!m.feedback_verified} count={m.non_demo_reviews_count || 0} rating={m.non_demo_average_rating || 0} />
              </div>
              <p className="mb-4 text-[11px] text-m-muted">
                “Feedback Verified” requires 5+ non-demo completed-session reviews with a 4.3+ average and 0 upheld complaints; it reflects student session feedback and does not prove university enrollment.
              </p>

              {isStudent &&
                (mentor?.can_leave_review ? (
                  <form onSubmit={handleSubmitReview} className="mb-5 space-y-3 rounded-xl border border-m-teal/35 bg-m-teal/[0.05] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-m-ink">Review your completed session</span>
                      <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} type="button" role="radio" aria-checked={reviewRating === star} aria-label={`${star} star${star > 1 ? 's' : ''}`} onClick={() => setReviewRating(star)} className="m-focus rounded p-0.5">
                            <Star className={`h-5 w-5 ${star <= reviewRating ? 'fill-m-gold text-m-gold' : 'text-m-line-strong'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    {(mentor.eligible_sessions || []).length > 1 && (
                      <select value={selectedSessionId} onChange={(e) => setSelectedSessionId(e.target.value)} aria-label="Session" className="m-input h-9 py-0 text-xs">
                        {mentor.eligible_sessions.map((s) => <option key={s.id} value={s.id}>{s.title || `Session #${s.id}`}</option>)}
                      </select>
                    )}
                    <label htmlFor="review-text" className="sr-only">Your review</label>
                    <textarea id="review-text" rows={3} required value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="What specifically helped in your session?" className="m-input text-sm" />
                    <div className="flex justify-end">
                      <Button type="submit" size="sm" disabled={submittingReview}>
                        <Send className="h-3.5 w-3.5" aria-hidden /> {submittingReview ? 'Publishing…' : 'Publish review'}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="mb-5 rounded-lg border border-m-line bg-m-raised/50 px-3.5 py-2.5 text-xs text-m-body">
                    {mentor?.has_reviewed
                      ? 'You have already reviewed this mentor.'
                      : 'Only students who completed a live session with this mentor can leave a review. This keeps ratings honest.'}
                  </p>
                ))}

              {reviews.length === 0 ? (
                <p className="text-sm text-m-muted">No reviews yet. Students who complete a session can be the first.</p>
              ) : (
                <ul className="divide-y divide-m-line">
                  {reviews.map((rev) => (
                    <li key={rev.id} className="py-4 first:pt-0">
                      <div className="flex items-start gap-3">
                        <Avatar src={rev.student_avatar_url} name={rev.student_name || 'Student'} size={36} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-m-ink">{rev.student_name}</span>
                            {rev.is_demo !== false ? (
                              <DemoBadge />
                            ) : (
                              <span className="rounded border border-m-teal/50 px-1.5 py-0.5 text-[10px] font-semibold text-m-teal">Verified session</span>
                            )}
                            <span className="ml-auto flex items-center gap-0.5" aria-label={`${rev.rating} out of 5`}>
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-m-gold text-m-gold' : 'text-m-line-strong'}`} aria-hidden />
                              ))}
                            </span>
                          </div>
                          <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-m-body">“{rev.comment}”</p>
                          <p className="mt-1 font-data text-[11px] text-m-muted">{fmtDate(rev.created_at)}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </motion.div>
      )}

      <FakeCheckoutModal
        isOpen={checkoutModal.isOpen}
        onClose={() => setCheckoutModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={(paymentData) => checkoutModal.onSuccessCallback && checkoutModal.onSuccessCallback(paymentData)}
        itemTitle={checkoutModal.itemTitle}
        amount={checkoutModal.amount}
        relatedType={checkoutModal.relatedType}
        relatedId={checkoutModal.relatedId}
      />

      {isStudent && mentor && (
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

      <ContextPanel>
        {xl && bookingPanel}
        <Panel>
          <PanelTitle icon={ShieldCheck}>Trust signals</PanelTitle>
          <ul className="space-y-2 text-xs text-m-body">
            <li className="flex justify-between gap-2"><span>Real reviews (non-demo)</span><span className="font-data text-m-ink">{m.non_demo_reviews_count || 0}</span></li>
            <li className="flex justify-between gap-2"><span>Real average</span><span className="font-data text-m-ink">{m.non_demo_average_rating ? Number(m.non_demo_average_rating).toFixed(1) : '–'}</span></li>
            <li className="flex justify-between gap-2"><span>Upheld complaints</span><span className="font-data text-m-ink">{m.upheld_complaints_count || 0}</span></li>
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-m-muted">Feedback Verified needs 5+ real reviews averaging 4.3+ and no upheld complaints.</p>
          <Link to="/queries" className="m-focus mt-2 inline-flex rounded text-[11px] font-semibold text-m-teal hover:underline">Raise a query about this mentor</Link>
        </Panel>
      </ContextPanel>
    </div>
  );
}
