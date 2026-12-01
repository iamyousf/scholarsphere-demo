import React from 'react';
import { X, Play, Clock, Calendar } from 'lucide-react';

const RecordingPlayerModal = ({ isOpen, onClose, recording, session }) => {
  if (!isOpen || !recording) return null;

  const otherUser = session?.mentor || session?.student || { name: 'Demo User' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75">
      <div className="bg-white rounded-xl border border-campus-border w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh] animate-page-enter motion-reduce:animate-none">
        <div className="px-5 py-4 border-b border-campus-border flex justify-between items-center bg-white">
          <div>
            <h2 className="font-serif text-lg font-semibold text-slate-900">
              Session Recording — {otherUser.name}
            </h2>
            <div className="flex items-center text-xs text-slate-500 mt-1 gap-4 tabular-nums">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(recording.created_at || Date.now()).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {recording.duration_minutes || 30} mins
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recording player"
            className="text-slate-400 hover:text-slate-700 transition-colors p-2 rounded-lg hover:bg-campus-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 bg-slate-950 relative flex items-center justify-center min-h-[300px]">
          {recording.video_url ? (
            <video
              src={recording.video_url}
              controls
              poster={recording.thumbnail_url}
              className="w-full max-h-[70vh] object-contain"
            />
          ) : (
            <div className="text-center text-slate-400 p-12">
              <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-3 border border-slate-700">
                <Play className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-200">Demo Recording Unavailable</p>
              <p className="text-xs mt-1 text-slate-400">Video source URL not available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecordingPlayerModal;
