import { useEffect, useState } from 'react';
import api from '../../services/api';

// [longitude, latitude] anchors for the country names used in the database,
// plus `geo` = the matching name in world-atlas (for polygon highlight).
export const COUNTRIES = {
  Pakistan: { at: [69.3, 30.4] },
  USA: { at: [-98.5, 39.5], geo: 'United States of America' },
  UK: { at: [-1.8, 52.6], geo: 'United Kingdom' },
  UAE: { at: [54.3, 24.2], geo: 'United Arab Emirates' },
  Germany: { at: [10.4, 51.1] },
  Canada: { at: [-100.0, 56.0] },
  Australia: { at: [134.0, -25.5] },
  Netherlands: { at: [5.3, 52.2] },
  China: { at: [104.0, 35.0] },
  'South Korea': { at: [127.8, 36.4] },
  Turkey: { at: [35.2, 39.0] },
  Switzerland: { at: [8.2, 46.8] },
  Japan: { at: [138.3, 36.2] },
  Singapore: { at: [103.8, 1.35] },
  Sweden: { at: [16.0, 62.0] },
  France: { at: [2.4, 46.6] },
  Ireland: { at: [-8.0, 53.2] },
  Finland: { at: [26.0, 63.5] },
  Italy: { at: [12.5, 42.8] },
  Spain: { at: [-3.7, 40.2] },
  Norway: { at: [9.0, 61.0] },
  Denmark: { at: [9.5, 56.0] },
  Belgium: { at: [4.5, 50.6] },
  Austria: { at: [14.5, 47.5] },
  Hungary: { at: [19.5, 47.2] },
  'New Zealand': { at: [172.5, -41.5] },
  India: { at: [79.0, 22.0] },
  Malaysia: { at: [102.0, 4.2] },
};

/**
 * Where arcs start. Every seeded student studies at a Pakistani university
 * (FAST-NUCES, KEMU, IBA), so arcs read "our student community ↔ alumni
 * mentors abroad". The legend on screen states this exactly.
 */
export const COMMUNITY_HUB = 'Pakistan';

let cache = null;

async function load() {
  const [schRes, menRes, statsRes] = await Promise.allSettled([
    api.get('/scholarships'),
    api.get('/mentors'),
    api.get('/stats/overview'),
  ]);

  const scholarships = schRes.status === 'fulfilled' && Array.isArray(schRes.value.data) ? schRes.value.data : [];
  const mentors = menRes.status === 'fulfilled' && Array.isArray(menRes.value.data) ? menRes.value.data : [];
  const stats = statsRes.status === 'fulfilled' ? statsRes.value.data : null;

  const byCountry = new Map();
  const ensure = (name) => {
    if (!byCountry.has(name)) {
      byCountry.set(name, {
        name,
        at: COUNTRIES[name]?.at || null,
        geo: COUNTRIES[name]?.geo || name,
        scholarships: [],
        open: 0,
        closingSoon: 0,
        upcoming: 0,
        mentors: 0,
        nextDeadline: null,
      });
    }
    return byCountry.get(name);
  };

  for (const s of scholarships) {
    if (s.deadline_status === 'closed') continue;
    const c = ensure(s.country);
    c.scholarships.push(s);
    if (s.deadline_status === 'open') c.open += 1;
    if (s.deadline_status === 'closing_soon') c.closingSoon += 1;
    if (s.deadline_status === 'upcoming') c.upcoming += 1;
    const d = new Date(s.deadline);
    if (s.deadline_status !== 'upcoming' && (!c.nextDeadline || d < c.nextDeadline.date)) {
      c.nextDeadline = { date: d, days: s.days_remaining, title: s.title, id: s.id };
    }
  }
  for (const m of mentors) {
    if (m.country) ensure(m.country).mentors += 1;
  }

  const countries = [...byCountry.values()].filter((c) => c.at);
  countries.forEach((c) =>
    c.scholarships.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
  );

  const arcs = countries
    .filter((c) => c.mentors > 0 && c.name !== COMMUNITY_HUB)
    .map((c) => ({ from: COUNTRIES[COMMUNITY_HUB].at, to: c.at, weight: c.mentors, name: c.name }))
    .sort((a, b) => b.weight - a.weight);

  // Real series: number of scholarship deadlines in each of the next 12 months.
  const now = new Date();
  const deadlineSeries = Array.from({ length: 12 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + i + 1, 1);
    return scholarships.filter((s) => {
      const d = new Date(s.deadline);
      return d >= start && d < end;
    }).length;
  });

  const closingSoon = scholarships
    .filter((s) => s.deadline_status === 'closing_soon' || s.deadline_status === 'open')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  return {
    scholarships,
    mentors,
    countries,
    arcs,
    stats,
    deadlineSeries,
    closingSoon,
    totals: {
      scholarships: scholarships.length,
      closingSoon: scholarships.filter((s) => s.deadline_status === 'closing_soon').length,
      open: scholarships.filter((s) => s.deadline_status === 'open').length,
      mentorCountries: countries.filter((c) => c.mentors > 0).length,
    },
    ok: schRes.status === 'fulfilled' || menRes.status === 'fulfilled',
  };
}

/** Drop the cache (e.g. after saving a scholarship). */
export function invalidateAtlas() {
  cache = null;
}

/** Shared, cached public atlas data (scholarships + mentors + stats). */
export function useAtlasData() {
  const [state, setState] = useState(() => ({ data: null, loading: true }));

  useEffect(() => {
    let alive = true;
    if (!cache) cache = load().catch((e) => {
      cache = null;
      throw e;
    });
    cache
      .then((data) => alive && setState({ data, loading: false }))
      .catch(() => alive && setState({ data: null, loading: false }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
