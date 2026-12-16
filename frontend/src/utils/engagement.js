// Honest engagement helpers (DESIGN.md §7). Everything here is derived from
// the user's real profile or their own browsing on this device.

const parseList = (v) => {
  if (Array.isArray(v)) return v;
  if (typeof v !== 'string' || !v.trim()) return [];
  try {
    const parsed = JSON.parse(v);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const CHECKS = [
  { key: 'university', label: 'University', hint: 'Add your current university', ok: (p) => !!p.university },
  { key: 'field', label: 'Field of study', hint: 'Add your field of study, worth +30 match points', ok: (p) => !!p.field_of_study },
  { key: 'degree', label: 'Degree level', hint: 'Set the degree level you are applying for', ok: (p) => !!p.degree_level },
  { key: 'gpa', label: 'GPA', hint: 'Add your GPA so eligibility can be checked', ok: (p) => p.gpa != null && p.gpa > 0 },
  { key: 'countries', label: 'Preferred countries', hint: 'Pick preferred countries, worth +25 match points', ok: (p) => parseList(p.preferred_countries).length > 0 },
  { key: 'budget', label: 'Funding need', hint: 'Set your funding need', ok: (p) => !!p.budget_range },
  { key: 'bio', label: 'Bio', hint: 'Write a short bio mentors will read', ok: (p) => (p.bio || '').trim().length >= 40 },
  { key: 'test', label: 'English test', hint: 'Add your IELTS / TOEFL score', ok: (p) => !!p.ielts_toefl_score },
  { key: 'education', label: 'Education', hint: 'Add your education history', ok: (p) => parseList(p.education_json).length > 0 },
  { key: 'experience', label: 'Experience', hint: 'Add research or work experience', ok: (p) => parseList(p.experience_json).length > 0 },
  { key: 'skills', label: 'Skills', hint: 'List a few skills', ok: (p) => parseList(p.skills_json).length > 1 },
  { key: 'documents', label: 'Documents', hint: 'Track your application documents', ok: (p) => parseList(p.documents_json).length > 0 },
  { key: 'goals', label: 'Goals', hint: 'Describe your study goals', ok: (p) => !!(p.goals || '').trim() },
];

/** Profile completion from the real student profile. */
export function profileCompletion(user) {
  const p = user?.student_profile;
  if (!p) return { percent: 0, done: 0, total: CHECKS.length, missing: CHECKS, next: CHECKS[0] };
  const missing = CHECKS.filter((c) => !c.ok(p));
  const done = CHECKS.length - missing.length;
  // Prefer the server's own completion figure so every screen agrees.
  const server = Number(p.profile_completion_percent);
  return {
    percent: Number.isFinite(server) && p.profile_completion_percent != null ? Math.round(server) : Math.round((done / CHECKS.length) * 100),
    done,
    total: CHECKS.length,
    missing,
    next: missing[0] || null,
  };
}

// ---- "Continue where you left off" (this device only) --------------------
const RECENT_KEY = 'scholarsphere_recent';

export function rememberVisit(item) {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter((x) => x.href !== item.href);
    list.unshift({ ...item, at: Date.now() });
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    /* storage unavailable */
  }
}

export function getRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function greeting(name) {
  const h = new Date().getHours();
  const part = h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const first = (name || '').replace(/^Dr\.?\s+/, '').split(' ')[0];
  return first ? `${part}, ${first}` : part;
}

export const parseJsonList = parseList;
