import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/Primitives';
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

const PostRequestPage = () => {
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
    <div className="space-y-4">
      <PageHeader
        icon={Briefcase}
        title="Post a Custom Service Request"
        subtitle="Describe what help you need and verified alumni mentors will submit proposals"
      />

      <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden">
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-800 text-xs rounded-lg border border-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-xs font-semibold text-slate-700 mb-1">
              Request Title <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              className="w-full px-3 py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none"
              placeholder="e.g., Detailed SOP Review for DAAD STEM Application"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">
              Service Category <span className="text-red-600">*</span>
            </label>
            <select
              id="category"
              name="category"
              required
              className="w-full px-3 py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none bg-white"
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
            <label htmlFor="description" className="block text-xs font-semibold text-slate-700 mb-1">
              Requirements & Background <span className="text-red-600">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              className="w-full px-3 py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none resize-y"
              placeholder="Outline your target universities, current draft status, and specific guidance needed..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Budget Range (USD) <span className="text-red-600">*</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <DollarSign className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    name="budget_min"
                    required
                    min="0"
                    className="pl-8 pr-3 w-full py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none tabular-nums"
                    placeholder="Min"
                    value={formData.budget_min}
                    onChange={handleChange}
                  />
                </div>
                <span className="text-xs text-slate-500">to</span>
                <div className="relative flex-1">
                  <DollarSign className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    name="budget_max"
                    required
                    min="0"
                    className="pl-8 pr-3 w-full py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none tabular-nums"
                    placeholder="Max"
                    value={formData.budget_max}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="deadline" className="block text-xs font-semibold text-slate-700 mb-1">
                Needed By <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Calendar className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  id="deadline"
                  name="deadline"
                  required
                  className="pl-9 pr-3 w-full py-2 border border-campus-border rounded-lg text-xs focus:ring-1 focus:ring-forest-800 focus:border-forest-800 outline-none"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2.5 border-t border-campus-border">
            <button
              type="button"
              onClick={() => navigate('/my-requests')}
              className="px-4 py-2 border border-campus-border rounded-lg text-xs font-semibold text-slate-700 hover:bg-campus-subtle transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-forest-900 hover:bg-forest-950 disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {loading && (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
              )}
              <span>Publish Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostRequestPage;
