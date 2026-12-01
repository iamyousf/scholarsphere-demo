import React from 'react';
import { useAtlasData } from '../atlas/atlasData';
import { AnimatedNumber, DemoTag, Sparkline } from '../meridian';

/** 48px bottom stats strip for the app shell (lg and up). Real data only. */
export default function CompactStats() {
  const { data } = useAtlasData();
  if (!data) return null;
  const s = data.stats || {};
  const t = data.totals;

  const items = [
    { label: 'Scholarships', value: s.scholarships_count, tone: 'text-m-ink', spark: data.deadlineSeries },
    { label: 'Open', value: t.open, tone: 'text-m-gold', dot: 'bg-m-gold' },
    { label: 'Closing ≤30d', value: t.closingSoon, tone: 'text-m-coral', dot: 'bg-m-coral' },
    { label: 'Countries', value: s.countries_count, tone: 'text-m-ink' },
    { label: 'Mentors', value: s.mentors_count, tone: 'text-m-teal', dot: 'bg-m-teal' },
    { label: 'Students', value: s.students_count, tone: 'text-m-ink' },
  ];

  return (
    <div
      role="region"
      aria-label="Platform statistics"
      className="fixed bottom-0 left-16 right-0 z-30 hidden h-12 items-center gap-1 border-t border-m-line bg-m-bg/95 px-4 lg:flex"
    >
      {items.map((it) => (
        <div key={it.label} className="flex h-8 items-center gap-2 border-r border-m-line px-4 last:border-r-0">
          {it.dot && <span className={`h-1.5 w-1.5 rounded-full ${it.dot}`} aria-hidden />}
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">{it.label}</span>
          <AnimatedNumber value={it.value} className={`text-sm font-medium ${it.tone}`} />
          {it.spark && <Sparkline values={it.spark} className="h-5 w-16" label="Scholarship deadlines per month, next 12 months" />}
        </div>
      ))}
      <DemoTag className="ml-auto" label="Profiles are demo data" />
    </div>
  );
}
