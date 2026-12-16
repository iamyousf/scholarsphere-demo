import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertTriangle } from 'lucide-react';
import { Avatar, Button } from './meridian';

const VideoCallRoom = ({ session, onLeaveCall, onLeave }) => {
  const [stream, setStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const otherUser = session?.mentor || session?.student || { name: 'Demo User', headline: 'Mentor' };

  useEffect(() => {
    let isMounted = true;

    const startMedia = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (isMounted) {
          streamRef.current = mediaStream;
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        } else {
          mediaStream.getTracks().forEach((track) => track.stop());
        }
      } catch (err) {
        if (isMounted) {
          setError('Camera permission denied or device not found. You can still end the demo session.');
          console.error('Error accessing media devices.', err);
        }
      }
    };

    startMedia();

    const timer = setInterval(() => {
      if (isMounted) setDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      isMounted = false;
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const handleLeave = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    const cb = onLeaveCall || onLeave;
    if (cb) cb();
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const retryMedia = async () => {
    setError('');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = mediaStream;
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('Camera permission denied or device not found.');
    }
  };

  return (
    <div data-theme="dark" className="meridian fixed inset-0 z-[80] flex h-screen w-full flex-col bg-m-bg text-m-ink">
      <div className="flex items-center justify-between border-b border-m-line bg-m-panel px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-m-ink">
          <span className="h-2 w-2 rounded-full bg-m-teal animate-live-pulse motion-reduce:animate-none" aria-hidden />
          <span>Demo Mode — Local Camera Preview</span>
          <span className="hidden text-m-muted sm:inline">· {session?.title}</span>
        </div>
        <div className="rounded-md border border-m-line bg-m-raised px-3 py-1 font-data text-xs text-m-ink">
          {formatDuration(duration)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-hidden p-4 pb-24 md:flex-row">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-m-line bg-m-panel">
          {error ? (
            <div className="max-w-sm p-6 text-center">
              <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-m-gold" aria-hidden />
              <p className="mb-4 text-xs leading-relaxed text-m-body">{error}</p>
              <Button type="button" size="sm" onClick={retryMedia}>
                Retry Camera
              </Button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full -scale-x-100 object-cover ${isVideoOff ? 'hidden' : ''}`}
              />
              {isVideoOff && (
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-m-line bg-m-raised text-base font-semibold text-m-ink">
                  You
                </div>
              )}
              <div className="absolute bottom-3 left-3 rounded-md border border-m-line bg-m-panel/95 px-2.5 py-1 text-xs text-m-ink">
                You
              </div>
            </>
          )}
        </div>

        <div className="flex w-full flex-col items-center justify-center rounded-xl border border-m-line bg-m-panel p-6 text-center md:w-1/3">
          <Avatar src={otherUser.avatar_url} name={otherUser.name} size={88} ring className="mb-3" />
          <h3 className="font-display text-lg font-medium text-m-ink">{otherUser.name}</h3>
          <p className="mb-4 text-xs text-m-muted">{otherUser.headline || 'Session Partner'}</p>
          <span className="rounded-full border border-m-line bg-m-raised px-2.5 py-1 text-[11px] font-medium text-m-body">
            Simulated Peer Connection
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 border-t border-m-line bg-m-panel px-6 py-4">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className={`m-focus flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
            isMuted ? 'border-m-coral bg-m-coral text-m-on-accent' : 'border-m-line bg-m-raised text-m-ink hover:border-m-line-strong'
          }`}
        >
          {isMuted ? <MicOff className="h-5 w-5" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
          className={`m-focus flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
            isVideoOff ? 'border-m-coral bg-m-coral text-m-on-accent' : 'border-m-line bg-m-raised text-m-ink hover:border-m-line-strong'
          }`}
        >
          {isVideoOff ? <VideoOff className="h-5 w-5" aria-hidden /> : <Video className="h-5 w-5" aria-hidden />}
        </button>
        <Button type="button" variant="danger" onClick={handleLeave} aria-label="End and complete session" className="ml-2 h-12 rounded-full px-5">
          <PhoneOff className="h-4 w-4" aria-hidden />
          <span>End Call</span>
        </Button>
      </div>
    </div>
  );
};

export default VideoCallRoom;
