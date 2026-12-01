import React, { useState } from 'react';
import { X, Send } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const ConnectModal = ({ isOpen, onClose, mentor, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  if (!isOpen || !mentor) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/connections/request', {
        mentor_id: mentor.id,
        message: message.trim()
      });
      toast.success(`Connection request sent to ${mentor.name}.`);
      setMessage('');
      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to send connection request.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
      <div className="bg-white rounded-xl border border-campus-border shadow-xs w-full max-w-md overflow-hidden animate-page-enter motion-reduce:animate-none">
        <div className="px-5 py-4 border-b border-campus-border flex justify-between items-center">
          <h2 className="font-serif text-lg font-semibold text-slate-900">Connect with Mentor</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-campus-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3.5 p-3 rounded-lg bg-campus-subtle border border-campus-border">
              <img
                src={getAvatarUrl(mentor)}
                alt={mentor.name}
                className="w-12 h-12 rounded-full border border-campus-border object-cover bg-white"
              />
              <div className="min-w-0">
                <h3 className="font-serif font-semibold text-slate-900 text-sm truncate">{mentor.name}</h3>
                <p className="text-xs text-slate-600 line-clamp-1">{mentor.headline}</p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-800 text-xs rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="connect-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Add an introductory note (optional)
              </label>
              <textarea
                id="connect-message"
                rows={4}
                maxLength={200}
                className="w-full px-3 py-2 text-xs bg-white border border-campus-border rounded-lg focus:outline-none focus:ring-1 focus:ring-forest-800 focus:border-forest-800 resize-none"
                placeholder={`Hello ${mentor.name.split(' ')[0]}, I am applying in your field and would appreciate connecting before scheduling an intro call.`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <p className="mt-1.5 text-[11px] text-slate-500 text-right tabular-nums">
                {message.length}/200 characters
              </p>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-campus-subtle border-t border-campus-border flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-campus-border rounded-lg hover:bg-campus-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-forest-900 hover:bg-forest-950 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Send Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConnectModal;
