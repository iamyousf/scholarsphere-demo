import React from 'react';
import { Check, ExternalLink } from 'lucide-react';
import Modal from './meridian/Modal';
import { Countdown } from './meridian';

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/** Side-by-side comparison (up to 3). Props unchanged. */
export default function ScholarshipCompareModal({ isOpen, onClose, scholarships = [] }) {
  const open = isOpen && scholarships.length > 0;

  const rows = [
    { label: 'Provider', render: (s) => s.provider },
    { label: 'Country', render: (s) => s.country },
    { label: 'Degree level', render: (s) => <span className="capitalize">{s.degree_level}</span> },
    { label: 'Field of study', render: (s) => s.field_of_study },
    { label: 'Intake', render: (s) => s.intake || 'Unknown' },
    { label: 'Minimum GPA', render: (s) => <span className="font-data">{Number(s.min_gpa_required || 0).toFixed(2)} / 4.0</span> },
    {
      label: 'Funding',
      render: (s) => (s.funding_type === 'full' ? <span className="text-m-teal">Full funding</span> : 'Partial grant'),
    },
    { label: 'Coverage', render: (s) => s.amount_description },
    {
      label: 'Deadline',
      render: (s) => (
        <span className="flex flex-col items-start gap-1">
          <span className="font-data text-m-gold">{fmt(s.deadline)}</span>
          <Countdown deadline={s.deadline} days={s.days_remaining} status={s.deadline_status} />
        </span>
      ),
    },
    ...(scholarships.some((s) => s.match_score != null)
      ? [{ label: 'Your match', render: (s) => (s.match_score != null ? <span className="font-data text-m-teal">{s.match_score}%</span> : '–') }]
      : []),
    {
      label: 'Required documents',
      render: (s) => (
        <ul className="space-y-1">
          {(s.required_documents || []).map((doc) => (
            <li key={doc} className="flex items-start gap-1.5 text-[11.5px]">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-m-teal" aria-hidden />
              {doc}
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: 'Official portal',
      render: (s) =>
        s.official_url ? (
          <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="m-focus inline-flex items-center gap-1 rounded font-semibold text-m-teal hover:underline">
            Open portal <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        ) : (
          <span className="text-m-muted">Unknown</span>
        ),
    },
  ];

  return (
    <Modal open={open} onClose={onClose} size="full" title="Compare scholarships" description={`${scholarships.length} selected programs, side by side`}>
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-m-line">
              <th scope="col" className="w-36 py-3 pr-3 align-top text-[10.5px] font-semibold uppercase tracking-[0.12em] text-m-muted">
                Attribute
              </th>
              {scholarships.map((s) => (
                <th key={s.id} scope="col" className="min-w-[200px] px-3 py-3 align-top font-display text-[15px] font-medium text-m-ink">
                  {s.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-m-line">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-m-raised/40">
                <th scope="row" className="py-3 pr-3 align-top font-semibold text-m-muted">
                  {row.label}
                </th>
                {scholarships.map((s) => (
                  <td key={s.id} className="px-3 py-3 align-top text-m-body">
                    {row.render(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
