import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Sparkles, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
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
        setUniversity(user.student_profile.university || '');
        setFieldOfStudy(user.student_profile.field_of_study || 'Computer Science');
        setDegreeLevel(user.student_profile.degree_level || 'graduate');
        setGpa(user.student_profile.gpa?.toString() || '3.5');
        setBudgetRange(user.student_profile.budget_range || 'Fully funded only');
        setPreferredCountries(
          Array.isArray(user.student_profile.preferred_countries)
            ? user.student_profile.preferred_countries.join(', ')
            : 'Germany, Canada'
        );
        setBio(user.student_profile.bio || '');
      }
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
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
        bio,
      });

      setSuccessMsg('Academic profile saved. Your scholarship recommendations will now reflect these parameters.');
    } catch (err) {
      console.error('Update profile error:', err);
      setErrorMsg(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const isDemo = user?.email?.endsWith('@demo.com') || user?.is_demo;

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
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3.5 pb-4 border-b border-campus-border">
          <img
            src={getAvatarUrl(user)}
            alt={user?.name}
            className="w-14 h-14 rounded-full border border-campus-border bg-campus-subtle object-cover"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif font-semibold text-slate-900 text-lg">{user?.name}</h1>
              {isDemo && <DemoBadge label="Demo Profile" />}
            </div>
            <p className="text-xs text-slate-500 truncate">{user?.headline || 'Student Profile'}</p>
          </div>
        </div>

        {/* LinkedIn-Style Academic Overview */}
        <div className="space-y-4 pb-4 border-b border-campus-border">
          <div>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">About</h2>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {user?.student_profile?.bio || 'No academic bio provided yet.'}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Education</h2>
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
          </div>

          <div>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Skills & Interests
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(user?.student_profile?.interests || ['Research', 'Academic Writing']).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-campus-subtle text-slate-700 border border-campus-border"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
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
              Academic Bio & Goals
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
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
  );
}
