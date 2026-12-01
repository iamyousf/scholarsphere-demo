import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  Gauge,
  GraduationCap,
  MessagesSquare,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import Atlas from '../components/atlas/Atlas';
import StatsStrip from '../components/atlas/StatsStrip';
import { useAtlasData } from '../components/atlas/atlasData';
import PublicTopBar from '../components/meridian/PublicTopBar';
import { Button, DemoTag, EASE, Reveal, Wordmark } from '../components/meridian';

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.24, delay, ease: EASE },
});

export default function LandingPage() {
  const { data, loading } = useAtlasData();
  const [activeCountry, setActiveCountry] = useState(null);

  const liveCountries = (data?.countries || [])
    .filter((c) => c.open + c.closingSoon + c.upcoming > 0)
    .sort((a, b) => b.scholarships.length - a.scholarships.length);
  const openTotal = data ? data.totals.open + data.totals.closingSoon : null;

  return (
    <div data-theme="dark" className="meridian min-h-screen font-sans antialiased">
      <PublicTopBar />

      {/* ------------------------------------------------------------ Hero */}
      <section className="relative flex min-h-[640px] h-[100svh] flex-col pt-[52px]" aria-labelledby="hero-title">
        <div className="absolute inset-0 top-[52px]">
          <Atlas data={data} mode="hero" active={activeCountry} onDismiss={() => setActiveCountry(null)} />
        </div>

        {/* Neutral scrims keep text off the animated map (DESIGN.md §8) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgb(var(--m-bg)) 0%, rgb(var(--m-bg) / 0.88) 34%, rgb(var(--m-bg) / 0) 62%)',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40"
          style={{ background: 'linear-gradient(0deg, rgb(var(--m-bg)) 10%, rgb(var(--m-bg) / 0) 100%)' }}
        />

        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 sm:px-6">
          <div className="pointer-events-auto max-w-xl py-10">
            <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-m-line bg-m-panel/90 px-3 py-1 text-xs text-m-body">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full rounded-full bg-m-gold opacity-60 animate-ping motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-m-gold" />
              </span>
              {openTotal == null ? (
                <span className="m-skeleton inline-block h-3 w-48" />
              ) : (
                <span>
                  <span className="font-data text-m-ink">{openTotal}</span> scholarships accepting applications in{' '}
                  <span className="font-data text-m-ink">{data.stats?.countries_count ?? liveCountries.length}</span> countries
                </span>
              )}
            </motion.p>

            <motion.h1
              id="hero-title"
              {...rise(0.05)}
              className="mt-5 font-display text-[2.6rem] leading-[1.04] font-medium tracking-tight text-m-ink sm:text-6xl"
            >
              Find the funding.
              <br />
              <span className="text-m-teal">Meet the people who won it.</span>
            </motion.h1>

            <motion.p {...rise(0.1)} className="mt-5 max-w-lg text-[15px] leading-relaxed text-m-body">
              ScholarSphere scores international scholarships against your profile, explains every point of the
              match, and connects you with alumni who hold DAAD, Chevening, Fulbright and Erasmus Mundus awards.
            </motion.p>

            <motion.div {...rise(0.15)} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/login" size="lg">
                Try the demo
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button to="/scholarships" variant="secondary" size="lg">
                Browse scholarships
              </Button>
            </motion.div>

            {/* Keyboard / screen-reader access to the map's country data */}
            {liveCountries.length > 0 && (
              <motion.div {...rise(0.2)} className="mt-9">
                <p id="country-list-label" className="m-label">Explore by country</p>
                <ul aria-labelledby="country-list-label" className="mt-2.5 flex flex-wrap gap-1.5">
                  {liveCountries.map((c) => {
                    const on = activeCountry === c.name;
                    return (
                      <li key={c.name}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => setActiveCountry(on ? null : c.name)}
                          onMouseEnter={() => setActiveCountry(c.name)}
                          className={`m-focus inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-150 ${
                            on
                              ? 'border-m-teal/60 bg-m-teal/10 text-m-ink'
                              : 'border-m-line bg-m-panel/90 text-m-body hover:border-m-line-strong hover:text-m-ink'
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`h-1.5 w-1.5 rounded-full ${c.closingSoon > 0 ? 'bg-m-coral' : 'bg-m-gold'}`}
                          />
                          {c.name}
                          <span className="font-data text-m-muted">{c.scholarships.length}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="pointer-events-none relative z-10 mx-auto hidden w-full max-w-7xl justify-end px-6 pb-3 md:flex">
          <MapLegend />
        </div>

        <StatsStrip data={data} loading={loading} className="relative z-10" />
      </section>

      {/* ---------------------------------------------------- How it works */}
      <section className="border-t border-m-line" aria-labelledby="how-title">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="m-label">How it works</p>
            <h2 id="how-title" className="mt-2 max-w-2xl font-display text-3xl font-medium tracking-tight text-m-ink sm:text-4xl">
              A clear path from shortlist to application.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Gauge,
                tone: 'text-m-gold',
                title: 'Matches you can read',
                body: 'Each scholarship gets a 0–100 score against your profile, and every point is explained: field +30, country +25, GPA +20, degree +15, full funding +10.',
              },
              {
                icon: MessagesSquare,
                tone: 'text-m-teal',
                title: 'Alumni who have been there',
                body: 'Connect with mentors who hold the scholarship you want. Your first live call with any mentor is free.',
              },
              {
                icon: ShieldCheck,
                tone: 'text-m-teal',
                title: 'Trust you can check',
                body: 'Only students with a completed session can review a mentor. "Feedback Verified" needs 5+ real reviews averaging 4.3+ and no upheld complaints.',
              },
            ].map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <motion.article
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18 }}
                  className="m-panel m-ticks h-full p-6 transition-colors duration-150 hover:border-m-line-strong"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-data text-xs text-m-muted">0{i + 1}</span>
                    <f.icon className={`h-5 w-5 ${f.tone}`} strokeWidth={1.75} aria-hidden />
                  </div>
                  <h3 className="mt-5 text-[17px] font-semibold text-m-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-m-body">{f.body}</p>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- Real deadlines */}
      <section className="border-t border-m-line" aria-labelledby="deadline-title">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="m-label">Next deadlines</p>
              <h2 id="deadline-title" className="mt-2 font-display text-3xl font-medium tracking-tight text-m-ink sm:text-4xl">
                Real dates, from official sources.
              </h2>
            </div>
            <Link to="/scholarships" className="m-focus inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-m-teal hover:underline">
              All scholarships <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {loading &&
              [0, 1, 2].map((i) => <div key={i} className="m-skeleton h-72 rounded-xl" />)}
            {!loading &&
              (data?.closingSoon || []).slice(0, 3).map((s, i) => <DeadlineCard key={s.id} s={s} i={i} />)}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Demo note */}
      <section className="border-t border-m-line">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <Reveal className="m-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <DemoTag className="mt-0.5" />
              <p className="max-w-2xl text-sm leading-relaxed text-m-body">
                This is a university final-year project demo. Mentor and student profiles, reviews and service
                requests marked <span className="font-semibold text-m-demo">Demo</span> are seeded sample data.
                Scholarships link to their official program pages.
              </p>
            </div>
            <Button to="/login" variant="secondary">
              Use a demo account
            </Button>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-m-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-m-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Wordmark />
          <nav aria-label="Footer" className="flex gap-5">
            <Link className="m-focus rounded hover:text-m-ink" to="/scholarships">Scholarships</Link>
            <Link className="m-focus rounded hover:text-m-ink" to="/mentors">Mentors</Link>
            <Link className="m-focus rounded hover:text-m-ink" to="/login">Sign in</Link>
          </nav>
          <p className="inline-flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden /> Final Year Project demonstration
          </p>
        </div>
      </footer>
    </div>
  );
}

export function MapLegend({ className = '' }) {
  return (
    <div className={`m-panel bg-m-panel/90 px-3 py-2 text-[11px] text-m-body ${className}`}>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-m-gold" aria-hidden />Open scholarships</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-m-coral" aria-hidden />Closing within 30 days</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full border border-m-gold" aria-hidden />Upcoming</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-m-teal" aria-hidden />Alumni mentors</li>
        <li className="flex items-center gap-1.5">
          <span className="h-px w-4 bg-m-teal" aria-hidden />
          Arcs: our student community (Pakistan) to mentor host countries
        </li>
      </ul>
    </div>
  );
}

function DeadlineCard({ s, i }) {
  const closing = s.deadline_status === 'closing_soon';
  const date = new Date(s.deadline).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Reveal delay={i * 0.05}>
      <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.18 }} className="h-full">
        <Link
          to={`/scholarships/${s.id}`}
          className="m-focus group flex h-full flex-col overflow-hidden rounded-xl border border-m-line bg-m-panel transition-colors duration-150 hover:border-m-line-strong"
        >
          <div className="relative h-36 overflow-hidden bg-m-raised">
            {s.image_url && (
              <img
                src={s.image_url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover opacity-80 grayscale-[35%] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            )}
            <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(0deg, rgb(var(--m-panel)) 0%, rgb(var(--m-panel) / 0.1) 70%)' }} />
            <span
              className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                closing ? 'border-m-coral/50 bg-m-bg/85 text-m-coral' : 'border-m-gold/50 bg-m-bg/85 text-m-gold'
              }`}
            >
              <CalendarClock className="h-3 w-3" aria-hidden />
              <span className="font-data">{s.days_remaining}</span> days left
            </span>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <h3 className="text-[15px] font-semibold leading-snug text-m-ink group-hover:text-m-teal">{s.title}</h3>
            <p className="mt-1 text-xs text-m-muted">{s.provider}</p>
            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-m-body">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" aria-hidden />{s.country}</span>
              <span>Deadline <span className="font-data text-m-gold">{date}</span></span>
            </div>
          </div>
        </Link>
      </motion.div>
    </Reveal>
  );
}
