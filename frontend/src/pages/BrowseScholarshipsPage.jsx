import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Globe2, RefreshCw, Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import ScholarshipCompareModal from '../components/ScholarshipCompareModal';
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, PanelTitle } from '../components/ui/Primitives';
import { Button, staggerChild, staggerParent } from '../components/meridian';
import Tabs from '../components/meridian/Tabs';
import Modal from '../components/meridian/Modal';
import { ContextPanel } from '../components/shell/ShellContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const FEATURED_UNIVERSITIES = [
  { name: 'Stanford (Knight-Hennessy)', query: 'Stanford', location: 'California, USA', image: '/campuses/usa.jpg', note: 'Full graduate funding for global cohorts' },
  { name: 'Harvard fellowships', query: 'Harvard', location: 'Massachusetts, USA', image: '/campuses/stem.jpg', note: 'Griffin GSAS PhD and environmental grants' },
  { name: 'German universities', query: 'Germany', countryFilter: 'Germany', location: 'Munich, Berlin and nationwide', image: '/campuses/germany.jpg', note: 'DAAD STEM, TUM waivers and foundations' },
];
const PHOTO_CREDIT = 'Campus photos via Unsplash (representative academic imagery)';

const MONTHS = [
  { value: 'All', label: 'Any month' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: new Date(2000, i, 1).toLocaleDateString(undefined, { month: 'long' }),
  })),
];

const COUNTRIES = [
  ['All', 'All countries'], ['Germany', 'Germany'], ['UK', 'United Kingdom'], ['Canada', 'Canada'], ['USA', 'United States'],
  ['Turkey', 'Turkey'], ['China', 'China'], ['Australia', 'Australia'], ['Netherlands', 'Netherlands'], ['South Korea', 'South Korea'], ['UAE', 'UAE'],
];
const FIELDS = ['All', 'Computer Science', 'Data Science', 'Engineering', 'Business', 'Medicine', 'Public Health', 'Law', 'Architecture'];

