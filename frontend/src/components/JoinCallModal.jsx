import React, { useState } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function JoinCallModal({ isOpen, onClose, session }) {
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const toast = useToast();

  if (!isOpen || !session) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75">
      <div className="bg-slate-900 text-white rounded-xl border border-slate-700 w-full max-w-lg overflow-hidden animate-page-enter motion-reduce:animate-none">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-xs tracking-wide uppercase text-slate-300">
              Live Session Call Room (Demo Preview)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close call modal"
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 text-center space-y-5">
          <div className="aspect-video bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center p-6">
            <div className="w-14 h-14 rounded-full bg-forest-900 border border-forest-700 flex items-center justify-center text-emerald-300 mb-3">
              <Video className="w-7 h-7" />
            </div>

            <h3 className="font-serif text-lg font-semibold text-white mb-1">
              {session.title || '1:1 Mentorship Call'}
            </h3>
            <p className="text-xs text-slate-400">
              With {session.mentor?.name || session.student?.name || 'Partner'} · {session.duration_minutes || 30} mins
            </p>

            <div className="mt-4 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300 flex items-center gap-2 max-w-sm">
              <Info className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Demo call preview — real-time WebRTC signaling is simulated.</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMicMuted((m) => !m);
                toast.info(micMuted ? 'Microphone unmuted (Demo).' : 'Microphone muted (Demo).');
              }}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                micMuted ? 'bg-red-700 hover:bg-red-800 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setCamOff((c) => !c);
                toast.info(camOff ? 'Camera enabled (Demo).' : 'Camera paused (Demo).');
              }}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                camOff ? 'bg-red-700 hover:bg-red-800 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title={camOff ? 'Enable camera' : 'Pause camera'}
            >
              {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors"
              title="Exit call"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-950 p-3 border-t border-slate-800 text-center text-[11px] text-slate-400">
          Scheduled: {new Date(session.scheduled_datetime).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
