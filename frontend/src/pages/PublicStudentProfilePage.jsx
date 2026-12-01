import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { GraduationCap, MapPin, Briefcase, Award, Target } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge, LoadingState, ErrorState } from '../components/ui/Primitives';
import api from '../services/api';

export default function PublicStudentProfilePage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStudent = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/students/${id}`);
      setStudent(res.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Student profile not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudent();
  }, [id]);

  if (loading) return <LoadingState message="Loading student profile..." />;
  if (error || !student) return <ErrorState message={error} onRetry={loadStudent} />;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        <div className="h-28 bg-forest-900 border-b border-forest-950" />
        <div className="px-6 pb-6">
          <div className="-mt-12 mb-3 flex items-end justify-between gap-3">
            <img
              src={getAvatarUrl(student)}
              alt={student.name}
              className="w-24 h-24 rounded-full border-4 border-white bg-campus-subtle object-cover"
            />
            <div className="flex items-center gap-2">
              {student.is_demo && <DemoBadge label="Demo Profile" />}
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-campus-subtle border border-campus-border text-slate-700">
                Applicant
              </span>
            </div>
          </div>

          <h1 className="font-serif text-xl font-semibold text-slate-900">{student.name}</h1>
          <p className="text-xs text-slate-600 mt-0.5">{student.headline}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2 tabular-nums">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {student.country_of_origin}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5" />
              {student.university}
            </span>
            <span>·</span>
            <span>GPA {Number(student.gpa).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-3">
        <h2 className="font-serif text-base font-semibold text-slate-900">About & Goals</h2>
        <p className="text-xs text-slate-700 leading-relaxed">{student.bio}</p>
        {student.goals && (
          <div className="bg-campus-subtle border border-campus-border rounded-lg p-3 text-xs text-slate-800 flex items-start gap-2">
            <Target className="w-4 h-4 text-forest-800 flex-shrink-0 mt-0.5" />
            <span>{student.goals}</span>
          </div>
        )}
      </div>

      {(student.education?.length > 0 || student.experience?.length > 0) && (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-4">
          {student.education?.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-base font-semibold text-slate-900">Education</h2>
              {student.education.map((ed, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs">
                  <GraduationCap className="w-4 h-4 text-forest-800 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">{ed.school}</p>
                    <p className="text-slate-600">
                      {ed.degree} · {ed.field} ({ed.year})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {student.experience?.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-campus-border">
              <h2 className="font-serif text-base font-semibold text-slate-900">Experience</h2>
              {student.experience.map((ex, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs">
                  <Briefcase className="w-4 h-4 text-slate-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {ex.role} · {ex.org}
                    </p>
                    <p className="text-[11px] text-slate-500">{ex.period}</p>
                    <p className="text-slate-600 mt-0.5">{ex.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {student.achievements?.length > 0 && (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs p-5 space-y-2">
          <h2 className="font-serif text-base font-semibold text-slate-900">Honors & Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {student.achievements.map((a, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200 inline-flex items-center gap-1"
              >
                <Award className="w-3 h-3" />
                {a}
              </span>
            ))}
            {(student.skills || student.interests || []).map((sk, idx) => (
              <span
                key={`sk-${idx}`}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-campus-subtle text-slate-700 border border-campus-border"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
