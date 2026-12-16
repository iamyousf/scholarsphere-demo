const { URL } = require('url');

const USER_AGENT = 'ScholarSphereUpdateAgent/1.0 (+https://scholarsphere.local/transparency)';
const MIN_HOST_INTERVAL_MS = 1050;
const FETCH_TIMEOUT_MS = 7000;

const lastHostHit = new Map();
const robotsCache = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForHostRateLimit(hostname) {
  const now = Date.now();
  const prev = lastHostHit.get(hostname) || 0;
  const elapsed = now - prev;
  if (elapsed < MIN_HOST_INTERVAL_MS) {
    await sleep(MIN_HOST_INTERVAL_MS - elapsed);
  }
  lastHostHit.set(hostname, Date.now());
}

function parseRobotsDisallowPaths(robotsTxt) {
  const lines = String(robotsTxt || '').split(/\r?\n/);
  let applies = false;
  const disallowed = [];

  for (const rawLine of lines) {
    const line = rawLine.split('#')[0].trim();
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === 'user-agent') {
      const ua = val.toLowerCase();
      applies = ua === '*' || ua.includes('scholarsphere');
    } else if (applies && key === 'disallow' && val) {
      disallowed.push(val);
    }
  }
  return disallowed;
}

async function checkRobotsPermission(targetUrl) {
  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch (e) {
    return { allowed: false, reason: 'Malformed official_url.' };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { allowed: false, reason: `Unsupported protocol: ${parsed.protocol}` };
  }

  const origin = parsed.origin;
  const pathWithQuery = `${parsed.pathname}${parsed.search}`;

  if (!robotsCache.has(origin)) {
    try {
      await waitForHostRateLimit(parsed.hostname);
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), 4500);
      const res = await fetch(`${origin}/robots.txt`, {
        headers: { 'User-Agent': USER_AGENT },
        signal: ac.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const txt = await res.text();
        robotsCache.set(origin, parseRobotsDisallowPaths(txt));
      } else {
        robotsCache.set(origin, []);
      }
    } catch (e) {
      // If robots.txt itself fails to fetch (DNS/timeout), allow main fetch to report clear network error
      robotsCache.set(origin, []);
    }
  }

  const disallowList = robotsCache.get(origin) || [];
  for (const rule of disallowList) {
    if (rule === '/' || (rule.startsWith('/') && pathWithQuery.startsWith(rule))) {
      return { allowed: false, reason: `Disallowed by robots.txt rule "${rule}" on ${parsed.hostname}` };
    }
  }
  return { allowed: true };
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCandidates(plainText, scholarship) {
  const text = plainText.slice(0, 60000);
  const proposals = {};
  const diff = [];

  // 1. Deadline extraction near deadline/closing cues
  const deadlineRe =
    /(?:deadline|closing date|apply by|applications close|due date)[^.\n]{0,70}?(\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+202[6-8]\b|\b\d{4}-\d{2}-\d{2}\b)/i;
  const dMatch = text.match(deadlineRe);
  if (dMatch && dMatch[1]) {
    const parsedDate = new Date(dMatch[1]);
    if (!Number.isNaN(parsedDate.getTime()) && parsedDate > new Date('2026-01-01')) {
      const isoNew = parsedDate.toISOString().slice(0, 10);
      const isoOld = new Date(scholarship.deadline).toISOString().slice(0, 10);
      if (isoNew !== isoOld) {
        proposals.proposed_deadline = parsedDate;
        diff.push({
          field: 'deadline',
          label: 'Application Deadline',
          before: isoOld,
          after: isoNew,
          snippet: dMatch[0].slice(0, 140),
        });
      }
    }
  }

  // 2. Amount / funding cue extraction
  const amountRe =
    /(?:stipend|monthly allowance|scholarship covers|award amount|living allowance|full tuition)[^.\n]{0,110}/i;
  const aMatch = text.match(amountRe);
  if (aMatch && aMatch[0]) {
    const snippet = aMatch[0].trim();
    const hasCurrencyOrFull = /(?:EUR|€|USD|\$|GBP|£|full tuition|monthly)/i.test(snippet);
    if (
      hasCurrencyOrFull &&
      snippet.length >= 20 &&
      !scholarship.amount_description.toLowerCase().includes(snippet.slice(0, 28).toLowerCase())
    ) {
      const proposedAmt = snippet.slice(0, 140);
      proposals.proposed_amount_description = proposedAmt;
      diff.push({
        field: 'amount_description',
        label: 'Funding / Amount Description',
        before: scholarship.amount_description,
        after: proposedAmt,
        snippet: proposedAmt,
      });
    }
  }

  // 3. GPA eligibility cue extraction (strictly <= 4.0 normalized mention)
  const gpaRe = /(?:minimum\s+gpa|min\.?\s*gpa|gpa\s*(?:of|at least|>=))[^0-9]{0,15}([23]\.\d{1,2}|4\.00?)/i;
  const gMatch = text.match(gpaRe);
  if (gMatch && gMatch[1]) {
    const parsedGpa = Number(parseFloat(gMatch[1]).toFixed(2));
    if (!Number.isNaN(parsedGpa) && parsedGpa >= 2.0 && parsedGpa <= 4.0 && parsedGpa !== scholarship.min_gpa_required) {
      proposals.proposed_min_gpa_required = parsedGpa;
      diff.push({
        field: 'min_gpa_required',
        label: 'Minimum GPA Requirement',
        before: String(scholarship.min_gpa_required),
        after: String(parsedGpa),
        snippet: gMatch[0].slice(0, 120),
      });
    }
  }

  return { proposals, diff };
}

