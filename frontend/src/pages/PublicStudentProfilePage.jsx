import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, Briefcase, GraduationCap, MapPin, Sparkles, Target } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { DemoBadge, ErrorState, LoadingState, Panel, PanelTitle } from '../components/ui/Primitives';
import Ring from '../components/meridian/Ring';
import { NoContextPanel } from '../components/shell/ShellContext';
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <LoadingState message="Loading student profile…" />;
  if (error || !student) return <ErrorState message={error} onRetry={loadStudent} />;

  const skills = student.skills || student.interests || [];

  return (
    <div className="space-y-5">
      <NoContextPanel />
      <section className="overflow-hidden rounded-xl border border-m-line bg-m-panel/[0.94]" aria-labelledby="pub-name">
        <div
          aria-hidden
          className="h-28 sm:h-36"
          style={{
            backgroundImage: 'linear-gradient(rgb(var(--m-line)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--m-line)) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <img src={getAvatarUrl(student)} alt={student.name} className="h-24 w-24 rounded-full border-4 border-m-panel object-cover" />
            <div className="flex items-center gap-2">
              {student.is_demo && <DemoBadge label="Demo profile" />}
              <span className="rounded-full border border-m-line px-2.5 py-0.5 text-[11px] font-semibold text-m-body">Applicant</span>
            </div>
          </div>
          <h1 id="pub-name" className="mt-3 font-display text-2xl font-medium tracking-tight text-m-ink sm:text-3xl">{student.name}</h1>
          <p className="mt-1 text-sm text-m-body">{student.headline}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-m-muted">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{student.country_of_origin}</span>
            <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" aria-hidden />{student.university}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-6 border-t border-m-line pt-5">
            <Ring value={Number(student.gpa || 0)} max={4} display={Number(student.gpa || 0).toFixed(2)} size={56} tone="gold" label="GPA" sublabel="out of 4.0" />
            <Ring value={(student.achievements || []).length} max={Math.max(3, (student.achievements || []).length)} size={56} tone="teal" label="Honours" sublabel="listed on profile" />
          </div>
        </div>
      </section>

      <Panel>
        <PanelTitle>About and goals</PanelTitle>
        <p className="max-w-[68ch] text-[15px] leading-7 text-m-body">{student.bio}</p>
        {student.goals && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-m-teal/35 bg-m-teal/[0.06] p-3 text-sm text-m-ink">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-m-teal" aria-hidden /> {student.goals}
          </p>
        )}
      </Panel>

      {(student.education?.length > 0 || student.experience?.length > 0) && (
        <Panel>
          <PanelTitle icon={GraduationCap}>Education and experience</PanelTitle>
          <ol className="relative space-y-5 border-l border-m-line pl-5">
            {(student.education || []).map((ed, i) => (
              <li key={`e${i}`} className="relative">
                <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-teal bg-m-panel" />
                <p className="font-semibold text-m-ink">{ed.school}</p>
                <p className="text-sm text-m-body">{ed.degree} · {ed.field}</p>
                {ed.year && <p className="font-data text-xs text-m-muted">{ed.year}</p>}
              </li>
            ))}
            {(student.experience || []).map((ex, i) => (
              <li key={`x${i}`} className="relative">
                <span aria-hidden className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-m-gold bg-m-panel" />
                <p className="flex items-center gap-1.5 font-semibold text-m-ink"><Briefcase className="h-3.5 w-3.5 text-m-muted" aria-hidden />{ex.role}</p>
                <p className="text-sm text-m-body">{ex.org}</p>
                {ex.period && <p className="font-data text-xs text-m-muted">{ex.period}</p>}
                {ex.summary && <p className="mt-1 text-sm text-m-body">{ex.summary}</p>}
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {(student.achievements?.length > 0 || skills.length > 0) && (
        <Panel>
          <PanelTitle icon={Sparkles}>Honours and skills</PanelTitle>
          <div className="flex flex-wrap gap-1.5">
            {(student.achievements || []).map((a) => (
              <span key={a} className="inline-flex items-center gap-1 rounded border border-m-gold/40 px-2 py-0.5 text-xs text-m-gold"><Award className="h-3 w-3" aria-hidden />{a}</span>
            ))}
            {skills.map((sk) => <span key={sk} className="rounded border border-m-line px-2 py-0.5 text-xs text-m-body">{sk}</span>)}
          </div>
        </Panel>
      )}
    </div>
  );
}
