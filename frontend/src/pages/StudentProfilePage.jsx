import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Languages,
  Loader2,
  Pencil,
  Sparkles,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';
import { profileCompletion } from '../utils/engagement';
import { DemoBadge, Panel, PanelTitle } from '../components/ui/Primitives';
import { Button, EASE, SuccessCheck } from '../components/meridian';
import Ring from '../components/meridian/Ring';
import Tabs from '../components/meridian/Tabs';
import { ContextPanel } from '../components/shell/ShellContext';

const FIELDS = ['Computer Science', 'Data Science', 'Engineering', 'Business', 'Medicine', 'Public Health', 'Law', 'Architecture'];
const ORIGINS = ['Pakistan', 'India', 'Nigeria', 'Egypt', 'Philippines', 'Bangladesh', 'Kenya'];

function Field({ id, label, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-m-body">
        {label} {hint && <span className="font-normal text-m-teal">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export default function StudentProfilePage() {
  const { user, updateStudentProfile } = useAuth();
  const navigate = useNavigate();
  const profile = user?.student_profile;
  const [tab, setTab] = useState('profile');

  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [countryOfOrigin, setCountryOfOrigin] = useState(user?.country_of_origin || 'Pakistan');
  const [university, setUniversity] = useState(profile?.university || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(profile?.field_of_study || 'Computer Science');
  const [degreeLevel, setDegreeLevel] = useState(profile?.degree_level || 'graduate');
  const [gpa, setGpa] = useState(profile?.gpa?.toString() || '3.5');
  const [budgetRange, setBudgetRange] = useState(profile?.budget_range || 'Fully funded only');
  const [preferredCountries, setPreferredCountries] = useState(
    Array.isArray(profile?.preferred_countries) ? profile.preferred_countries.join(', ') : 'Germany, Canada'
  );
  const [ieltsToeflScore, setIeltsToeflScore] = useState(profile?.ielts_toefl_score || '');
  const [goals, setGoals] = useState(profile?.goals || '');
  const [skillsText, setSkillsText] = useState(Array.isArray(profile?.skills) ? profile.skills.join(', ') : '');
  const [achievementsText, setAchievementsText] = useState(Array.isArray(profile?.achievements) ? profile.achievements.join(', ') : '');
  const [languagesText, setLanguagesText] = useState(
    Array.isArray(profile?.languages) ? profile.languages.map((l) => `${l.language} (${l.proficiency})`).join(', ') : ''
  );
  const [bio, setBio] = useState(profile?.bio || '');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setHeadline(user.headline || '');
      setCountryOfOrigin(user.country_of_origin || 'Pakistan');
      if (user.student_profile) {
        const sp = user.student_profile;
        setUniversity(sp.university || '');
        setFieldOfStudy(sp.field_of_study || 'Computer Science');
        setDegreeLevel(sp.degree_level || 'graduate');
        setGpa(sp.gpa?.toString() || '3.5');
        setBudgetRange(sp.budget_range || 'Fully funded only');
        setPreferredCountries(Array.isArray(sp.preferred_countries) ? sp.preferred_countries.join(', ') : 'Germany, Canada');
        setIeltsToeflScore(sp.ielts_toefl_score || '');
        setGoals(sp.goals || '');
        setSkillsText(
          Array.isArray(sp.skills) && sp.skills.length > 0 ? sp.skills.join(', ') : Array.isArray(sp.interests) ? sp.interests.join(', ') : ''
        );
        setAchievementsText(Array.isArray(sp.achievements) ? sp.achievements.join(', ') : '');
        setLanguagesText(
          Array.isArray(sp.languages) ? sp.languages.map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(', ') : ''
        );
        setBio(sp.bio || '');
      }
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const skillsArr = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
      const achievementsArr = achievementsText.split(',').map((a) => a.trim()).filter(Boolean);
      const languagesArr = languagesText
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map((entry) => {
          const match = entry.match(/^(.+?)\s*\((.+)\)$/);
          return match ? { language: match[1].trim(), proficiency: match[2].trim() } : { language: entry, proficiency: 'Fluent' };
        });

      await updateStudentProfile({
        name,
        headline,
        country_of_origin: countryOfOrigin,
        university,
        field_of_study: fieldOfStudy,
        degree_level: degreeLevel,
        gpa: parseFloat(gpa),
        budget_range: budgetRange,
        preferred_countries: preferredCountries.split(',').map((c) => c.trim()).filter(Boolean),
        ielts_toefl_score: ieltsToeflScore,
        goals,
        skills: skillsArr,
        interests: skillsArr.length > 0 ? skillsArr : undefined,
        achievements: achievementsArr,
        languages: languagesArr,
        bio,
      });
      setSuccessMsg('Profile saved. Your match scores and completion are updated.');
    } catch (err) {
      console.error('Update profile error:', err);
      setErrorMsg(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const isDemo = user?.email?.endsWith('@demo.com') || user?.is_demo;
  const pc = profileCompletion(user);
  const sp = profile || {};
  const skills = (sp.skills?.length ? sp.skills : sp.interests) || [];

  return (
    <div className="space-y-5">
      {/* Profile header */}
      <section className="overflow-hidden rounded-xl border border-m-line bg-m-panel/[0.94]" aria-labelledby="student-name">
        <div className="relative h-28 bg-m-raised sm:h-40">
          {sp.cover_image_url && <img src={sp.cover_image_url} alt="" className="h-full w-full object-cover opacity-80" />}
          <span aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(var(--m-panel) / 0) 30%, rgb(var(--m-panel)) 100%)' }} />
        </div>
        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <img src={getAvatarUrl(user)} alt={user?.name} className="h-24 w-24 rounded-full border-4 border-m-panel object-cover" />
            <div className="flex flex-wrap gap-2">
              {user?.id && (
                <Button to={`/students/${user.id}`} variant="secondary" size="sm">
                  Public view <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </Button>
              )}
              <Button size="sm" onClick={() => setTab('edit')}>
                <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit profile
              </Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 id="student-name" className="font-display text-2xl font-medium tracking-tight text-m-ink sm:text-3xl">{user?.name}</h1>
            {isDemo && <DemoBadge label="Demo profile" />}
          </div>
          <p className="mt-1 text-sm text-m-body">{user?.headline || 'Student'}</p>
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-m-line pt-5 sm:grid-cols-3">
            <Ring value={pc.percent} suffix="%" size={58} label="Profile" sublabel={pc.next ? 'tap Edit to finish' : 'complete'} />
            <Ring value={Number(sp.gpa || 0)} max={4} display={Number(sp.gpa || 0).toFixed(2)} size={58} tone="gold" label="GPA" sublabel="out of 4.0" />
            <Ring
              value={(sp.preferred_countries || []).length}
              max={Math.max(3, (sp.preferred_countries || []).length)}
              size={58}
              tone="muted"
              label="Target countries"
              sublabel={(sp.preferred_countries || []).slice(0, 2).join(', ') || 'none yet'}
            />
          </div>
        </div>
      </section>

      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'profile', label: 'Profile' }, { id: 'edit', label: 'Edit' }]} />

      <AnimatePresence mode="wait" initial={false}>
        {tab === 'profile' ? (
          <motion.div key="view" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }} className="space-y-4">
            <Panel>
              <PanelTitle>About</PanelTitle>
              <p className="max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-m-body">{sp.bio || 'No bio yet. Mentors read this first.'}</p>
              {sp.goals && (
                <p className="mt-3 flex items-start gap-2 rounded-lg border border-m-teal/35 bg-m-teal/[0.06] p-3 text-sm text-m-ink">
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-m-teal" aria-hidden /> {sp.goals}
                </p>
              )}
            </Panel>

            <Panel>
              <PanelTitle icon={GraduationCap}>Education and experience</PanelTitle>
              <ol className="relative space-y-5 border-l border-m-line pl-5">
                <li className="relative">
                  <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-teal bg-m-panel" />
                  <p className="font-semibold text-m-ink">{sp.university || 'University not set'}</p>
                  <p className="text-sm capitalize text-m-body">{sp.field_of_study} · {sp.degree_level}</p>
                  <p className="font-data text-xs text-m-muted">Class of {sp.graduation_year || '–'}</p>
                </li>
                {(sp.experience || []).map((ex, i) => (
                  <li key={i} className="relative">
                    <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-gold bg-m-panel" />
                    <p className="flex items-center gap-1.5 font-semibold text-m-ink"><Briefcase className="h-3.5 w-3.5 text-m-muted" aria-hidden />{ex.role}</p>
                    <p className="text-sm text-m-body">{ex.org}</p>
                    {ex.period && <p className="font-data text-xs text-m-muted">{ex.period}</p>}
                    {ex.summary && <p className="mt-1 text-sm text-m-body">{ex.summary}</p>}
                  </li>
                ))}
              </ol>
            </Panel>

            <div className="grid gap-4 md:grid-cols-2">
              <Panel>
                <PanelTitle icon={Sparkles}>Skills and interests</PanelTitle>
                <div className="flex flex-wrap gap-1.5">
                  {skills.length ? skills.map((t) => <span key={t} className="rounded border border-m-line px-2 py-0.5 text-xs text-m-body">{t}</span>) : <span className="text-xs text-m-muted">Add a few skills in Edit.</span>}
                </div>
              </Panel>
              <Panel>
                <PanelTitle icon={Languages}>Languages and honours</PanelTitle>
                <div className="flex flex-wrap gap-1.5">
                  {(sp.languages || []).map((l) => (
                    <span key={l.language} className="rounded border border-m-line px-2 py-0.5 text-xs text-m-body">{l.language} <span className="text-m-muted">({l.proficiency})</span></span>
                  ))}
                  {(sp.achievements || []).map((a) => (
                    <span key={a} className="inline-flex items-center gap-1 rounded border border-m-gold/40 px-2 py-0.5 text-xs text-m-gold"><Award className="h-3 w-3" aria-hidden />{a}</span>
                  ))}
                </div>
              </Panel>
            </div>

            {(sp.documents || []).length > 0 && (
              <Panel>
                <PanelTitle icon={FileCheck2}>Document portfolio</PanelTitle>
                <ul className="grid gap-2 sm:grid-cols-3">
                  {sp.documents.map((doc) => (
                    <li key={doc.name} className="flex items-center justify-between gap-2 rounded-lg border border-m-line bg-m-raised/50 px-3 py-2 text-xs">
                      <span className="truncate text-m-ink">{doc.name}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${doc.status === 'Ready' ? 'bg-m-teal/10 text-m-teal' : 'bg-m-gold/10 text-m-gold'}`}>{doc.status}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </motion.div>
        ) : (
          <motion.form key="edit" onSubmit={handleSave} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }} className="space-y-4" noValidate={false}>
            <div className="flex items-start gap-2 rounded-xl border border-m-teal/35 bg-m-teal/[0.06] px-4 py-3 text-xs text-m-ink">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-m-teal" aria-hidden />
              Changing field, GPA, degree, funding need or countries recalculates every 0–100 match score when you save.
            </div>

            <Panel as="fieldset">
              <legend className="sr-only">Identity</legend>
              <PanelTitle>Identity</PanelTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="p-name" label="Full name"><input id="p-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="m-input" /></Field>
                <Field id="p-origin" label="Country of origin">
                  <select id="p-origin" value={countryOfOrigin} onChange={(e) => setCountryOfOrigin(e.target.value)} className="m-input">
                    {ORIGINS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field id="p-headline" label="Headline">
                    <input id="p-headline" type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Computer Science Student @ FAST-NUCES | Aspiring DAAD Scholar" className="m-input" />
                  </Field>
                </div>
              </div>
            </Panel>

            <Panel as="fieldset">
              <legend className="sr-only">Academic profile</legend>
              <PanelTitle>Academic profile · drives your match score</PanelTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="p-uni" label="University"><input id="p-uni" type="text" required value={university} onChange={(e) => setUniversity(e.target.value)} className="m-input" /></Field>
                <Field id="p-field" label="Field of study" hint="+30">
                  <select id="p-field" value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)} className="m-input">
                    {FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </Field>
                <Field id="p-gpa" label="GPA (0.0–4.0)" hint="+20">
                  <input id="p-gpa" type="number" step="0.01" min="1.0" max="4.0" required value={gpa} onChange={(e) => setGpa(e.target.value)} className="m-input font-data" />
                </Field>
                <Field id="p-degree" label="Degree level" hint="+15">
                  <select id="p-degree" value={degreeLevel} onChange={(e) => setDegreeLevel(e.target.value)} className="m-input">
                    <option value="graduate">Graduate (Masters/PhD)</option>
                    <option value="undergraduate">Undergraduate (BSc)</option>
                  </select>
                </Field>
                <Field id="p-budget" label="Funding need" hint="+10">
                  <select id="p-budget" value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className="m-input">
                    <option value="Fully funded only">Fully funded only</option>
                    <option value="$0-5000">$0 – $5,000</option>
                    <option value="$5000-15000">$5,000 – $15,000</option>
                    <option value="$15000+">$15,000+</option>
                  </select>
                </Field>
                <Field id="p-countries" label="Preferred countries" hint="+25">
                  <input id="p-countries" type="text" value={preferredCountries} onChange={(e) => setPreferredCountries(e.target.value)} placeholder="Germany, Canada, UK" aria-describedby="p-countries-hint" className="m-input" />
                  <p id="p-countries-hint" className="mt-1 text-[11px] text-m-muted">Comma-separated, e.g. Germany, UK, Canada, USA, Netherlands</p>
                </Field>
              </div>
            </Panel>

            <Panel as="fieldset">
              <legend className="sr-only">Your story</legend>
              <PanelTitle>Your story</PanelTitle>
              <div className="space-y-4">
                <Field id="p-bio" label="Bio"><textarea id="p-bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className="m-input text-sm leading-relaxed" /></Field>
                <Field id="p-goals" label="Study-abroad goals"><input id="p-goals" type="text" value={goals} onChange={(e) => setGoals(e.target.value)} placeholder="MSc AI in Germany (Fall 2027) on a DAAD scholarship" className="m-input" /></Field>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field id="p-test" label="IELTS / TOEFL"><input id="p-test" type="text" value={ieltsToeflScore} onChange={(e) => setIeltsToeflScore(e.target.value)} placeholder="IELTS 7.5" className="m-input" /></Field>
                  <Field id="p-skills" label="Skills"><input id="p-skills" type="text" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Python, ML, SOP writing" className="m-input" /></Field>
                  <Field id="p-langs" label="Languages"><input id="p-langs" type="text" value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} placeholder="English (Fluent), German (A2)" className="m-input" /></Field>
                </div>
                <Field id="p-ach" label="Honours and achievements"><input id="p-ach" type="text" value={achievementsText} onChange={(e) => setAchievementsText(e.target.value)} placeholder="Dean's List 2025, Capstone Best Project" className="m-input" /></Field>
              </div>
            </Panel>

            <div aria-live="polite">
              {successMsg && (
                <p className="flex items-center gap-2 rounded-lg border border-m-teal/40 bg-m-teal/[0.08] p-3 text-xs text-m-ink">
                  <SuccessCheck className="h-4 w-4 text-m-teal" /> {successMsg}
                </p>
              )}
              {errorMsg && (
                <p role="alert" className="flex items-center gap-2 rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {errorMsg}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => navigate('/dashboard')}>
                Back to dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <ContextPanel>
        <Panel>
          <PanelTitle>Profile strength</PanelTitle>
          <Ring value={pc.percent} suffix="%" size={72} stroke={6} label="Complete" sublabel={`${pc.done} of ${pc.total} sections filled`} />
          {pc.missing.length > 0 ? (
            <ul className="mt-4 space-y-1">
              {pc.missing.slice(0, 5).map((m) => (
                <li key={m.key}>
                  <button type="button" onClick={() => setTab('edit')} className="m-focus w-full rounded-md px-2 py-1.5 text-left text-xs text-m-body hover:bg-m-raised hover:text-m-ink">
                    <span className="mr-1.5 text-m-teal">+</span>{m.hint}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-m-teal">Every section is filled in. Nice work.</p>
          )}
        </Panel>
        <Panel>
          <PanelTitle>See it in action</PanelTitle>
          <p className="text-xs text-m-body">After saving, your radar re-ranks every scholarship.</p>
          <Link to="/dashboard" className="m-focus mt-2 inline-flex items-center gap-1 rounded text-xs font-semibold text-m-teal hover:underline">
            Open your radar <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </Panel>
      </ContextPanel>
    </div>
  );
}