/**
 * Checks a single scholarship's `official_url`, updates ONLY `last_checked`,
 * and creates a `ScholarshipUpdateProposal` for Admin approval (never mutates live data).
 */
async function checkScholarshipSource(prisma, scholarship) {
  const checkedAt = new Date();

  // Record check timestamp only — live scholarship data remains untouched until Admin approves
  await prisma.scholarship.update({
    where: { id: scholarship.id },
    data: { last_checked: checkedAt },
  });

  if (!scholarship.official_url) {
    return prisma.scholarshipUpdateProposal.create({
      data: {
        scholarship_id: scholarship.id,
        source_url: 'Unknown',
        status: 'logged',
        fetch_status: 'fetch_error',
        fetch_error: 'No official_url configured for this scholarship.',
        diff_json: '[]',
        checked_at: checkedAt,
      },
      include: { scholarship: true },
    });
  }

  const robots = await checkRobotsPermission(scholarship.official_url);
  if (!robots.allowed) {
    return prisma.scholarshipUpdateProposal.create({
      data: {
        scholarship_id: scholarship.id,
        source_url: scholarship.official_url,
        status: 'logged',
        fetch_status: 'robots_blocked',
        fetch_error: robots.reason,
        diff_json: '[]',
        checked_at: checkedAt,
      },
      include: { scholarship: true },
    });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(scholarship.official_url);
  } catch (e) {
    return prisma.scholarshipUpdateProposal.create({
      data: {
        scholarship_id: scholarship.id,
        source_url: scholarship.official_url,
        status: 'logged',
        fetch_status: 'fetch_error',
        fetch_error: 'Invalid official_url format.',
        diff_json: '[]',
        checked_at: checkedAt,
      },
      include: { scholarship: true },
    });
  }

  try {
    await waitForHostRateLimit(parsedUrl.hostname);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), FETCH_TIMEOUT_MS);
    const res = await fetch(scholarship.official_url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: ac.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return prisma.scholarshipUpdateProposal.create({
        data: {
          scholarship_id: scholarship.id,
          source_url: scholarship.official_url,
          status: 'logged',
          fetch_status: 'fetch_error',
          http_status: res.status,
          fetch_error: `HTTP ${res.status} ${res.statusText || 'Error'} returned by official host.`,
          diff_json: '[]',
          checked_at: checkedAt,
        },
        include: { scholarship: true },
      });
    }

    const html = await res.text();
    const plain = stripHtml(html);
    const { proposals, diff } = extractCandidates(plain, scholarship);

    if (diff.length === 0) {
      return prisma.scholarshipUpdateProposal.create({
        data: {
          scholarship_id: scholarship.id,
          source_url: scholarship.official_url,
          status: 'logged',
          fetch_status: 'no_changes',
          http_status: res.status,
          diff_json: '[]',
          checked_at: checkedAt,
        },
        include: { scholarship: true },
      });
    }

    // Expire any older pending proposals for the same scholarship so Admin reviews the freshest diff
    await prisma.scholarshipUpdateProposal.updateMany({
      where: { scholarship_id: scholarship.id, status: 'pending' },
      data: { status: 'superseded' },
    });

    return prisma.scholarshipUpdateProposal.create({
      data: {
        scholarship_id: scholarship.id,
        source_url: scholarship.official_url,
        status: 'pending',
        fetch_status: 'ok',
        http_status: res.status,
        ...proposals,
        diff_json: JSON.stringify(diff),
        checked_at: checkedAt,
      },
      include: { scholarship: true },
    });
  } catch (err) {
    const errMsg =
      err.name === 'AbortError'
        ? `Request timed out after ${FETCH_TIMEOUT_MS / 1000}s.`
        : `Network/fetch failure: ${err.message}`;
    return prisma.scholarshipUpdateProposal.create({
      data: {
        scholarship_id: scholarship.id,
        source_url: scholarship.official_url,
        status: 'logged',
        fetch_status: 'fetch_error',
        fetch_error: errMsg,
        diff_json: '[]',
        checked_at: checkedAt,
      },
      include: { scholarship: true },
    });
  }
}

module.exports = {
  checkRobotsPermission,
  extractCandidates,
  checkScholarshipSource,
  MIN_HOST_INTERVAL_MS,
};
