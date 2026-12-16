import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Award, BookOpen, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { describeAuthError } from '../utils/apiErrors';
import Atlas from '../components/atlas/Atlas';
import { useAtlasData } from '../components/atlas/atlasData';
import PublicTopBar from '../components/meridian/PublicTopBar';
import { Button, EASE } from '../components/meridian';

export default function SignupPage() {
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryOfOrigin, setCountryOfOrigin] = useState('Pakistan');

  const [university, setUniversity] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('Computer Science');
  const [degreeLevel, setDegreeLevel] = useState('graduate');
  const [gpa, setGpa] = useState('3.5');
  const [budgetRange, setBudgetRange] = useState('Fully funded only');
  const [preferredCountries, setPreferredCountries] = useState('Germany, Canada');

  const [currentUniversity, setCurrentUniversity] = useState('');
  const [scholarshipTheyHold, setScholarshipTheyHold] = useState('DAAD Scholar');
  const [yearsMentoring, setYearsMentoring] = useState('2');
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signup } = useAuth();
  const navigate = useNavigate();
  const { data } = useAtlasData();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        password,
        role,
        country_of_origin: countryOfOrigin,
        ...(role === 'student'
          ? {
              university,
              field_of_study: fieldOfStudy,
              degree_level: degreeLevel,
              gpa: parseFloat(gpa),
              budget_range: budgetRange,
              preferred_countries: preferredCountries
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean),
            }
          : {
              current_university: currentUniversity,
              field_of_study: fieldOfStudy,
              scholarship_they_hold: scholarshipTheyHold,
              years_experience_mentoring: parseInt(yearsMentoring, 10),
              bio,
            }),
      };

      const user = await signup(payload);
      if (user.role === 'mentor') {
        navigate('/mentor-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError(describeAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-theme="dark" className="meridian relative min-h-screen overflow-hidden font-sans antialiased">
      <PublicTopBar showSearch={false} minimal />

      <div className="fixed inset-0 top-[52px]">
        <Atlas data={data} mode="hero" interactive={false} />
      </div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(270deg, rgb(var(--m-bg) / 0.94) 0%, rgb(var(--m-bg) / 0.82) 55%, rgb(var(--m-bg) / 0.35) 100%)',
        }}
      />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4 pb-12 pt-[76px] sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="w-full max-w-xl rounded-2xl border border-m-line bg-m-panel/[0.96] p-6 shadow-glow-teal/5 sm:p-8"
        >
          <div className="mb-5">
            <p className="m-label">Join ScholarSphere</p>
            <h1 className="mt-1 font-display text-2xl font-medium text-m-ink">Create your account</h1>
            <p className="mt-1 text-xs text-m-muted">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-m-teal hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-m-line bg-m-raised p-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => setRole('student')}
              className={`m-focus flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                role === 'student'
                  ? 'border border-m-teal/50 bg-m-panel text-m-ink'
                  : 'text-m-muted hover:text-m-ink'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              <span>Applicant / Student</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'mentor'}
              onClick={() => setRole('mentor')}
              className={`m-focus flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                role === 'mentor'
                  ? 'border border-m-teal/50 bg-m-panel text-m-ink'
                  : 'text-m-muted hover:text-m-ink'
              }`}
            >
              <Award className="h-3.5 w-3.5" aria-hidden />
              <span>Alumni / Scholar Mentor</span>
            </button>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="su-name" className="mb-1 block text-xs font-semibold text-m-body">
                  Full Name
                </label>
                <input
                  id="su-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bilal Tariq"
                  className="m-input h-10 text-xs"
                />
              </div>

              <div>
                <label htmlFor="su-email" className="mb-1 block text-xs font-semibold text-m-body">
                  Email Address
                </label>
                <input
                  id="su-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="m-input h-10 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="su-pass" className="mb-1 block text-xs font-semibold text-m-body">
                  Password
                </label>
                <input
                  id="su-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="m-input h-10 text-xs"
                />
              </div>

              <div>
                <label htmlFor="su-origin" className="mb-1 block text-xs font-semibold text-m-body">
                  Country of Origin
                </label>
                <select
                  id="su-origin"
                  value={countryOfOrigin}
                  onChange={(e) => setCountryOfOrigin(e.target.value)}
                  className="m-input h-10 text-xs"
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

            {role === 'student' ? (
              <div className="space-y-3 border-t border-m-line pt-4">
                <p className="m-label">Academic &amp; Match Preferences</p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="su-uni" className="mb-1 block text-xs font-semibold text-m-body">
                      Current / Last University
                    </label>
                    <input
                      id="su-uni"
                      type="text"
                      required
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g. NUST Islamabad"
                      className="m-input h-10 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-field" className="mb-1 block text-xs font-semibold text-m-body">
                      Field of Study
                    </label>
                    <select
                      id="su-field"
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                      className="m-input h-10 text-xs"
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="su-gpa" className="mb-1 block text-xs font-semibold text-m-body">
                      GPA (0–4.0)
                    </label>
                    <input
                      id="su-gpa"
                      type="number"
                      step="0.01"
                      min="1.0"
                      max="4.0"
                      required
                      value={gpa}
                      onChange={(e) => setGpa(e.target.value)}
                      className="m-input h-10 font-data text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-deg" className="mb-1 block text-xs font-semibold text-m-body">
                      Degree Target
                    </label>
                    <select
                      id="su-deg"
                      value={degreeLevel}
                      onChange={(e) => setDegreeLevel(e.target.value)}
                      className="m-input h-10 text-xs"
                    >
                      <option value="graduate">Graduate (Masters/PhD)</option>
                      <option value="undergraduate">Undergraduate (Bachelors)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="su-budget" className="mb-1 block text-xs font-semibold text-m-body">
                      Budget Preference
                    </label>
                    <select
                      id="su-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="m-input h-10 text-xs"
                    >
                      <option value="Fully funded only">Fully funded only</option>
                      <option value="$0-5000">$0 - $5,000</option>
                      <option value="$5000-15000">$5,000 - $15,000</option>
                      <option value="$15000+">$15,000+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="su-countries" className="mb-1 block text-xs font-semibold text-m-body">
                    Preferred Destination Countries (comma-separated)
                  </label>
                  <input
                    id="su-countries"
                    type="text"
                    value={preferredCountries}
                    onChange={(e) => setPreferredCountries(e.target.value)}
                    placeholder="Germany, Canada, UK"
                    className="m-input h-10 text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3 border-t border-m-line pt-4">
                <p className="m-label">Mentor Scholar Profile</p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="su-m-uni" className="mb-1 block text-xs font-semibold text-m-body">
                      University Abroad
                    </label>
                    <input
                      id="su-m-uni"
                      type="text"
                      required
                      value={currentUniversity}
                      onChange={(e) => setCurrentUniversity(e.target.value)}
                      placeholder="e.g. TU Munich"
                      className="m-input h-10 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-m-sch" className="mb-1 block text-xs font-semibold text-m-body">
                      Scholarship Held
                    </label>
                    <input
                      id="su-m-sch"
                      type="text"
                      required
                      value={scholarshipTheyHold}
                      onChange={(e) => setScholarshipTheyHold(e.target.value)}
                      placeholder="e.g. DAAD Postgraduate Fellowship"
                      className="m-input h-10 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="su-m-field" className="mb-1 block text-xs font-semibold text-m-body">
                      Field of Study
                    </label>
                    <input
                      id="su-m-field"
                      type="text"
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                      className="m-input h-10 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-m-yrs" className="mb-1 block text-xs font-semibold text-m-body">
                      Years Mentoring
                    </label>
                    <input
                      id="su-m-yrs"
                      type="number"
                      min="0"
                      max="30"
                      value={yearsMentoring}
                      onChange={(e) => setYearsMentoring(e.target.value)}
                      className="m-input h-10 font-data text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="su-m-bio" className="mb-1 block text-xs font-semibold text-m-body">
                    Short Bio / Mentorship Focus
                  </label>
                  <textarea
                    id="su-m-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your scholarship journey and how you advise applicants..."
                    className="m-input text-xs"
                  />
                </div>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <span>Create {role === 'student' ? 'Student' : 'Mentor'} Account</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
