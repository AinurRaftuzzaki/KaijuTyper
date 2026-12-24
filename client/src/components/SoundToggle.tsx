import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSoundStore } from '../lib/sound';

export const SoundToggle: React.FC = () => {
  const { muted, toggleMute } = useSoundStore();

  return (
    <button
      type="button"
      onClick={toggleMute}
      title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
      aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
      className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition"
    >
      {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-sky-400" />}
    </button>
  );
};
