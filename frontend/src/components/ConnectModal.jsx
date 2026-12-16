import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import Modal from './meridian/Modal';
import { Avatar, Button } from './meridian';

const ConnectModal = ({ isOpen, onClose, mentor, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/connections/request', { mentor_id: mentor.id, message: message.trim() });
      toast.success(`Connection request sent to ${mentor.name}.`);
      setMessage('');
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to send connection request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={!!isOpen && !!mentor}
      onClose={onClose}
      title="Connect with mentor"
      description="Connecting unlocks live calls and service bookings."
    >
      {mentor && (
        <form id="connect-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-m-line bg-m-raised/50 p-3">
            <Avatar src={getAvatarUrl(mentor)} name={mentor.name} size={44} />
            <div className="min-w-0">
              <p className="truncate font-display text-base text-m-ink">{mentor.name}</p>
              <p className="line-clamp-1 text-xs text-m-muted">{mentor.headline || mentor.scholarship_they_hold}</p>
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral">
              {error}
            </p>
          )}
          <div>
            <label htmlFor="connect-message" className="mb-1.5 block text-xs font-semibold text-m-body">
              Introductory note <span className="font-normal text-m-muted">(optional)</span>
            </label>
            <textarea
              id="connect-message"
              rows={4}
              maxLength={200}
              data-autofocus
              className="m-input resize-none text-sm"
              placeholder={`Hello ${mentor.name.split(' ')[0]}, I am applying in your field and would appreciate connecting before an intro call.`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <p className="mt-1 text-right font-data text-[11px] text-m-muted">{message.length}/200</p>
          </div>
          <div className="flex justify-end gap-2 border-t border-m-line pt-4">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={loading}>
              <Send className="h-3.5 w-3.5" aria-hidden /> {loading ? 'Sending…' : 'Send request'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default ConnectModal;
