import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, ExternalLink, Sparkles, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Panel, DemoBadge } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import api from '../services/api';

export default function AssistantPage() {
  const { user } = useAuth();
  const sp = user?.student_profile;

  const [criteria, setCriteria] = useState({
    origin_country: user?.country_of_origin || 'Pakistan',
    destination_country: sp?.preferred_countries?.[0] || 'Germany',
    gpa: sp?.gpa?.toString() || '3.5',
    gpa_scale: '4.0',
    university: sp?.university || '',
    degree_level: sp?.degree_level || 'graduate',
    field_of_study: sp?.field_of_study || 'Computer Science',
    intake: 'All',
  });

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Provide your academic criteria and ask a question. I filter eligible scholarships in PostgreSQL first, rank scholarships and alumni mentors via pgvector (<=>), never invent external awards, and never guarantee admission.',
      scholarships: [],
      mentors: [],
      missing_fields: [],
    },
  ]);

  const handleAsk = async (e) => {
    e.preventDefault();
    const userMsg = question.trim() || 'Find eligible scholarships and mentors for my profile.';
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await api.post('/chat', {
        message: userMsg,
        criteria,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.data.reply,
          scholarships: res.data.scholarships || [],
          mentors: res.data.mentors || [],
          missing_fields: res.data.missing_fields || [],
          mode: res.data.mode,
          pgvector_active: res.data.pgvector_active,
          gemini_configured: res.data.gemini_configured,
          embedding_source: res.data.embedding_source,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.error || 'Unable to reach advisor service.',
          scholarships: [],
          mentors: [],
          missing_fields: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Bot}
        eyebrow="Grounded RAG advisor"
        title="Scholarship & mentor advisor"
        subtitle="SQL eligibility filtering + pgvector (<=>) cosine similarity grounded strictly on verified database records."
      />

      <Panel className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="m-label">Your eligibility parameters</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-m-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-m-teal" aria-hidden />
            Grounded to database records only · Never promises admission
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
          <div>
            <label htmlFor="adv-origin" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              Origin
            </label>
            <input
              id="adv-origin"
              type="text"
              value={criteria.origin_country}
              onChange={(e) => setCriteria({ ...criteria, origin_country: e.target.value })}
              className="m-input h-9 text-xs"
            />
          </div>
          <div>
            <label htmlFor="adv-dest" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              Destination
            </label>
            <select
              id="adv-dest"
              value={criteria.destination_country}
              onChange={(e) => setCriteria({ ...criteria, destination_country: e.target.value })}
              className="m-input h-9 py-0 text-xs"
            >
              <option value="All">Any Country</option>
              <option value="Germany">Germany</option>
              <option value="UK">UK</option>
              <option value="USA">USA</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
              <option value="Netherlands">Netherlands</option>
              <option value="Turkey">Turkey</option>
              <option value="China">China</option>
              <option value="South Korea">South Korea</option>
              <option value="UAE">UAE</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-m-muted">GPA &amp; Scale</label>
            <div className="flex gap-1">
              <input
                aria-label="GPA value"
                type="number"
                step="0.01"
                value={criteria.gpa}
                onChange={(e) => setCriteria({ ...criteria, gpa: e.target.value })}
                className="m-input h-9 w-1/2 px-2 font-data text-xs"
              />
              <select
                aria-label="GPA scale"
                value={criteria.gpa_scale}
                onChange={(e) => setCriteria({ ...criteria, gpa_scale: e.target.value })}
                className="m-input h-9 w-1/2 px-1.5 py-0 font-data text-xs"
              >
                <option value="4.0">/ 4.0</option>
                <option value="5.0">/ 5.0</option>
                <option value="10.0">/ 10</option>
                <option value="100">/ 100</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="adv-uni" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              University
            </label>
            <input
              id="adv-uni"
              type="text"
              value={criteria.university}
              onChange={(e) => setCriteria({ ...criteria, university: e.target.value })}
              placeholder="Current university"
              className="m-input h-9 text-xs"
            />
          </div>
          <div>
            <label htmlFor="adv-deg" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              Degree
            </label>
            <select
              id="adv-deg"
              value={criteria.degree_level}
              onChange={(e) => setCriteria({ ...criteria, degree_level: e.target.value })}
              className="m-input h-9 py-0 text-xs"
            >
              <option value="graduate">Graduate</option>
              <option value="undergraduate">Undergraduate</option>
            </select>
          </div>
          <div>
            <label htmlFor="adv-field" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              Field
            </label>
            <input
              id="adv-field"
              type="text"
              value={criteria.field_of_study}
              onChange={(e) => setCriteria({ ...criteria, field_of_study: e.target.value })}
              className="m-input h-9 text-xs"
            />
          </div>
          <div>
            <label htmlFor="adv-intake" className="mb-1 block text-[10px] font-bold uppercase text-m-muted">
              Intake
            </label>
            <select
              id="adv-intake"
              value={criteria.intake}
              onChange={(e) => setCriteria({ ...criteria, intake: e.target.value })}
              className="m-input h-9 py-0 text-xs"
            >
              <option value="All">All Intakes</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Rolling">Rolling</option>
            </select>
          </div>
        </div>
      </Panel>

      <Panel className="flex flex-col overflow-hidden p-0">
        <div className="max-h-[520px] space-y-4 overflow-y-auto bg-m-raised/30 p-4">
          {messages.map((m, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-m-teal text-m-on-accent'
                      : 'border border-m-line bg-m-panel text-m-ink'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.mode && (
                    <p className="mt-1.5 font-data text-[10px] text-m-muted">
                      Engine:{' '}
                      {m.mode === 'gemini_rag'
                        ? 'Gemini RAG + pgvector (<=>)'
                        : 'SQL Eligibility + pgvector (<=>) Fallback'}
                      {!m.gemini_configured &&
                        ' · Add GEMINI_API_KEY in backend/.env to enable Gemini replies'}
                    </p>
                  )}
                  {m.missing_fields?.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-m-gold">
                      Please fill in missing criteria above for tighter matching:{' '}
                      {m.missing_fields.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {m.scholarships?.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {m.scholarships.map((s) => (
                    <div
                      key={s.id}
                      className="space-y-1.5 rounded-lg border border-m-line bg-m-panel p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-data text-[11px] font-semibold text-m-teal">
                          <Sparkles className="h-3 w-3" aria-hidden />
                          {s.match_score}% Match
                        </span>
                        <span className="text-[10px] text-m-muted">
                          {s.country} · {s.intake}
                        </span>
                      </div>
                      <Link
                        to={`/scholarships/${s.id}`}
                        className="m-focus block font-display text-sm font-medium text-m-ink hover:text-m-teal hover:underline"
                      >
                        {s.title}
                      </Link>
                      <p className="line-clamp-2 text-[11px] text-m-body">{s.match_reason}</p>
                      {s.official_url && (
                        <a
                          href={s.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="m-focus inline-flex items-center gap-1 text-[11px] font-semibold text-m-teal hover:underline"
                        >
                          <span>Official Link</span>
                          <ExternalLink className="h-3 w-3" aria-hidden />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {m.mentors?.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {m.mentors.map((mentor) => (
                    <Link
                      key={mentor.id}
                      to={`/mentors/${mentor.id}`}
                      className="m-focus flex items-center gap-2.5 rounded-lg border border-m-line bg-m-panel p-3 text-xs transition-colors hover:border-m-line-strong"
                    >
                      <Avatar src={mentor.avatar_url} name={mentor.name} size={36} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="truncate font-semibold text-m-ink">{mentor.name}</span>
                          {mentor.is_demo && <DemoBadge />}
                        </div>
                        <p className="truncate text-[10px] text-m-teal">{mentor.scholarship_they_hold}</p>
                        {mentor.match_reason && (
                          <p className="line-clamp-1 text-[10px] text-m-muted">{mentor.match_reason}</p>
                        )}
                        <p className="flex items-center gap-1 font-data text-[10px] text-m-muted">
                          <Star className="h-2.5 w-2.5 fill-m-gold text-m-gold" aria-hidden />
                          {Number(mentor.rating).toFixed(1)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAsk} className="flex gap-2 border-t border-m-line bg-m-panel p-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about DAAD, Stanford, Harvard, GPA cutoffs, or matching mentors..."
            className="m-input h-9 flex-1 text-xs"
          />
          <Button type="submit" size="sm" disabled={loading}>
            <Send className="h-3.5 w-3.5" aria-hidden />
            <span>{loading ? 'Searching…' : 'Ask'}</span>
          </Button>
        </form>
      </Panel>
    </div>
  );
}
