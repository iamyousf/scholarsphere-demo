import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Video,
  Layers,
  Sparkles,
  MapPin,
  GraduationCap,
  Edit3,
  Users,
  Bot,
  MessageSquare,
  MessageSquarePlus,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge } from './ui/Primitives';

export default function LeftProfileCard() {
  const { user, isStudent, isMentor, isAdmin } = useAuth();

  if (!user) return null;

  const studentProfile = user.student_profile;
  const mentorProfile = user.mentor_profile;
  const isDemo = user.email?.endsWith('@demo.com') || user.is_demo;

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        {/* Solid Deep Forest Accent Banner */}
        <div className="h-14 bg-forest-900 border-b border-forest-950 relative" />

        <div className="px-4 pb-4 pt-0 relative">
          <div className="-mt-8 mb-2.5 flex justify-between items-end">
            <Link to={isStudent ? '/profile' : '/mentor-dashboard'} className="group">
              <img
                src={getAvatarUrl(user)}
                alt={user.name}
                className="w-16 h-16 rounded-full border-4 border-white bg-campus-subtle object-cover"
              />
            </Link>
            <div className="flex items-center gap-1">
              {isDemo && <DemoBadge />}
              <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200">
                {user.role}
              </span>
            </div>
          </div>

          <Link
            to={isStudent ? '/profile' : '/mentor-dashboard'}
            className="font-serif font-semibold text-slate-900 text-base hover:text-forest-900 hover:underline transition-colors block leading-snug"
          >
            {user.name}
          </Link>

          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
            {user.headline || `${user.role === 'student' ? 'Student' : 'Mentor'} on ScholarSphere`}
          </p>

          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-2">
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>{user.country_of_origin}</span>
          </div>

          <div className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {studentProfile?.bio || mentorProfile?.bio || 'No academic bio provided yet.'}
          </div>

          {/* Education */}
          <div className="mt-3 pt-3 border-t border-campus-border flex items-start gap-2 text-xs">
            <GraduationCap className="w-4 h-4 text-forest-800 mt-0.5 flex-shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-slate-800 truncate">
                {isStudent
                  ? studentProfile?.university || 'University not specified'
                  : mentorProfile?.current_university || 'University not specified'}
              </p>
              <p className="text-[11px] text-slate-500 capitalize truncate">
                {isStudent
                  ? `${studentProfile?.field_of_study || 'Field not set'} · ${studentProfile?.degree_level || 'degree'}`
                  : mentorProfile?.scholarship_they_hold}
              </p>
            </div>
          </div>

          {/* Skills / Categories */}
          <div className="mt-2.5 flex flex-wrap gap-1">
            {(isStudent ? studentProfile?.interests : mentorProfile?.service_categories)
              ?.slice(0, 4)
              .map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium bg-campus-subtle text-slate-700 border border-campus-border px-2 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
          </div>

          {isStudent && studentProfile && (
            <div className="mt-3 pt-3 border-t border-campus-border space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Academic GPA</span>
                <span className="font-bold text-forest-900 bg-forest-50 border border-forest-200 px-2 py-0.5 rounded tabular-nums">
                  {Number(studentProfile.gpa).toFixed(2)} / 4.0
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Target Degree</span>
                <span className="font-medium text-slate-800 capitalize">
                  {studentProfile.degree_level}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Funding Goal</span>
                <span className="font-medium text-slate-800">{studentProfile.budget_range}</span>
              </div>
              {studentProfile.profile_completion_percent !== undefined && (
                <div className="pt-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1 tabular-nums">
                    <span>Profile Completion</span>
                    <span className="text-forest-900">{studentProfile.profile_completion_percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-campus-subtle rounded-full overflow-hidden border border-campus-border">
                    <div
                      className="h-full bg-forest-800 rounded-full transition-all"
                      style={{ width: `${Math.min(100, studentProfile.profile_completion_percent || 0)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {isMentor && mentorProfile && (
            <div className="mt-3 pt-3 border-t border-campus-border space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Scholarship</span>
                <span
                  className="font-semibold text-forest-900 text-right truncate max-w-[130px]"
                  title={mentorProfile.scholarship_they_hold}
                >
                  {mentorProfile.scholarship_they_hold}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Mentor Rating</span>
                <span className="font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded tabular-nums">
                  {Number(mentorProfile.rating).toFixed(1)} ({mentorProfile.total_reviews})
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Stats Rows */}
        <div className="border-t border-campus-border divide-y divide-campus-border text-xs">
          {isStudent ? (
            <>
              <Link
                to="/saved"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-campus-subtle transition-colors"
              >
                <span className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                  <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                  Saved Scholarships
                </span>
                <span className="font-semibold text-slate-900 text-[11px] bg-campus-subtle px-2 py-0.5 rounded-full tabular-nums">
                  {user.stats?.saved_scholarships_count || 0}
                </span>
              </Link>
              <Link
                to="/live-sessions"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-campus-subtle transition-colors"
              >
                <span className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                  <Video className="w-3.5 h-3.5 text-slate-400" />
                  Live Sessions
                </span>
                <span className="font-semibold text-slate-900 text-[11px] bg-campus-subtle px-2 py-0.5 rounded-full tabular-nums">
                  {user.stats?.live_sessions_count || 0}
                </span>
              </Link>
              <Link
                to="/bookings"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-campus-subtle transition-colors"
              >
                <span className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  Service Bookings
                </span>
                <span className="font-semibold text-slate-900 text-[11px] bg-campus-subtle px-2 py-0.5 rounded-full tabular-nums">
                  {user.stats?.bookings_count || 0}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/mentor-dashboard"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-campus-subtle transition-colors"
              >
                <span className="text-[11px] font-medium text-slate-700">Mentoring Sessions</span>
                <span className="font-semibold text-slate-900 text-[11px] bg-campus-subtle px-2 py-0.5 rounded-full tabular-nums">
                  {user.stats?.live_sessions_count || 0}
                </span>
              </Link>
              <Link
                to="/mentor-dashboard"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-campus-subtle transition-colors"
              >
                <span className="text-[11px] font-medium text-slate-700">Services Offered</span>
                <span className="font-semibold text-slate-900 text-[11px] bg-campus-subtle px-2 py-0.5 rounded-full tabular-nums">
                  {user.stats?.services_count || 0}
                </span>
              </Link>
            </>
          )}
        </div>

        <div className="p-2.5 border-t border-campus-border bg-campus-subtle/60">
          <Link
            to={isStudent ? '/profile' : '/mentor-dashboard'}
            className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-forest-900 hover:text-forest-950 py-1 rounded transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isStudent ? 'Edit Academic Profile' : 'Open Mentor Portal'}</span>
          </Link>
        </div>
      </div>

      {isStudent && (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs p-3.5 space-y-2 text-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Quick Navigation
          </p>
          <div className="space-y-0.5">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-forest-800" />
              <span>Recommended Matches</span>
            </Link>
            <Link
              to="/assistant"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <Bot className="w-3.5 h-3.5 text-forest-800" />
              <span>AI Scholarship Advisor</span>
            </Link>
            <Link
              to="/scholarships"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
              <span>Scholarship Directory</span>
            </Link>
            <Link
              to="/saved"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5 text-slate-500" />
              <span>Tracker & Deadlines</span>
            </Link>
            <Link
              to="/community"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 text-slate-500" />
              <span>Community Stories</span>
            </Link>
            <Link
              to="/mentors"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Alumni Mentors</span>
            </Link>
            <Link
              to="/messages"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
              <span>Direct Messages</span>
            </Link>
            <Link
              to="/queries"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-campus-subtle hover:text-forest-900 font-medium transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
              <span>Raise a Query</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
