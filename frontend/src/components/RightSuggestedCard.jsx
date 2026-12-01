import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Clock, ArrowRight, Star, ShieldCheck } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import api from '../services/api';

export default function RightSuggestedCard() {
  const [topMentors, setTopMentors] = useState([]);
  const [closingSoonScholarships, setClosingSoonScholarships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSuggested() {
      try {
        const [mentorsRes, scholarshipsRes] = await Promise.all([
          api.get('/mentors'),
          api.get('/scholarships')
        ]);

        setTopMentors((mentorsRes.data || []).slice(0, 3));

        const closingSoon = (scholarshipsRes.data || [])
          .filter((s) => s.is_closing_soon || (s.days_remaining >= 0 && s.days_remaining <= 35))
          .slice(0, 3);
        setClosingSoonScholarships(closingSoon);
      } catch (e) {
        console.error('Failed to load suggestions:', e);
      } finally {
        setLoading(false);
      }
    }

    loadSuggested();
  }, []);

  return (
    <div className="space-y-3 text-xs">
      {/* Suggested Mentors */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4">
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-campus-border">
          <div className="flex items-center gap-1.5 font-serif font-semibold text-slate-900 text-sm">
            <Sparkles className="w-3.5 h-3.5 text-forest-800" />
            <span>Featured Mentors</span>
          </div>
          <Link to="/mentors" className="text-[11px] font-semibold text-forest-800 hover:text-forest-950">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="py-6 text-center text-slate-400 text-[11px]">Loading mentors...</div>
        ) : (
          <div className="space-y-3">
            {topMentors.map((mentor) => (
              <div key={mentor.id} className="flex items-start gap-2.5 group">
                <img
                  src={getAvatarUrl(mentor)}
                  alt={mentor.name}
                  className="w-10 h-10 rounded-full border border-campus-border bg-campus-subtle flex-shrink-0 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/mentors/${mentor.id}`}
                    className="font-semibold text-slate-900 text-xs group-hover:text-forest-900 group-hover:underline truncate block"
                  >
                    {mentor.name}
                  </Link>
                  <p className="text-[10px] text-slate-500 truncate" title={mentor.scholarship_they_hold}>
                    {mentor.scholarship_they_hold}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-semibold text-amber-700 flex items-center gap-0.5 tabular-nums">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                      {Number(mentor.rating).toFixed(1)}
                    </span>
                    <span className="text-[10px] text-slate-300">·</span>
                    <span className="text-[10px] text-slate-600 font-medium truncate">
                      {mentor.current_university}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <Link
                      to={`/mentors/${mentor.id}`}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest-900 hover:text-forest-950 border border-campus-border hover:border-forest-700/40 bg-campus-subtle px-2 py-0.5 rounded-full transition-colors"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Closing Soon */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4">
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-campus-border">
          <div className="flex items-center gap-1.5 font-serif font-semibold text-slate-900 text-sm">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            <span>Closing Soon</span>
          </div>
          <Link to="/scholarships" className="text-[11px] font-semibold text-forest-800 hover:text-forest-950">
            Directory
          </Link>
        </div>

        {closingSoonScholarships.length === 0 ? (
          <p className="text-[11px] text-slate-500 py-2">No immediate deadlines in the next 35 days.</p>
        ) : (
          <div className="space-y-2">
            {closingSoonScholarships.map((s) => (
              <Link
                key={s.id}
                to={`/scholarships/${s.id}`}
                className="block p-2.5 rounded-lg hover:bg-campus-subtle border border-transparent hover:border-campus-border transition-colors group"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full tabular-nums">
                    {s.days_remaining}d left
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">{s.country}</span>
                </div>
                <p className="font-semibold text-slate-900 text-[11px] group-hover:text-forest-900 transition-colors line-clamp-1">
                  {s.title}
                </p>
                <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{s.amount_description}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Marketplace Trust Notice */}
      <div className="bg-campus-subtle rounded-xl p-3.5 border border-campus-border text-[11px] text-slate-600 space-y-1.5">
        <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-xs">
          <ShieldCheck className="w-4 h-4 text-forest-800" />
          <span>Academic Marketplace Policy</span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-600">
          Your first 1:1 strategy call with any mentor is 100% free. Checkout steps run in Demo Mode without real charges.
        </p>
        <div className="text-[10px] text-slate-500 pt-1.5 border-t border-campus-border flex justify-between">
          <span>ScholarSphere</span>
          <span className="font-semibold text-forest-900">Academic FYP Demo</span>
        </div>
      </div>
    </div>
  );
}
