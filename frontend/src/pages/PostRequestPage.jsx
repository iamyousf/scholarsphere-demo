import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel } from '../components/ui/Primitives';
import { Button } from '../components/meridian';
import api from '../services/api';

const CATEGORIES = [
  'SOP review',
  'Visa guidance',
  'Interview prep',
  'Recommendation letter help',
  'University shortlisting',
  'Scholarship application review',
  'IELTS-TOEFL coaching',
  'Other',
];

export default function PostRequestPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    category: CATEGORIES[0],
    description: '',
    budget_min: '',
    budget_max: '',
    deadline: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (Number(formData.budget_min) > Number(formData.budget_max)) {
      setError('Minimum budget cannot exceed maximum budget.');
      setLoading(false);
      return;
    }

    try {
      await api.post('/service-requests', {
        ...formData,
        budget_min: Number(formData.budget_min),
        budget_max: Number(formData.budget_max),
      });
      toast.success('Custom service request published.');
      navigate('/my-requests');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to post request. Please check your inputs.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Briefcase}
        eyebrow="Reverse marketplace"
        title="Post a custom service request"
        subtitle="Describe what help you need and alumni mentors will submit tailored proposals."
      />

      <Panel>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="title" className="mb-1 block text-xs font-semibold text-m-body">
              Request Title <span className="text-m-coral">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              className="m-input h-10 text-xs"
              placeholder="e.g., Detailed SOP Review for DAAD STEM Application"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-1 block text-xs font-semibold text-m-body">
              Service Category <span className="text-m-coral">*</span>
            </label>
            <select
              id="category"
              name="category"
              required
              className="m-input h-10 text-xs"
              value={formData.category}
              onChange={handleChange}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-xs font-semibold text-m-body">
              Requirements &amp; Background <span className="text-m-coral">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              className="m-input text-xs resize-y"
              placeholder="Outline your target universities, current draft status, and specific guidance needed..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-m-body">
                Budget Range (USD) <span className="text-m-coral">*</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-m-muted" aria-hidden />
                  <input
                    type="number"
                    name="budget_min"
                    required
                    min="0"
                    className="m-input h-10 pl-8 font-data text-xs"
                    placeholder="Min"
                    value={formData.budget_min}
                    onChange={handleChange}
                  />
                </div>
                <span className="text-xs text-m-muted">to</span>
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-m-muted" aria-hidden />
                  <input
                    type="number"
                    name="budget_max"
                    required
                    min="0"
                    className="m-input h-10 pl-8 font-data text-xs"
                    placeholder="Max"
                    value={formData.budget_max}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="deadline" className="mb-1 block text-xs font-semibold text-m-body">
                Needed By <span className="text-m-coral">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-m-muted" aria-hidden />
                <input
                  type="date"
                  id="deadline"
                  name="deadline"
                  required
                  className="m-input h-10 pl-9 text-xs"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-m-line pt-4">
            <Button type="button" variant="secondary" size="sm" onClick={() => navigate('/my-requests')}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? 'Publishing…' : 'Publish Request'}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
