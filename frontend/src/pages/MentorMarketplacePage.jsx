import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe2, RefreshCw, Search, ShieldCheck, Sparkles, Users, X } from 'lucide-react';
import MentorCard from '../components/MentorCard';
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, PanelTitle } from '../components/ui/Primitives';
import { Button, Chip, staggerChild, staggerParent } from '../components/meridian';
import { ContextPanel } from '../components/shell/ShellContext';
import api from '../services/api';

const CATEGORIES = ['All', 'SOP review', 'Visa guidance', 'Interview prep', 'Recommendation letter help', 'University shortlisting', 'Scholarship application review'];
const COUNTRIES = [['All', 'All countries'], ['Germany', 'Germany'], ['UK', 'United Kingdom'], ['Canada', 'Canada'], ['USA', 'United States'], ['Switzerland', 'Switzerland'], ['Singapore', 'Singapore'], ['Netherlands', 'Netherlands'], ['Australia', 'Australia'], ['Turkey', 'Turkey'], ['South Korea', 'South Korea'], ['UAE', 'UAE']];
const FIELDS = ['All', 'Computer Science', 'Data Science', 'Engineering', 'Business', 'Medicine', 'Public Health', 'Law', 'Architecture'];

export default function MentorMarketplacePage() {
  const [searchParams] = useSearchParams();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [field, setField] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const fetchMentors = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (country !== 'All') params.country = country;
      if (field !== 'All') params.field_of_study = field;
      const res = await api.get('/mentors', { params });
      setMentors(res.data || []);
    } catch (e) {
      console.error('Failed to load mentors:', e);
      setError(e.response?.data?.error || 'Failed to load alumni mentors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, country, field]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMentors();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setCountry('All');
    setField('All');
    setVerifiedOnly(false);
  };

  const shown = verifiedOnly ? mentors.filter((m) => m.feedback_verified) : mentors;
  const anyFilter = category !== 'All' || country !== 'All' || field !== 'All' || !!search || verifiedOnly;

  const byCountry = useMemo(() => {
    const m = new Map();
    mentors.forEach((x) => m.set(x.country, (m.get(x.country) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [mentors]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Mentors"
        title="Alumni who hold the award"
        subtitle="Scholarship recipients at TU Munich, Toronto, Oxford, LSE and more. Your first live call with any mentor is free."
        action={
          <Button variant="secondary" size="sm" onClick={fetchMentors} aria-label="Refresh mentors">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      <Panel>
        <form onSubmit={handleSearchSubmit} role="search" className="flex gap-2">
          <label htmlFor="mentor-search" className="sr-only">Search mentors</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m-muted" aria-hidden />
            <input
              id="mentor-search"
              type="search"
              placeholder="Name, university, scholarship or keyword…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="m-input h-11 pl-9"
            />
          </div>
          <Button type="submit" size="lg">Search</Button>
        </form>

        <div className="mt-4">
          <p className="m-label mb-2">Service</p>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {CATEGORIES.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(c)} className="shrink-0">
                {c === 'All' ? 'All services' : c}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="m-country" className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">Host country</label>
            <select id="m-country" value={country} onChange={(e) => setCountry(e.target.value)} className="m-input h-9 py-0 text-xs">
              {COUNTRIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="m-field" className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">Field of study</label>
            <select id="m-field" value={field} onChange={(e) => setField(e.target.value)} className="m-input h-9 py-0 text-xs">
              {FIELDS.map((f) => <option key={f} value={f}>{f === 'All' ? 'All fields' : f}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-m-line bg-m-raised px-3 text-xs text-m-body">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--m-teal))]" />
              Feedback Verified only
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-m-line pt-3">
          <p className="text-xs text-m-body" aria-live="polite">
            {loading ? 'Searching…' : (
              <>
                <span className="font-data text-m-ink">{shown.length}</span> mentor{shown.length === 1 ? '' : 's'}
                {anyFilter && <span className="text-m-muted"> match your filters</span>}
              </>
            )}
          </p>
          {anyFilter && (
            <button type="button" onClick={handleResetFilters} className="m-focus inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
              <X className="h-3.5 w-3.5" aria-hidden /> Reset filters
            </button>
          )}
        </div>
      </Panel>

      <div className="flex items-start gap-3 rounded-xl border border-m-teal/35 bg-m-teal/[0.07] px-4 py-3 text-xs text-m-ink">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-m-teal" aria-hidden />
        <p>
          <strong>First strategy call free.</strong> Your first 1:1 session with any mentor is <span className="font-data">$0.00</span> once they accept your connection request.
        </p>
      </div>

      {loading ? (
        <LoadingState message="Loading alumni mentors…" rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMentors} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No mentors match these filters"
          description="Try a broader service or a neighbouring host country. Mentors often cover several programs."
          action={<Button size="sm" onClick={handleResetFilters}>Clear filters</Button>}
        />
      ) : (
        <motion.div variants={staggerParent} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2">
          {shown.map((m, i) => (
            <motion.div key={m.id} variants={i < 8 ? staggerChild : undefined}>
              <MentorCard mentor={m} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <ContextPanel>
        <Panel>
          <PanelTitle>How it works</PanelTitle>
          <ol className="space-y-3 text-xs">
            {[
              ['Connect', 'Send a short note. The mentor accepts or declines.'],
              ['First call free', 'Book a 30 or 60 minute call at $0.00 with each new mentor.'],
              ['Book services', 'SOP reviews, visa guidance and mock interviews, delivered async.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-m-teal/50 font-data text-[11px] text-m-teal">{i + 1}</span>
                <span><span className="font-semibold text-m-ink">{t}.</span> <span className="text-m-body">{d}</span></span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel>
          <PanelTitle icon={ShieldCheck}>Feedback Verified</PanelTitle>
          <p className="text-xs leading-relaxed text-m-body">
            Shown only when a mentor has <span className="font-data text-m-ink">5+</span> reviews from students with a completed session, an average of{' '}
            <span className="font-data text-m-ink">4.3+</span>, and no upheld complaints. Seeded sample reviews never count.
          </p>
        </Panel>
        {byCountry.length > 0 && (
          <Panel>
            <PanelTitle icon={Globe2}>Where they study</PanelTitle>
            <ul className="space-y-1">
              {byCountry.map(([c, n]) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => setCountry(country === c ? 'All' : c)}
                    aria-pressed={country === c}
                    className={`m-focus flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${country === c ? 'bg-m-teal/10 text-m-ink' : 'text-m-body hover:bg-m-raised'}`}
                  >
                    <span className="w-24 truncate">{c}</span>
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-m-line">
                      <span className="block h-full rounded-full bg-m-teal" style={{ width: `${(n / byCountry[0][1]) * 100}%` }} />
                    </span>
                    <span className="w-5 text-right font-data text-m-muted">{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </ContextPanel>
    </div>
  );
}
