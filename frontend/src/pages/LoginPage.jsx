import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, ChevronRight, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Atlas from '../components/atlas/Atlas';
import { useAtlasData } from '../components/atlas/atlasData';
import PublicTopBar from '../components/meridian/PublicTopBar';
import { Button, DemoTag, EASE, SuccessCheck } from '../components/meridian';

const DEMO_ACCOUNTS = [
  { email: 'student.ahmed@demo.com', name: 'Ahmed Khan', role: 'Student', note: 'CS at FAST-NUCES · GPA 3.60 · Germany / Canada' },
  { email: 'student.fatima@demo.com', name: 'Dr. Fatima Zahra', role: 'Student', note: 'Medicine at KEMU · GPA 3.90 · UK Chevening track' },
  { email: 'student.ali@demo.com', name: 'Ali Raza', role: 'Student', note: 'Business at IBA · GPA 3.10 · no sessions yet (first-call-free flow)' },
  { email: 'mentor.sara@demo.com', name: 'Sara Chen', role: 'Mentor', note: 'DAAD Scholar at TU Berlin' },
  { email: 'mentor.hassan@demo.com', name: 'Hassan Tariq', role: 'Mentor', note: 'Chevening Scholar at LSE' },
  { email: 'admin@demo.com', name: 'Dr. Nadia Mansoor', role: 'Admin', note: 'Moderation console, queries and trust status' },
];
const DEMO_PASSWORD = 'Demo1234';

const ROLE_TONE = {
  Student: 'text-m-ink border-m-line-strong',
  Mentor: 'text-m-teal border-m-teal/40',
  Admin: 'text-m-gold border-m-gold/40',
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingDemo, setPendingDemo] = useState(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const { data } = useAtlasData();

  const handleLogin = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    const targetEmail = customEmail || email;
    const targetPass = customPass || password;

    try {
      const user = await login(targetEmail, targetPass);
      const dest = user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor-dashboard' : '/dashboard';
      setSuccess(true);
      // Let the checkmark register before the route changes.
      setTimeout(() => navigate(dest), 420);
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.error || err.response?.data?.message || 'Invalid email or password.');
      setLoading(false);
      setPendingDemo(null);
    }
  };

  const handleDemoClick = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setPendingDemo(demoEmail);
    handleLogin(null, demoEmail, DEMO_PASSWORD);
  };

  return (
    <div data-theme="dark" className="meridian relative min-h-screen overflow-hidden font-sans antialiased">
      <PublicTopBar showSearch={false} minimal />

      {/* Full-screen atlas behind the form */}
      <div className="fixed inset-0 top-[52px]">
        <Atlas data={data} mode="hero" interactive={false} />
      </div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(270deg, rgb(var(--m-bg) / 0.94) 0%, rgb(var(--m-bg) / 0.75) 38%, rgb(var(--m-bg) / 0.15) 70%)',
        }}
      />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center px-4 pb-10 pt-[76px] sm:px-6">
        {/* Left caption (desktop) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="hidden flex-1 self-end pb-6 pr-10 lg:block"
        >
          <p className="m-label">Live network</p>
          <p className="mt-2 max-w-sm font-display text-2xl leading-snug text-m-ink">
            Alumni mentors across{' '}
            <span className="font-data text-m-teal">{data?.totals.mentorCountries ?? '–'}</span> countries, linked to
            students preparing their applications.
          </p>
          <p className="mt-2 text-xs text-m-muted">Arcs: our student community (Pakistan) to mentor host countries.</p>
        </motion.div>

        {/* Form panel */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: EASE }}
          aria-labelledby="login-title"
          className="m-panel m-ticks w-full max-w-[440px] bg-m-panel/[0.96] p-6 shadow-modal sm:p-8 lg:ml-auto"
        >
          <h1 id="login-title" className="font-display text-3xl font-medium tracking-tight text-m-ink">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-m-body">
            New here?{' '}
            <Link to="/signup" className="m-focus rounded font-semibold text-m-teal hover:underline">
              Create a student or mentor account
            </Link>
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate={false}>
            <AnimatePresence>
              {error && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-2 rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                    <span id="login-error">{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-m-body">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m-muted" aria-hidden />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  aria-invalid={!!error}
                  aria-describedby={error ? 'login-error' : undefined}
                  className="m-input pl-9"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-m-body">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m-muted" aria-hidden />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  aria-invalid={!!error}
                  aria-describedby={error ? 'login-error' : undefined}
                  className="m-input pl-9"
                />
              </div>
            </div>

            <Button type="submit" size="lg" disabled={loading || success} className="w-full">
              {success ? (
                <>
                  <SuccessCheck className="h-5 w-5" />
                  <span>Signed in</span>
                </>
              ) : loading && !pendingDemo ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </>
              )}
            </Button>
            <p className="sr-only" aria-live="polite">{success ? 'Signed in. Redirecting.' : ''}</p>
          </form>

          {/* Demo accounts */}
          <div className="mt-7">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-m-line" aria-hidden />
              <span className="m-label">or use a demo account</span>
              <span className="h-px flex-1 bg-m-line" aria-hidden />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[11px] text-m-muted">
                One click. Password <span className="font-data text-m-body">{DEMO_PASSWORD}</span>
              </p>
              <DemoTag />
            </div>

            <ul className="mt-2.5 space-y-1.5">
              {DEMO_ACCOUNTS.map((a, i) => {
                const busy = pendingDemo === a.email;
                return (
                  <motion.li
                    key={a.email}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.12 + i * 0.04, ease: EASE }}
                  >
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleDemoClick(a.email)}
                      disabled={loading || success}
                      aria-label={`Sign in as ${a.name}, ${a.role} (demo)`}
                      className="m-focus group flex w-full items-center gap-3 rounded-lg border border-m-line bg-m-raised/50 px-3 py-2 text-left transition-colors duration-150 hover:border-m-line-strong hover:bg-m-raised disabled:opacity-60"
                    >
                      <span
                        aria-hidden
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-m-line bg-m-panel font-data text-[11px] text-m-body"
                      >
                        {a.name.replace('Dr. ', '').split(' ').map((p) => p[0]).join('').slice(0, 2)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[13px] font-semibold text-m-ink">{a.name}</span>
                          <span className={`rounded border px-1.5 text-[10px] font-semibold uppercase tracking-wider ${ROLE_TONE[a.role]}`}>
                            {a.role}
                          </span>
                        </span>
                        <span className="block truncate text-[11px] text-m-muted">{a.note}</span>
                      </span>
                      {busy && success ? (
                        <SuccessCheck className="h-4 w-4 text-m-teal" />
                      ) : busy ? (
                        <Loader2 className="h-4 w-4 animate-spin text-m-teal motion-reduce:animate-none" aria-hidden />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-m-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-m-teal" aria-hidden />
                      )}
                    </motion.button>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
