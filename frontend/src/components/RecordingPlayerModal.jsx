import React from 'react';
import { Play, Clock, Calendar } from 'lucide-react';
import Modal from './meridian/Modal';

export default function RecordingPlayerModal({ isOpen, onClose, recording, session }) {
  if (!isOpen || !recording) return null;

  const otherUser = session?.mentor || session?.student || { name: 'Demo User' };

  return (
    <Modal
      open={!!isOpen && !!recording}
      onClose={onClose}
      title={`Session Recording — ${otherUser.name}`}
      description={`${new Date(recording.created_at || Date.now()).toLocaleDateString()} · ${recording.duration_minutes || 30} mins`}
      size="xl"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-m-muted font-data">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden />
            {new Date(recording.created_at || Date.now()).toLocaleDateString()}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {recording.duration_minutes || 30} mins
          </span>
        </div>

        <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl border border-m-line bg-m-bg">
          {recording.video_url ? (
            <video
              src={recording.video_url}
              controls
              poster={recording.thumbnail_url}
              className="max-h-[65vh] w-full object-contain"
            />
          ) : (
            <div className="p-12 text-center text-m-muted">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-m-line bg-m-raised">
                <Play className="h-6 w-6 text-m-teal" aria-hidden />
              </div>
              <p className="text-sm font-medium text-m-ink">Demo Recording Unavailable</p>
              <p className="mt-1 text-xs text-m-muted">Video source URL not available.</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
