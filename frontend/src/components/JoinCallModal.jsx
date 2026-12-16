import React, { useState } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Info } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Modal from './meridian/Modal';
import { Button } from './meridian';

export default function JoinCallModal({ isOpen, onClose, session }) {
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const toast = useToast();

  if (!isOpen || !session) return null;

  return (
    <Modal
      open={!!isOpen}
      onClose={onClose}
      title={session.title || '1:1 Mentorship Call'}
      description={`With ${session.mentor?.name || session.student?.name || 'Partner'} · ${session.duration_minutes || 30} mins`}
      size="md"
    >
      <div className="space-y-4 text-center">
        <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-m-teal">
          <span className="h-2 w-2 rounded-full bg-m-teal animate-live-pulse motion-reduce:animate-none" aria-hidden />
          <span>Live session call room (demo preview)</span>
        </div>

        <div className="aspect-video rounded-xl border border-m-line bg-m-raised flex flex-col items-center justify-center p-6">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-m-teal/40 bg-m-teal/10 text-m-teal">
            <Video className="h-7 w-7" aria-hidden />
          </div>
          <p className="font-display text-lg text-m-ink">{session.title || '1:1 Mentorship Call'}</p>
          <p className="mt-1 text-xs text-m-muted">
            With {session.mentor?.name || session.student?.name || 'Partner'} ·{' '}
            <span className="font-data">{session.duration_minutes || 30}</span> mins
          </p>

          <div className="mt-4 flex max-w-sm items-center gap-2 rounded-lg border border-m-line bg-m-panel px-3 py-1.5 text-[11px] text-m-body">
            <Info className="h-3.5 w-3.5 shrink-0 text-m-teal" aria-hidden />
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
            className={`m-focus flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
              micMuted
                ? 'border-m-coral bg-m-coral text-m-on-accent'
                : 'border-m-line bg-m-raised text-m-ink hover:border-m-line-strong'
            }`}
            aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
            title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {micMuted ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
          </button>

          <button
            type="button"
            onClick={() => {
              setCamOff((c) => !c);
              toast.info(camOff ? 'Camera enabled (Demo).' : 'Camera paused (Demo).');
            }}
            className={`m-focus flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
              camOff
                ? 'border-m-coral bg-m-coral text-m-on-accent'
                : 'border-m-line bg-m-raised text-m-ink hover:border-m-line-strong'
            }`}
            aria-label={camOff ? 'Enable camera' : 'Pause camera'}
            title={camOff ? 'Enable camera' : 'Pause camera'}
          >
            {camOff ? <VideoOff className="h-4 w-4" aria-hidden /> : <Video className="h-4 w-4" aria-hidden />}
          </button>

          <Button type="button" variant="danger" onClick={onClose} aria-label="Exit call">
            <PhoneOff className="h-4 w-4" aria-hidden />
            <span>Exit preview</span>
          </Button>
        </div>

        <p className="border-t border-m-line pt-3 font-data text-[11px] text-m-muted">
          Scheduled: {new Date(session.scheduled_datetime).toLocaleString()}
        </p>
      </div>
    </Modal>
  );
}
