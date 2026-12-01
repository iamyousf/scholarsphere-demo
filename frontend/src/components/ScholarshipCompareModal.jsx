import React from 'react';
import { X, ExternalLink, CheckCircle2, MapPin, GraduationCap, Calendar, DollarSign } from 'lucide-react';

export default function ScholarshipCompareModal({ isOpen, onClose, scholarships = [] }) {
  if (!isOpen || scholarships.length === 0) return null;

  const rows = [
    { label: 'Provider', render: (s) => s.provider },
    { label: 'Country', render: (s) => s.country },
    { label: 'Degree Level', render: (s) => <span className="capitalize">{s.degree_level}</span> },
    { label: 'Field of Study', render: (s) => s.field_of_study },
    { label: 'Intake Cycle', render: (s) => s.intake || 'Unknown' },
    { label: 'Min GPA', render: (s) => `${Number(s.min_gpa_required || 0).toFixed(2)} / 4.0` },
    {
      label: 'Funding Type',
      render: (s) => (s.funding_type === 'full' ? 'Full Funding (100%)' : 'Partial Grant'),
    },
    { label: 'Coverage Details', render: (s) => s.amount_description },
    {
      label: 'Deadline',
      render: (s) =>
        new Date(s.deadline).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
    },
    {
      label: 'Required Docs',
      render: (s) => (
        <ul className="space-y-1">
          {(s.required_documents || []).map((doc, idx) => (
            <li key={idx} className="flex items-start gap-1 text-[11px]">
              <CheckCircle2 className="w-3 h-3 text-forest-800 mt-0.5 flex-shrink-0" />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: 'Official Portal',
      render: (s) =>
        s.official_url ? (
          <a
            href={s.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-forest-900 font-semibold hover:underline"
          >
            <span>Open Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-slate-400">Unknown</span>
        ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
      <div className="bg-white rounded-xl border border-campus-border w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-page-enter motion-reduce:animate-none">
        <div className="px-5 py-4 border-b border-campus-border flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-slate-900">
              Side-by-Side Scholarship Comparison
            </h2>
            <p className="text-xs text-slate-500">Comparing {scholarships.length} selected programs</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-campus-subtle"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-auto flex-1 p-5">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-campus-border">
                <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 w-36 align-top">
                  Attribute
                </th>
                {scholarships.map((s) => (
                  <th
                    key={s.id}
                    className="py-3 px-3 font-serif text-sm font-semibold text-slate-900 min-w-[210px] align-top"
                  >
                    {s.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-campus-border">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-campus-subtle/40">
                  <td className="py-3 px-3 font-semibold text-slate-700 align-top">{row.label}</td>
                  {scholarships.map((s) => (
                    <td key={s.id} className="py-3 px-3 text-slate-700 align-top tabular-nums">
                      {row.render(s)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
