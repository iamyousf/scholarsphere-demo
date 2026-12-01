import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, History, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAtlasData } from '../atlas/atlasData';
import { getRecent, greeting, profileCompletion } from '../../utils/engagement';
import { Button, Countdown } from '../meridian';
import Ring from '../meridian/Ring';
import { Panel, PanelTitle } from '../ui/Primitives';

/** Fallback right-panel content when a page doesn't provide its own. */
export default function DefaultContext() {
  const { user } = useAuth();
  const { data } = useAtlasData();
  const recent = getRecent().slice(0, 3);
  const pc = user?.role === 'student' ? profileCompletion(user) : null;

  return (
    <>
      <Panel>
        <p className="font-display text-lg text-m-ink">{user ? greeting(user.name) : 'Welcome to ScholarSphere'}</p>
        {pc ? (
          <div className="mt-3">
            <Ring value={pc.percent} suffix="%" size={56} label="Profile completion" sublabel={pc.next ? pc.next.hint : 'Your profile is complete'} />
            {pc.next && (
              <Link to="/profile" className="m-focus mt-3 inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
                Finish profile <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            )}
          </div>
        ) : !user ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-m-body">Sign in to get explained match scores and book a free first call with an alumni mentor.</p>
            <Button to="/login" size="sm">Sign in</Button>
          </div>
        ) : null}
      </Panel>

      {recent.length > 0 && (
        <Panel>
          <PanelTitle icon={History}>Continue where you left off</PanelTitle>
          <ul className="space-y-1">
            {recent.map((r) => (
              <li key={r.href}>
                <Link to={r.href} className="m-focus flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs text-m-ink hover:bg-m-raised">
                  <span className="truncate">{r.title}</span>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider text-m-muted">{r.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {data?.closingSoon?.length > 0 && (
        <Panel>
          <PanelTitle icon={CalendarClock}>Next deadlines</PanelTitle>
          <ul className="space-y-2">
            {data.closingSoon.slice(0, 4).map((s) => (
              <li key={s.id}>
                <Link to={`/scholarships/${s.id}`} className="m-focus group block rounded-md px-2 py-1.5 hover:bg-m-raised">
                  <span className="block truncate text-xs font-semibold text-m-ink group-hover:text-m-teal">{s.title}</span>
                  <span className="mt-1 flex items-center justify-between text-[11px] text-m-muted">
                    {s.country}
                    <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} compact />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {data?.stats && (
        <Panel>
          <PanelTitle icon={Users}>On the platform</PanelTitle>
          <p className="text-sm leading-relaxed text-m-body">
            <span className="font-data text-m-teal">{data.stats.mentors_count}</span> alumni mentors in{' '}
            <span className="font-data text-m-ink">{data.totals.mentorCountries}</span> countries, and{' '}
            <span className="font-data text-m-gold">{data.totals.open + data.totals.closingSoon}</span> scholarships open now.
          </p>
          <p className="mt-2 text-[11px] text-m-muted">Mentor and student profiles are seeded demo data.</p>
        </Panel>
      )}
    </>
  );
}
