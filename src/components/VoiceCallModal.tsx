import React, { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { UstadProfile } from '../types';

interface VoiceCallModalProps {
  isOpen: boolean;
  ustad: UstadProfile;
  onEndCall: () => void;
}

export const VoiceCallModal: React.FC<VoiceCallModalProps> = ({
  isOpen,
  ustad,
  onEndCall,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      setSeconds(0);
      setMuted(false);
      return;
    }
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const connected = seconds >= 2;
  const mins = String(Math.floor(Math.max(0, seconds - 2) / 60)).padStart(2, '0');
  const secs = String(Math.max(0, seconds - 2) % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Voice call with ${ustad.name}`}
    >
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 text-white p-7 border border-slate-800 shadow-2xl text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 mb-6">
          <ShieldCheck className="w-4 h-4" />
          <span>Number Masked for Privacy</span>
        </div>

        <div className="mx-auto w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl font-bold text-white">
          {ustad.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')}
        </div>

        <h3 className="mt-4 text-xl font-bold text-white">{ustad.name}</h3>
        <p className="mt-1 text-xs font-mono text-slate-400">{ustad.phoneMasked}</p>

        <p className="mt-5 text-sm font-mono tabular-nums text-emerald-400">
          {connected ? `Connected · ${mins}:${secs}` : 'Ringing UstadGo Bridge...'}
        </p>

        <p className="mt-2 text-xs text-slate-400 min-h-[32px]">
          {connected
            ? muted
              ? 'Your microphone is muted'
              : '"Assalam o alaikum, main sector markaz se nikal chuka hoon."'
            : 'Connecting via verified Lahore dispatch relay'}
        </p>

        <div className="mt-8 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              muted
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onEndCall}
            aria-label="End call"
            className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors cursor-pointer"
          >
            <PhoneOff className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setSpeaker((prev) => !prev)}
            aria-label={speaker ? 'Disable speaker' : 'Enable speaker'}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              speaker
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {speaker ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
