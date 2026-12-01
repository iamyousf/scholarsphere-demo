import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Award, ArrowRight, Sparkles } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge, VerifiedFeedbackBadge } from './ui/Primitives';

export default function MentorCard({ mentor }) {
  const isDemo = mentor.email?.endsWith('@demo.com') || mentor.is_demo;

  return (
    <article className="bg-white rounded-xl border border-campus-border shadow-xs hover:border-slate-300 transition-colors p-4 sm:p-5 flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-start gap-3.5">
          <div className="relative flex-shrink-0">
            <img
              src={getAvatarUrl(mentor)}
              alt={mentor.name}
              className="w-14 h-14 rounded-full border border-campus-border bg-campus-subtle object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Link
                    to={`/mentors/${mentor.id}`}
                    className="font-serif font-semibold text-slate-900 text-base hover:text-forest-900 hover:underline transition-colors truncate"
                  >
                    {mentor.name}
                  </Link>
                  {isDemo && <DemoBadge />}
                </div>
              </div>
              {mentor.first_session_free && (
                <span className="flex-shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-forest-700" />
                  <span>1st Call Free</span>
                </span>
              )}
            </div>

            <p className="text-xs text-forest-900 font-semibold truncate flex items-center gap-1 mt-1">
              <Award className="w-3.5 h-3.5 text-forest-800 flex-shrink-0" />
              <span>{mentor.scholarship_they_hold}</span>
            </p>

            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {mentor.current_university} · {mentor.country}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 mt-3 leading-relaxed">
          {mentor.bio}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {mentor.feedback_verified && (
            <VerifiedFeedbackBadge
              verified={true}
              count={mentor.non_demo_reviews_count}
              rating={mentor.non_demo_average_rating}
              compact={true}
            />
          )}
          {(mentor.service_categories || []).slice(0, 3).map((cat, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium bg-campus-subtle text-slate-700 border border-campus-border px-2 py-0.5 rounded"
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-campus-border flex items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 tabular-nums">
            <span className="font-bold text-slate-900 flex items-center gap-1 text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              {Number(mentor.rating).toFixed(1)}
            </span>
            <span className="text-[11px] text-slate-500">({mentor.total_reviews} reviews)</span>
          </div>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Services from <strong className="text-slate-900">${mentor.starting_price}</strong>
          </p>
        </div>

        <Link
          to={`/mentors/${mentor.id}`}
          className="px-3.5 py-2 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <span>Profile</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
