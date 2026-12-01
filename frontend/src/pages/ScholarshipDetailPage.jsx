import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  DollarSign,
  MapPin,
  Bookmark,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowLeft,
  ExternalLink,
  Calendar
} from 'lucide-react';
import { LoadingState, ErrorState } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function ScholarshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent, refreshUser } = useAuth();
  const toast = useToast();

  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState({});

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/scholarships/${id}`);
      setScholarship(res.data);
      setIsSaved(res.data.is_saved);
      const savedMap = {};
      (res.data.checked_indices || []).forEach((idx) => {
        savedMap[idx] = true;
      });
      setCheckedDocs(savedMap);
    } catch (e) {
      console.error('Failed to load scholarship detail:', e);
      setError(e.response?.data?.error || 'Scholarship not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleToggleSave = async () => {
    if (!isStudent) return;
    setSaving(true);
    try {
      if (isSaved) {
        await api.delete(`/scholarships/${id}/save`);
        setIsSaved(false);
      } else {
        await api.post(`/scholarships/${id}/save`);
        setIsSaved(true);
      }
      await refreshUser();
    } catch (e) {
      console.error('Failed to toggle save:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDocCheck = async (index) => {
    const nextMap = {
      ...checkedDocs,
      [index]: !checkedDocs[index],
    };
    setCheckedDocs(nextMap);

    if (isStudent) {
      const checkedIndices = Object.keys(nextMap)
        .filter((k) => nextMap[k])
        .map((k) => parseInt(k, 10));
      try {
        await api.put(`/scholarships/${id}/checklist`, { checked_indices: checkedIndices });
      } catch (e) {
        toast.error('Failed to persist checklist update.');
      }
    }
  };

  if (loading) return <LoadingState message="Loading scholarship dossier..." />;
  if (error || !scholarship) {
    return (
      <ErrorState
        message={error || 'The requested scholarship could not be found.'}
        onRetry={loadDetail}
      />
    );
  }

  const studentGpa = user?.student_profile?.gpa;
  const minGpa = scholarship.min_gpa_required;
  const meetsGpa = studentGpa ? studentGpa >= minGpa : true;
  const isFullFunding = scholarship.funding_type?.toLowerCase() === 'full';

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-forest-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to listings</span>
      </button>

      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        {scholarship.image_url && (
          <div className="w-full h-48 sm:h-56 bg-campus-subtle overflow-hidden border-b border-campus-border relative">
            <img
              src={scholarship.image_url}
              alt={`${scholarship.title} campus`}
              className="w-full h-full object-cover"
            />
            {scholarship.banner_credit && (
              <span className="absolute bottom-2 right-3 text-[11px] bg-white/95 text-slate-700 border border-campus-border px-2.5 py-0.5 rounded">
                {scholarship.banner_credit}
              </span>
            )}
          </div>
        )}

        {/* Header Info */}
        <div className="p-5 sm:p-6 border-b border-campus-border bg-campus-subtle/40 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  isFullFunding
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-white text-slate-800 border-campus-border'
                }`}
              >
                {isFullFunding ? '100% Full Funding' : 'Partial Grant'}
              </span>

              {scholarship.deadline_status === 'upcoming' ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Upcoming Cycle
                </span>
              ) : scholarship.is_closing_soon ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  Closing Soon ({scholarship.days_remaining}d)
                </span>
              ) : (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-forest-50 text-forest-900 border border-forest-200">
                  Open for Applications
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {scholarship.official_url && (
                <a
                  href={scholarship.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Official Apply Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {isStudent && (
                <button
                  type="button"
                  onClick={handleToggleSave}
                  disabled={saving}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    isSaved
                      ? 'bg-forest-50 text-forest-900 border-forest-200'
                      : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-forest-800 text-forest-800' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 leading-snug">
              {scholarship.title}
            </h1>
            <p className="text-xs font-semibold text-forest-900 mt-1">
              {scholarship.provider}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white p-3.5 rounded-xl border border-campus-border tabular-nums">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Country</span>
              <span className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-forest-800" />
                {scholarship.country}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Degree Level</span>
              <span className="font-semibold text-slate-900 capitalize mt-0.5 block">
                {scholarship.degree_level}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Minimum GPA</span>
              <span className="font-semibold text-slate-900 mt-0.5 block">
                {scholarship.min_gpa_required?.toFixed(2)} / 4.0
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Deadline</span>
              <span className="font-semibold text-slate-900 mt-0.5 block">
                {new Date(scholarship.deadline).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
            <span>
              Intake Cycle: <strong className="text-slate-800">{scholarship.intake || 'Unknown'}</strong>
              {scholarship.last_checked
                ? ` · Last verified ${new Date(scholarship.last_checked).toLocaleDateString()}`
                : ''}
            </span>
            <span>ScholarSphere is an independent platform and is not affiliated with any university.</span>
          </div>
        </div>

        {/* Personalized Score Breakdown (if student logged in) */}
        {scholarship.scoring && (
          <div className="p-5 sm:p-6 border-b border-campus-border bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-forest-800" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Transparent Match Score Breakdown
                </h2>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 tabular-nums">
                {scholarship.scoring.match_score} / 100 pts ({scholarship.scoring.badge_text})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(scholarship.scoring.reasons_breakdown || []).map((reason, idx) => {
                const earned = !reason.endsWith('(+0)');
                return (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${
                      earned
                        ? 'bg-forest-50/70 border-forest-200 text-forest-950'
                        : 'bg-campus-subtle border-campus-border text-slate-600'
                    }`}
                  >
                    {earned ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    )}
                    <span>{reason}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* GPA Eligibility Audit */}
        {isStudent && user?.student_profile && (
          <div className="p-5 sm:p-6 border-b border-campus-border bg-campus-canvas">
            <h3 className="font-bold text-[11px] uppercase tracking-wider text-slate-500 mb-2">
              Academic GPA Eligibility Check
            </h3>
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                meetsGpa
                  ? 'bg-forest-50 border-forest-200 text-slate-900'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              {meetsGpa ? (
                <CheckCircle2 className="w-5 h-5 text-forest-800 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    {meetsGpa ? 'GPA Requirement Satisfied' : 'Below Typical Minimum GPA'}
                  </span>
                  <span className="font-mono font-semibold px-2 py-0.5 rounded bg-white border border-campus-border tabular-nums">
                    Yours: {Number(studentGpa).toFixed(2)} vs Min: {Number(minGpa).toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-700 leading-relaxed">
                  {meetsGpa
                    ? `Your GPA (${Number(studentGpa).toFixed(2)}) meets the minimum requirement of ${Number(minGpa).toFixed(2)} set by ${scholarship.provider}.`
                    : `Your profile GPA (${Number(studentGpa).toFixed(2)}) is below ${Number(minGpa).toFixed(2)}. Strong research or work experience may still offset GPA cutoffs.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Body Sections */}
        <div className="p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-serif text-base font-semibold text-slate-900 mb-2">
              Funding & Coverage
            </h2>
            <div className="bg-forest-50/60 border border-forest-200 rounded-xl p-4 text-xs flex items-start gap-2.5">
              <DollarSign className="w-5 h-5 text-forest-800 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900 text-sm">{scholarship.amount_description}</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Funding type: <strong className="capitalize">{scholarship.funding_type}</strong> · Field scope: <strong>{scholarship.field_of_study}</strong>
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-base font-semibold text-slate-900 mb-2">
              Program Overview
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {scholarship.description}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif text-base font-semibold text-slate-900">
                Required Documents Checklist
              </h2>
              <span className="text-[11px] text-slate-500">Click items to track readiness</span>
            </div>

            <div className="bg-campus-canvas border border-campus-border rounded-xl p-4 divide-y divide-campus-border">
              {(scholarship.required_documents || []).map((doc, idx) => (
                <label
                  key={idx}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 cursor-pointer select-none group"
                >
                  <input
                    type="checkbox"
                    checked={!!checkedDocs[idx]}
                    onChange={() => handleToggleDocCheck(idx)}
                    className="w-4 h-4 rounded accent-forest-900 border-campus-border cursor-pointer"
                  />
                  <span
                    className={`text-xs transition-colors ${
                      checkedDocs[idx]
                        ? 'line-through text-slate-400'
                        : 'text-slate-800 font-medium group-hover:text-forest-900'
                    }`}
                  >
                    {doc}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Mentor CTA */}
          <div className="bg-campus-subtle border border-campus-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-serif font-semibold text-sm text-slate-900">
                Preparing an application for {scholarship.country}?
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Connect with alumni mentors studying in {scholarship.country} for an initial free strategy call.
              </p>
            </div>
            <Link
              to={`/mentors?country=${encodeURIComponent(scholarship.country)}`}
              className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg transition-colors whitespace-nowrap"
            >
              Find Mentors in {scholarship.country}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
