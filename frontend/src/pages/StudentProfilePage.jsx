import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Briefcase,
  Award,
  Languages,
  Target,
  FileCheck2,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge } from '../components/ui/Primitives';

export default function StudentProfilePage() {
  const { user, updateStudentProfile } = useAuth();
  const navigate = useNavigate();

  const profile = user?.student_profile;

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
  const [skillsText, setSkillsText] = useState(
    Array.isArray(profile?.skills) ? profile.skills.join(', ') : ''
  );
  const [achievementsText, setAchievementsText] = useState(
    Array.isArray(profile?.achievements) ? profile.achievements.join(', ') : ''
  );
  const [languagesText, setLanguagesText] = useState(
    Array.isArray(profile?.languages)
      ? profile.languages.map((l) => `${l.language} (${l.proficiency})`).join(', ')
      : ''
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
        setPreferredCountries(
          Array.isArray(sp.preferred_countries) ? sp.preferred_countries.join(', ') : 'Germany, Canada'
        );
        setIeltsToeflScore(sp.ielts_toefl_score || '');
        setGoals(sp.goals || '');
        setSkillsText(
          Array.isArray(sp.skills) && sp.skills.length > 0
            ? sp.skills.join(', ')
            : Array.isArray(sp.interests)
            ? sp.interests.join(', ')
            : ''
        );
        setAchievementsText(Array.isArray(sp.achievements) ? sp.achievements.join(', ') : '');
        setLanguagesText(
          Array.isArray(sp.languages)
            ? sp.languages.map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(', ')
            : ''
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
      const skillsArr = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const achievementsArr = achievementsText
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      const languagesArr = languagesText
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map((entry) => {
          const match = entry.match(/^(.+?)\s*\((.+)\)$/);
          return match
            ? { language: match[1].trim(), proficiency: match[2].trim() }
            : { language: entry, proficiency: 'Fluent' };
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
        preferred_countries: preferredCountries
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        ielts_toefl_score: ieltsToeflScore,
        goals,
        skills: skillsArr,
        interests: skillsArr.length > 0 ? skillsArr : undefined,
        achievements: achievementsArr,
        languages: languagesArr,
        bio,
      });

      setSuccessMsg('Academic profile saved. Your scholarship recommendations and completion score are updated.');
    } catch (err) {
      console.error('Update profile error:', err);
      setErrorMsg(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const isDemo = user?.email?.endsWith('@demo.com') || user?.is_demo;
  const completionPct = user?.student_profile?.profile_completion_percent ?? 0;

  return (
    <div className="space-y-4">
      {/* Live Matching Tip Callout */}
      <div className="bg-forest-900 text-white rounded-xl border border-forest-950 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-300 flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="font-semibold text-xs uppercase tracking-wider text-emerald-200">
              Live Recommendation Calibration
            </h2>
            <p className="text-xs text-emerald-50 mt-0.5 leading-relaxed">
              Update your <strong>GPA</strong>, <strong>Field of Study</strong>, or <strong>Preferred Countries</strong> and save to recalculate your 0–100 match scores.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="px-3.5 py-2 bg-white text-forest-900 font-semibold text-xs rounded-lg hover:bg-campus-subtle transition-colors whitespace-nowrap flex items-center gap-1.5"
        >
          <span>View Feed</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        {user?.student_profile?.cover_image_url ? (
          <div className="h-28 bg-forest-900 border-b border-campus-border overflow-hidden">
            <img
              src={user.student_profile.cover_image_url}
              alt="Profile cover"
              className="w-full h-full object-cover opacity-90"
            />
          </div>
        ) : (
          <div className="h-24 bg-forest-900 border-b border-forest-950" />
        )}

        <div className="p-5 sm:p-6 space-y-5">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-campus-border">
            <div className="flex items-end gap-3.5 min-w-0">
              <img
                src={getAvatarUrl(user)}
                alt={user?.name}
                className="w-20 h-20 rounded-full border-4 border-white bg-campus-subtle object-cover flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif font-semibold text-slate-900 text-lg">{user?.name}</h1>
                  {isDemo && <DemoBadge label="Demo Profile" />}
                </div>
                <p className="text-xs text-slate-500 truncate">{user?.headline || 'Student Profile'}</p>
              </div>
            </div>

            {user?.id && (
              <Link
                to={`/students/${user.id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-campus-border bg-campus-subtle hover:bg-campus-muted text-xs font-semibold text-slate-800"
              >
                <span>Preview Public Profile</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>

          {/* Profile Completion Meter */}
          <div className="bg-campus-canvas border border-campus-border rounded-xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-slate-800">Profile Completion</span>
              <span className="font-bold text-forest-900">{completionPct}% Complete</span>
            </div>
            <div className="w-full h-2 bg-white border border-campus-border rounded-full overflow-hidden">
              <div
                className="h-full bg-forest-800 rounded-full transition-all"
                style={{ width: `${Math.min(100, completionPct)}%` }}
              />
            </div>
          </div>

          {/* LinkedIn-Style Academic Overview */}
          <div className="space-y-4 pb-4 border-b border-campus-border">
            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">About</h2>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {user?.student_profile?.bio || 'No academic bio provided yet.'}
              </p>
              {user?.student_profile?.goals && (
                <div className="mt-2 bg-campus-subtle border border-campus-border rounded-lg p-2.5 text-xs text-slate-800 flex items-start gap-2">
                  <Target className="w-3.5 h-3.5 text-forest-800 flex-shrink-0 mt-0.5" />
                  <span>{user.student_profile.goals}</span>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Education</h2>
              <div className="space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-900 flex-shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-slate-900">
                      {user?.student_profile?.university || 'University not specified'}
                    </h3>
                    <p className="text-[11px] text-slate-600 capitalize">
                      {user?.student_profile?.field_of_study} · {user?.student_profile?.degree_level}
                    </p>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      Class of {user?.student_profile?.graduation_year || '2026'}
                    </p>
                  </div>
                </div>
                {(user?.student_profile?.experience || []).map((ex, idx) => (
                  <div key={idx} className="flex items-start gap-3 pt-2 border-t border-campus-border">
                    <div className="w-9 h-9 rounded-lg bg-campus-subtle border border-campus-border flex items-center justify-center text-slate-600 flex-shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-xs text-slate-900">
                        {ex.role} · {ex.org}
                      </h3>
                      <p className="text-[10px] text-slate-500">{ex.period}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{ex.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Skills & Interests
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    (user?.student_profile?.skills?.length ? user.student_profile.skills : user?.student_profile?.interests) || [
                      'Research',
                      'Academic Writing',
                    ]
                  ).map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-campus-subtle text-slate-700 border border-campus-border"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Languages className="w-3.5 h-3.5 text-slate-400" />
                  <span>Languages & Honors</span>
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {(user?.student_profile?.languages || []).map((l, idx) => (
                    <span
                      key={`lang-${idx}`}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-white text-slate-700 border border-campus-border"
                    >
                      {l.language} ({l.proficiency})
                    </span>
                  ))}
                  {(user?.student_profile?.achievements || []).map((ach, idx) => (
                    <span
                      key={`ach-${idx}`}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200 inline-flex items-center gap-1"
                    >
                      <Award className="w-3 h-3" />
                      {ach}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {(user?.student_profile?.documents || []).length > 0 && (
              <div>
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <FileCheck2 className="w-3.5 h-3.5 text-forest-800" />
                  <span>Document Portfolio</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {user.student_profile.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 rounded-lg border border-campus-border bg-campus-canvas flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-slate-800 truncate">{doc.name}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-campus-border text-forest-900">
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        {successMsg && (
          <div className="p-3 bg-forest-50 border border-forest-200 text-forest-900 rounded-lg text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-forest-800 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Country of Origin</label>
              <select
                value={countryOfOrigin}
                onChange={(e) => setCountryOfOrigin(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none bg-white"
              >
                <option value="Pakistan">Pakistan</option>
                <option value="India">India</option>
                <option value="Nigeria">Nigeria</option>
                <option value="Egypt">Egypt</option>
                <option value="Philippines">Philippines</option>
                <option value="Bangladesh">Bangladesh</option>
                <option value="Kenya">Kenya</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Professional Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Computer Science Student @ FAST-NUCES | Aspiring DAAD Scholar"
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-campus-border">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">University</label>
              <input
                type="text"
                required
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Field of Study (+30 match weight)
              </label>
              <select
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none bg-white font-medium text-slate-800"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Data Science">Data Science</option>
                <option value="Engineering">Engineering</option>
                <option value="Business">Business</option>
                <option value="Medicine">Medicine</option>
                <option value="Public Health">Public Health</option>
                <option value="Law">Law</option>
                <option value="Architecture">Architecture</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                GPA (0.0–4.0) (+20)
              </label>
              <input
                type="number"
                step="0.01"
                min="1.0"
                max="4.0"
                required
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold text-forest-900 rounded-lg border border-campus-border focus:border-forest-800 outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Degree Level (+15)
              </label>
              <select
                value={degreeLevel}
                onChange={(e) => setDegreeLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none bg-white"
              >
                <option value="graduate">Graduate (Masters/PhD)</option>
                <option value="undergraduate">Undergraduate (BSc)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Budget Need (+10)
              </label>
              <select
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none bg-white"
              >
                <option value="Fully funded only">Fully funded only</option>
                <option value="$0-5000">$0 - $5,000</option>
                <option value="$5000-15000">$5,000 - $15,000</option>
                <option value="$15000+">$15,000+</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Preferred Destination Countries (+25 match weight)
            </label>
            <input
              type="text"
              value={preferredCountries}
              onChange={(e) => setPreferredCountries(e.target.value)}
              placeholder="Germany, Canada, UK, USA, Turkey"
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Comma-separated: Germany, UK, Canada, USA, Turkey, China, Australia, Netherlands, South Korea, UAE
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Academic Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Study Abroad Goals
            </label>
            <input
              type="text"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder="e.g., MSc AI in Germany (Fall 2027) on DAAD or TUM scholarship"
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                IELTS / TOEFL Score
              </label>
              <input
                type="text"
                value={ieltsToeflScore}
                onChange={(e) => setIeltsToeflScore(e.target.value)}
                placeholder="e.g., IELTS 7.5"
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, Machine Learning, SOP Writing"
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Languages
              </label>
              <input
                type="text"
                value={languagesText}
                onChange={(e) => setLanguagesText(e.target.value)}
                placeholder="English (Fluent), German (A2)"
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Academic Honors & Achievements (comma-separated)
            </label>
            <input
              type="text"
              value={achievementsText}
              onChange={(e) => setAchievementsText(e.target.value)}
              placeholder="Dean's List 2025, Capstone Best Project"
              className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg flex items-center gap-2 transition-colors disabled:opacity-75"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                  <span>Saving changes...</span>
                </>
              ) : (
                <span>Save Academic Profile</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
