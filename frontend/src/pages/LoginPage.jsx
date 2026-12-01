import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail, ArrowRight, FlaskConical, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DemoBadge } from '../components/ui/Primitives';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    const targetEmail = customEmail || email;
    const targetPass = customPass || password;

    try {
      const user = await login(targetEmail, targetPass);
      if (user.role === 'mentor') {
        navigate('/mentor-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.error || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    handleLogin(null, demoEmail, demoPass);
  };

  return (
    <div className="min-h-screen bg-campus-canvas flex flex-col justify-center py-10 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-lg bg-forest-900 flex items-center justify-center text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight text-slate-900">
            Scholar<span className="text-forest-800">Sphere</span>
          </span>
        </Link>
        <h1 className="font-serif text-xl font-semibold text-slate-900">Sign in to your account</h1>
        <p className="text-xs text-slate-500 mt-1">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-forest-800 hover:text-forest-950 hover:underline">
            Create a student or mentor account
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4 space-y-5 animate-page-enter motion-reduce:animate-none">
        {/* 1-Click Demo Logins */}
        <div className="bg-white border border-campus-border rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-amber-700" />
              <span className="font-semibold text-xs text-slate-900 uppercase tracking-wider">
                Demo Accounts (1-Click Sign In)
              </span>
            </div>
            <DemoBadge />
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Select any seeded profile to sign in immediately without typing credentials:
          </p>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleDemoClick('student.ahmed@demo.com', 'Demo1234')}
              className="w-full text-left p-2.5 rounded-lg bg-campus-canvas hover:bg-campus-subtle border border-campus-border hover:border-forest-700/40 flex items-center justify-between transition-colors group"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-slate-900 group-hover:text-forest-900">
                    Ahmed Khan
                  </span>
                  <span className="text-[10px] bg-forest-50 text-forest-900 border border-forest-200 font-semibold px-1.5 py-0.5 rounded">
                    Student
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  CS @ FAST-NUCES · GPA 3.60 · Germany / Canada
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-forest-900 transition-colors" />
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick('student.fatima@demo.com', 'Demo1234')}
              className="w-full text-left p-2.5 rounded-lg bg-campus-canvas hover:bg-campus-subtle border border-campus-border hover:border-forest-700/40 flex items-center justify-between transition-colors group"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-slate-900 group-hover:text-forest-900">
                    Dr. Fatima Zahra
                  </span>
                  <span className="text-[10px] bg-forest-50 text-forest-900 border border-forest-200 font-semibold px-1.5 py-0.5 rounded">
                    Student
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Medicine @ KEMU · GPA 3.90 · UK Chevening Track
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-forest-900 transition-colors" />
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick('student.ali@demo.com', 'Demo1234')}
              className="w-full text-left p-2.5 rounded-lg bg-campus-canvas hover:bg-campus-subtle border border-campus-border hover:border-forest-700/40 flex items-center justify-between transition-colors group"
            >
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-xs text-slate-900 group-hover:text-forest-900">
                    Ali Raza
                  </span>
                  <span className="text-[10px] bg-forest-50 text-forest-900 border border-forest-200 font-semibold px-1.5 py-0.5 rounded">
                    Student
                  </span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold px-1.5 py-0.5 rounded">
                    0 Sessions Booked
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Business @ IBA · GPA 3.10 · Ideal for 1st Free Call demo
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-forest-900 transition-colors" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDemoClick('mentor.sara@demo.com', 'Demo1234')}
                className="text-left p-2.5 rounded-lg bg-campus-canvas hover:bg-campus-subtle border border-campus-border hover:border-forest-700/40 flex items-center justify-between transition-colors group"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-slate-900 group-hover:text-forest-900">
                      Sara Chen
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-800 border border-slate-200 font-semibold px-1.5 py-0.5 rounded">
                      Mentor
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">DAAD Scholar @ TU Berlin</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-forest-900" />
              </button>

              <button
                type="button"
                onClick={() => handleDemoClick('mentor.hassan@demo.com', 'Demo1234')}
                className="text-left p-2.5 rounded-lg bg-campus-canvas hover:bg-campus-subtle border border-campus-border hover:border-forest-700/40 flex items-center justify-between transition-colors group"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-slate-900 group-hover:text-forest-900">
                      Hassan Tariq
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-800 border border-slate-200 font-semibold px-1.5 py-0.5 rounded">
                      Mentor
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">Chevening Scholar @ LSE</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-forest-900" />
              </button>
            </div>
          </div>
        </div>

        {/* Standard Email/Password Form */}
        <div className="bg-white py-6 px-5 sm:px-7 rounded-xl border border-campus-border shadow-xs">
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@demo.com"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
