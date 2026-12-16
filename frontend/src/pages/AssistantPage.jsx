import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, ExternalLink, Sparkles, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, DemoBadge } from '../components/ui/Primitives';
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
      text: 'Provide your academic criteria and ask a question. I filter eligible scholarships directly in PostgreSQL first, never invent external awards, and never guarantee admission.',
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
    <div className="space-y-4">
      <PageHeader
        icon={Bot}
        title="Grounded Scholarship & Mentor Advisor"
        subtitle="SQL eligibility filtering + Gemini/pgvector-ready RAG grounded strictly on database records"
      />

      {/* Student Criteria Panel */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-semibold text-slate-900">Your Eligibility Parameters</span>
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-forest-800" />
            Grounded to verified database records only
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Origin</label>
            <input
              type="text"
              value={criteria.origin_country}
              onChange={(e) => setCriteria({ ...criteria, origin_country: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none focus:border-forest-800"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Destination</label>
            <select
              value={criteria.destination_country}
              onChange={(e) => setCriteria({ ...criteria, destination_country: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none focus:border-forest-800"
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
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">GPA & Scale</label>
            <div className="flex gap-1">
              <input
                type="number"
                step="0.01"
                value={criteria.gpa}
                onChange={(e) => setCriteria({ ...criteria, gpa: e.target.value })}
                className="w-1/2 px-2 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none tabular-nums"
              />
              <select
                value={criteria.gpa_scale}
                onChange={(e) => setCriteria({ ...criteria, gpa_scale: e.target.value })}
                className="w-1/2 px-1.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none tabular-nums"
              >
                <option value="4.0">/ 4.0</option>
                <option value="5.0">/ 5.0</option>
                <option value="10.0">/ 10</option>
                <option value="100">/ 100</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">University</label>
            <input
              type="text"
              value={criteria.university}
              onChange={(e) => setCriteria({ ...criteria, university: e.target.value })}
              placeholder="Current university"
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Degree</label>
            <select
              value={criteria.degree_level}
              onChange={(e) => setCriteria({ ...criteria, degree_level: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none"
            >
              <option value="graduate">Graduate</option>
              <option value="undergraduate">Undergraduate</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Field</label>
            <input
              type="text"
              value={criteria.field_of_study}
              onChange={(e) => setCriteria({ ...criteria, field_of_study: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Intake</label>
            <select
              value={criteria.intake}
              onChange={(e) => setCriteria({ ...criteria, intake: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-campus-border bg-campus-subtle outline-none"
            >
              <option value="All">All Intakes</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Rolling">Rolling</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden flex flex-col">
        <div className="p-4 space-y-4 max-h-[520px] overflow-y-auto bg-campus-canvas/40">
          {messages.map((m, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-forest-900 text-white'
                      : 'bg-white border border-campus-border text-slate-800'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.mode && (
                    <p className="text-[10px] text-slate-500 mt-1.5 tabular-nums">
                      Engine: {m.mode === 'gemini_rag' ? 'Gemini RAG + pgvector (<=>)' : 'SQL Eligibility + pgvector (<=>) Fallback'}
                      {!m.gemini_configured && ' · Add GEMINI_API_KEY in backend/.env to enable Gemini replies'}
                    </p>
                  )}
                  {m.missing_fields?.length > 0 && (
                    <p className="text-[11px] text-amber-800 mt-1.5">
                      Please fill in missing criteria above for tighter matching: {m.missing_fields.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {m.scholarships?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {m.scholarships.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white rounded-lg border border-campus-border p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-forest-900 text-[11px] inline-flex items-center gap-1 tabular-nums">
                          <Sparkles className="w-3 h-3" />
                          {s.match_score}% Match
                        </span>
                        <span className="text-[10px] text-slate-500">{s.country} · {s.intake}</span>
                      </div>
                      <Link
                        to={`/scholarships/${s.id}`}
                        className="font-serif font-semibold text-slate-900 hover:text-forest-900 hover:underline block"
                      >
                        {s.title}
                      </Link>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{s.match_reason}</p>
                      {s.official_url && (
                        <a
                          href={s.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-900 hover:underline"
                        >
                          <span>Official Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {m.mentors?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {m.mentors.map((mentor) => (
                    <Link
                      key={mentor.id}
                      to={`/mentors/${mentor.id}`}
                      className="bg-white rounded-lg border border-campus-border hover:border-slate-300 p-3 flex items-center gap-2.5 text-xs transition-colors"
                    >
                      <img
                        src={getAvatarUrl(mentor)}
                        alt={mentor.name}
                        className="w-9 h-9 rounded-full border border-campus-border object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="font-semibold text-slate-900 truncate">{mentor.name}</span>
                          {mentor.is_demo && <DemoBadge />}
                        </div>
                        <p className="text-[10px] text-forest-900 truncate">{mentor.scholarship_they_hold}</p>
                        {mentor.match_reason && (
                          <p className="text-[10px] text-slate-600 line-clamp-1">{mentor.match_reason}</p>
                        )}
                        <p className="text-[10px] text-slate-500 flex items-center gap-1 tabular-nums">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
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

        <form onSubmit={handleAsk} className="p-3 bg-white border-t border-campus-border flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about DAAD, Stanford, Harvard, GPA cutoffs, or matching mentors..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-campus-border bg-campus-subtle focus:bg-white focus:border-forest-800 outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? 'Searching...' : 'Ask'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
