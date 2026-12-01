import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertTriangle } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';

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
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col h-screen w-full">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Demo Mode — Local Camera Preview</span>
          <span className="text-slate-500 hidden sm:inline">· {session?.title}</span>
        </div>
        <div className="px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-mono text-white tabular-nums">
          {formatDuration(duration)}
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row p-4 gap-4 pb-24 overflow-hidden">
        <div className="flex-1 relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
          {error ? (
            <div className="text-center p-6 max-w-sm">
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <p className="text-slate-200 text-xs mb-4 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={retryMedia}
                className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Retry Camera
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform -scale-x-100 ${isVideoOff ? 'hidden' : ''}`}
              />
              {isVideoOff && (
                <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-lg font-semibold text-slate-200">
                  You
                </div>
              )}
              <div className="absolute bottom-3 left-3 bg-slate-900/90 border border-slate-700 px-2.5 py-1 rounded-md text-white text-xs">
                You
              </div>
            </>
          )}
        </div>

        <div className="w-full md:w-1/3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center flex-col p-6 text-center">
          <img
            src={getAvatarUrl(otherUser)}
            alt={otherUser.name}
            className="w-24 h-24 rounded-full object-cover border-2 border-slate-700 mb-3"
          />
          <h3 className="font-serif text-lg font-semibold text-white mb-1">{otherUser.name}</h3>
          <p className="text-slate-400 text-xs mb-4">{otherUser.headline || 'Session Partner'}</p>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
            Simulated Peer Connection
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 bg-slate-950 border-t border-slate-800 py-4 px-6 flex justify-center items-center gap-3">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            isMuted ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
          }`}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            isVideoOff ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
          }`}
        >
          {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={handleLeave}
          aria-label="End and complete session"
          className="px-5 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 text-xs font-semibold transition-colors ml-2"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End Call</span>
        </button>
      </div>
    </div>
  );
};

export default VideoCallRoom;
