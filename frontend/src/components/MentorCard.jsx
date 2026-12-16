import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, MapPin, Star } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge, VerifiedFeedbackBadge } from './ui/Primitives';

/** Meridian mentor card. Props unchanged. */
export default function MentorCard({ mentor }) {
  const isDemo = mentor.email?.endsWith('@demo.com') || mentor.is_demo;
  const href = `/mentors/${mentor.id}`;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="group flex h-full flex-col rounded-xl border border-m-line bg-m-panel/[0.94] p-4 transition-colors duration-150 hover:border-m-line-strong sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <motion.div layoutId={`mentor-avatar-${mentor.id}`} className="relative shrink-0">
          <img
            src={getAvatarUrl(mentor)}
            alt=""
            loading="lazy"
            className={`h-14 w-14 rounded-full border object-cover ${mentor.feedback_verified ? 'border-m-teal ring-2 ring-m-teal/30' : 'border-m-line'}`}
          />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link to={href} state={{ preview: mentor }} className="m-focus truncate rounded font-display text-[17px] font-medium text-m-ink hover:text-m-teal">
              {mentor.name}
            </Link>
            {isDemo && <DemoBadge />}
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold text-m-teal">
            <Award className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{mentor.scholarship_they_hold}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-m-muted">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">{mentor.current_university} · {mentor.country}</span>
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-m-body">{mentor.bio}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {mentor.feedback_verified && (
          <VerifiedFeedbackBadge verified count={mentor.non_demo_reviews_count} rating={mentor.non_demo_average_rating} compact />
        )}
        {(mentor.service_categories || []).slice(0, 3).map((cat) => (
          <span key={cat} className="rounded border border-m-line px-1.5 py-0.5 text-[10.5px] text-m-body">
            {cat}
          </span>
        ))}
      </div>

      <div className="flex-1" aria-hidden />
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-m-line pt-3 text-xs">
        <div>
          <p className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-m-gold text-m-gold" aria-hidden />
            <span className="font-data text-m-ink">{Number(mentor.rating).toFixed(1)}</span>
            <span className="text-[11px] text-m-muted">
              (<span className="font-data">{mentor.total_reviews}</span> reviews)
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-m-muted">
            {mentor.first_session_free ? (
              <span className="font-semibold text-m-teal">First call free</span>
            ) : (
              <>Services from <span className="font-data text-m-ink">${mentor.starting_price}</span></>
            )}
            {mentor.first_session_free && mentor.starting_price != null && (
              <> · from <span className="font-data text-m-ink">${mentor.starting_price}</span></>
            )}
          </p>
        </div>
        <Link
          to={href}
          state={{ preview: mentor }}
          className="m-focus inline-flex h-9 items-center gap-1 rounded-lg bg-m-teal/10 px-3 text-xs font-semibold text-m-teal transition-colors hover:bg-m-teal/15"
        >
          Profile <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </motion.article>
  );
}