export default function BrowseScholarshipsPage() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState('All');
  const [field, setField] = useState('All');
  const [degreeLevel, setDegreeLevel] = useState('All');
  const [fundingType, setFundingType] = useState('All');
  const [intake, setIntake] = useState('All');
  const [month, setMonth] = useState('All');
  const [statusTab, setStatusTab] = useState('all');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const fetchScholarships = async (overrideParams = null) => {
    setLoading(true);
    setError('');
    try {
      const sVal = overrideParams?.search !== undefined ? overrideParams.search : search;
      const cVal = overrideParams?.country !== undefined ? overrideParams.country : country;
      const params = {};
      if (sVal) params.search = sVal;
      if (cVal !== 'All') params.country = cVal;
      if (field !== 'All') params.field = field;
      if (degreeLevel !== 'All') params.degree_level = degreeLevel;
      if (fundingType !== 'All') params.funding_type = fundingType;
      if (intake !== 'All') params.intake = intake;
      if (month !== 'All') params.month = month;
      const res = await api.get('/scholarships', { params });
      setScholarships(res.data || []);
    } catch (e) {
      console.error('Failed to load scholarships:', e);
      setError(e.response?.data?.error || 'Failed to load scholarships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, field, degreeLevel, fundingType, intake, month]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchScholarships();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCountry('All');
    setField('All');
    setDegreeLevel('All');
    setFundingType('All');
    setIntake('All');
    setMonth('All');
    setStatusTab('all');
    fetchScholarships({ search: '', country: 'All' });
  };

  const handleFeaturedClick = (banner) => {
    if (banner.countryFilter) {
      setSearch('');
      setCountry(banner.countryFilter);
    } else {
      setCountry('All');
      setSearch(banner.query);
      fetchScholarships({ search: banner.query, country: 'All' });
    }
  };

  const handleCompareToggle = (scholarship) => {
    setCompareList((prev) => {
      const exists = prev.some((item) => item.id === scholarship.id);
      if (exists) return prev.filter((item) => item.id !== scholarship.id);
      if (prev.length >= 3) {
        toast.info('You can compare up to 3 scholarships side-by-side.');
        return prev;
      }
      return [...prev, scholarship];
    });
  };

  const getWindowStatus = (s) => {
    if (s.deadline_status) return s.deadline_status;
    if (s.opens_at && new Date(s.opens_at) > new Date()) return 'upcoming';
    if (s.is_closing_soon || (s.days_remaining >= 0 && s.days_remaining <= 30)) return 'closing_soon';
    if (s.days_remaining >= 0) return 'open';
    return 'closed';
  };

  const closingSoonList = scholarships.filter((s) => getWindowStatus(s) === 'closing_soon');
  const openList = scholarships.filter((s) => getWindowStatus(s) === 'open');
  const upcomingList = scholarships.filter((s) => getWindowStatus(s) === 'upcoming');
  const filteredByStatus = statusTab === 'all' ? scholarships : scholarships.filter((s) => getWindowStatus(s) === statusTab);

  const activeFilterCount = [country, field, degreeLevel, fundingType, intake, month].filter((v) => v !== 'All').length;
  const anyFilter = activeFilterCount > 0 || !!search || statusTab !== 'all';

  const byCountry = useMemo(() => {
    const m = new Map();
    scholarships.forEach((s) => m.set(s.country, (m.get(s.country) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [scholarships]);

  const filterFields = (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[
        { id: 'f-country', label: 'Country', value: country, set: setCountry, options: COUNTRIES },
        { id: 'f-field', label: 'Field of study', value: field, set: setField, options: FIELDS.map((f) => [f, f === 'All' ? 'All fields' : f]) },
        { id: 'f-degree', label: 'Degree level', value: degreeLevel, set: setDegreeLevel, options: [['All', 'All levels'], ['graduate', 'Graduate (Masters/PhD)'], ['undergraduate', 'Undergraduate']] },
        { id: 'f-funding', label: 'Funding', value: fundingType, set: setFundingType, options: [['All', 'All funding'], ['full', 'Full funding'], ['partial', 'Partial funding']] },
        { id: 'f-intake', label: 'Intake', value: intake, set: setIntake, options: [['All', 'All intakes'], ['Fall', 'Fall'], ['Spring', 'Spring'], ['Rolling', 'Rolling'], ['Unknown', 'Unknown']] },
        { id: 'f-month', label: 'Deadline month', value: month, set: setMonth, options: MONTHS.map((m) => [m.value, m.label]) },
      ].map((f) => (
        <div key={f.id}>
          <label htmlFor={f.id} className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">
            {f.label}
          </label>
          <select id={f.id} value={f.value} onChange={(e) => f.set(e.target.value)} className="m-input h-9 py-0 text-xs">
            {f.options.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Directory"
        title="Scholarships"
        subtitle="International awards with official apply links and real application windows."
        action={
          <>
            {compareList.length > 0 && (
              <Button size="sm" onClick={() => setCompareOpen(true)}>
                <Scale className="h-3.5 w-3.5" aria-hidden /> Compare <span className="font-data">{compareList.length}/3</span>
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => fetchScholarships()} aria-label="Refresh list">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
            </Button>
          </>
        }
      />

      {/* Search + filters */}
      <Panel>
        <form onSubmit={handleSearchSubmit} role="search" className="flex gap-2">
          <label htmlFor="sch-search" className="sr-only">Search scholarships</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m-muted" aria-hidden />
            <input
              id="sch-search"
              type="search"
              placeholder="Search Harvard, TU Munich, DAAD, Computer Science…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="m-input h-11 pl-9"
            />
          </div>
          <Button type="submit" size="lg" className="hidden sm:inline-flex">Search</Button>
          <Button type="button" variant="secondary" size="lg" className="sm:hidden" onClick={() => setFiltersOpen(true)} aria-label={`Filters${activeFilterCount ? `, ${activeFilterCount} active` : ''}`}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            {activeFilterCount > 0 && <span className="font-data text-xs">{activeFilterCount}</span>}
          </Button>
        </form>
        <div className="mt-4 hidden sm:block">{filterFields}</div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-m-line pt-3">
          <p className="text-xs text-m-body" aria-live="polite">
            {loading ? 'Searching…' : (
              <>
                <span className="font-data text-m-ink">{filteredByStatus.length}</span> result{filteredByStatus.length === 1 ? '' : 's'}
                {anyFilter && <span className="text-m-muted"> · filtered</span>}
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

      {/* Featured tracks */}
      <section aria-labelledby="featured-title">
        <div className="mb-2 flex items-end justify-between gap-2">
          <h2 id="featured-title" className="m-label">Featured university tracks</h2>
          <span className="hidden text-[10.5px] text-m-muted sm:inline">{PHOTO_CREDIT}</span>
        </div>
        <motion.div variants={staggerParent} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-3">
          {FEATURED_UNIVERSITIES.map((uni) => (
            <motion.button
              key={uni.name}
              type="button"
              variants={staggerChild}
              whileHover={{ y: -2 }}
              onClick={() => handleFeaturedClick(uni)}
              className="m-focus group relative h-32 overflow-hidden rounded-xl border border-m-line text-left"
            >
              <img src={uni.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none" />
              <span aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(13 17 20 / 0.15) 0%, rgb(13 17 20 / 0.88) 100%)' }} />
              <span className="absolute inset-x-3 bottom-3">
                <span className="block font-display text-base font-medium text-white">{uni.name}</span>
                <span className="block truncate text-[11px] text-white/80">{uni.note}</span>
              </span>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Window tabs + results */}
      <section aria-label="Results" className="space-y-3">
        <Tabs
          value={statusTab}
          onChange={setStatusTab}
          tabs={[
            { id: 'all', label: 'All', count: scholarships.length },
            { id: 'open', label: 'Open now', count: openList.length },
            { id: 'closing_soon', label: 'Closing soon', count: closingSoonList.length },
            { id: 'upcoming', label: 'Opening later', count: upcomingList.length },
          ]}
        />

        {loading ? (
          <LoadingState message="Loading scholarships…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchScholarships()} />
        ) : filteredByStatus.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No scholarships match these filters"
            description="Try a wider country, intake or deadline month. Many programs open their next cycle within a few months."
            action={<Button size="sm" onClick={handleResetFilters}>Clear filters</Button>}
          />
        ) : (
          <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-3">
            {filteredByStatus.map((s, i) => (
              <motion.div key={s.id} variants={i < 8 ? staggerChild : undefined}>
                <ScholarshipCard
                  scholarship={s}
                  onSaveToggle={() => refreshUser()}
                  isCompared={compareList.some((c) => c.id === s.id)}
                  onCompareToggle={handleCompareToggle}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
        <p className="pt-1 text-center text-[11px] text-m-muted">ScholarSphere is an independent platform and is not affiliated with any university.</p>
      </section>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        variant="right"
        title="Filters"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>Reset</Button>
            <Button size="sm" onClick={() => setFiltersOpen(false)}>
              Show <span className="font-data">{filteredByStatus.length}</span> results
            </Button>
          </>
        }
      >
        {filterFields}
      </Modal>

      <ScholarshipCompareModal isOpen={compareOpen} onClose={() => setCompareOpen(false)} scholarships={compareList} />

      <ContextPanel>
        <Panel>
          <PanelTitle icon={Scale}>Compare tray</PanelTitle>
          {compareList.length === 0 ? (
            <p className="text-xs leading-relaxed text-m-body">Pick up to 3 programs with “Compare” to see coverage, GPA and documents side by side.</p>
          ) : (
            <>
              <ul className="space-y-1.5">
                {compareList.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded-md bg-m-raised/60 px-2.5 py-1.5 text-xs text-m-ink">
                    <span className="truncate">{s.title}</span>
                    <button type="button" onClick={() => handleCompareToggle(s)} aria-label={`Remove ${s.title} from comparison`} className="m-focus rounded p-0.5 text-m-muted hover:text-m-ink">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              <Button size="sm" className="mt-3 w-full" onClick={() => setCompareOpen(true)}>Compare now</Button>
            </>
          )}
        </Panel>
        {byCountry.length > 0 && (
          <Panel>
            <PanelTitle icon={Globe2}>By country</PanelTitle>
            <ul className="space-y-1">
              {byCountry.map(([c, n]) => {
                const max = byCountry[0][1];
                return (
                  <li key={c}>
                    <button
                      type="button"
                      onClick={() => setCountry(country === c ? 'All' : c)}
                      aria-pressed={country === c}
                      className={`m-focus flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${country === c ? 'bg-m-teal/10 text-m-ink' : 'text-m-body hover:bg-m-raised'}`}
                    >
                      <span className="w-24 truncate">{c}</span>
                      <span className="h-1 flex-1 overflow-hidden rounded-full bg-m-line">
                        <span className="block h-full rounded-full bg-m-gold" style={{ width: `${(n / max) * 100}%` }} />
                      </span>
                      <span className="w-5 text-right font-data text-m-muted">{n}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
      </ContextPanel>
    </div>
  );
}
