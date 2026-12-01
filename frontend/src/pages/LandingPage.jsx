import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Video,
  ShieldCheck,
  ArrowRight,
  FlaskConical,
  BookOpen,
  Users
} from 'lucide-react';
import api from '../services/api';

export default function LandingPage() {
  const [stats, setStats] = useState({
    students_count: 60,
    mentors_count: 50,
    scholarships_count: 40,
    countries_count: 10,
    total_sessions_count: 140,
    success_rate_percent: 94
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.get('/stats/overview');
        setStats(res.data);
      } catch (e) {
        console.error('Failed to load stats:', e);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-campus-canvas flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-campus-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-forest-900 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-bold text-lg tracking-tight text-slate-900">
                Scholar<span className="text-forest-800">Sphere</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 ml-2 text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                <FlaskConical className="w-2.5 h-2.5" />
                Academic Demo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/scholarships"
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg transition-colors"
            >
              Browse Scholarships
            </Link>
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-700 hover:text-forest-900 px-3.5 py-2 rounded-lg border border-campus-border bg-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="text-xs font-semibold text-white bg-forest-900 hover:bg-forest-950 px-4 py-2 rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-campus-border py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center animate-page-enter motion-reduce:animate-none">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-200 text-forest-900 text-xs font-semibold mb-6">
            <BookOpen className="w-3.5 h-3.5 text-forest-800" />
            <span>Explainable Scholarship Matching · Verified Alumni Mentorship</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.15]">
            Discover funded scholarships.
            <br className="hidden sm:block" />
            <span className="text-forest-900">Prepare with scholars who won them.</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            ScholarSphere connects ambitious international applicants with transparent eligibility scoring and 1:1 guidance from DAAD, Chevening, Fulbright, and Erasmus Mundus alumni mentors.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Explore Demo (1-Click Sign In)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/signup"
              className="w-full sm:w-auto px-6 py-3 bg-campus-subtle hover:bg-campus-muted border border-campus-border text-slate-800 font-semibold text-sm rounded-lg transition-colors"
            >
              Create Account
            </Link>
          </div>

          <div className="mt-7 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-xs text-amber-900">
            <FlaskConical className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
            <span>
              <strong>Demo Environment:</strong> Pre-populated with {stats.students_count} demo students, {stats.mentors_count} demo mentors, and {stats.scholarships_count} international scholarships.
            </span>
          </div>
        </div>
      </section>

      {/* Institutional Stats Bar */}
      <section className="bg-campus-subtle border-b border-campus-border py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="bg-white rounded-xl border border-campus-border p-4">
              <div className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900 tabular-nums">
                {stats.students_count}+
              </div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Student Profiles
              </p>
            </div>
            <div className="bg-white rounded-xl border border-campus-border p-4">
              <div className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900 tabular-nums">
                {stats.mentors_count}+
              </div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Alumni Mentors
              </p>
            </div>
            <div className="bg-white rounded-xl border border-campus-border p-4">
              <div className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900 tabular-nums">
                {stats.scholarships_count}+
              </div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Curated Scholarships
              </p>
            </div>
            <div className="bg-white rounded-xl border border-campus-border p-4">
              <div className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900 tabular-nums">
                {stats.countries_count}
              </div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">
                Host Countries
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-14 bg-campus-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900">
              Built for Serious Applicants
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Transparent eligibility scoring paired with structured mentorship workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl p-6 border border-campus-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-lg bg-forest-50 border border-forest-200 text-forest-900 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-base text-slate-900">Explainable Match Scoring</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every scholarship is scored 0–100 across field of study (+30), preferred country (+25), GPA (+20), degree level (+15), and funding coverage (+10).
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-campus-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-lg bg-campus-subtle border border-campus-border text-slate-800 flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-base text-slate-900">First Strategy Call Free</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect with an alumnus mentor and schedule your initial 1:1 consultation at zero cost, enforced automatically by the backend eligibility rule.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-campus-border shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-lg bg-forest-50 border border-forest-200 text-forest-900 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-base text-slate-900">Verified Mentorship Reviews</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Reviews are restricted strictly to students with completed sessions, fueling transparent Feedback Verified trust indicators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 bg-white border-t border-campus-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900">
            <Users className="w-4 h-4" />
            <span>Ready to evaluate the platform?</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900">
            Test student and mentor workflows with 1-click demo accounts
          </h3>
          <div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors"
            >
              <span>Open Demo Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 text-xs py-7 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span className="font-serif font-semibold text-white text-sm">ScholarSphere</span>
            <span className="text-[11px] text-slate-500">· Final Year Project Demonstration</span>
          </div>
          <p className="text-[11px]">
            Academic discovery & mentorship marketplace · Payments simulated in demo mode.
          </p>
        </div>
      </footer>
    </div>
  );
}
