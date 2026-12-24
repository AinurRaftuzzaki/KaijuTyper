import { create } from 'zustand';

const STORAGE_KEY = 'kaijutyper_muted';

interface SoundState {
  muted: boolean;
  toggleMute: () => void;
}

export const useSoundStore = create<SoundState>((set) => ({
  muted:
    typeof window !== 'undefined'
      ? window.localStorage.getItem(STORAGE_KEY) === 'true'
      : false,
  toggleMute: () =>
    set((s) => {
      const next = !s.muted;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      }
      return { muted: next };
    }),
}));

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (useSoundStore.getState().muted) return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  endFreq: number,
  durationSec: number,
  type: OscillatorType,
  gainValue: number,
  delaySec = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + durationSec);

  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec);
}

export function playHitSound(isCrit = false): void {
  if (isCrit) {
    playTone(580, 1120, 0.11, 'triangle', 0.14);
    playTone(880, 1480, 0.14, 'sine', 0.1, 0.03);
  } else {
    playTone(420, 220, 0.06, 'triangle', 0.08);
  }
}

export function playMissSound(): void {
  playTone(170, 95, 0.12, 'sawtooth', 0.09);
}

export function playMonsterAttackSound(): void {
  playTone(140, 48, 0.24, 'sawtooth', 0.15);
  playTone(90, 40, 0.28, 'square', 0.08, 0.02);
}

export function playWaveClearSound(): void {
  playTone(523.25, 523.25, 0.12, 'triangle', 0.1, 0);
  playTone(659.25, 659.25, 0.12, 'triangle', 0.1, 0.09);
  playTone(783.99, 783.99, 0.18, 'triangle', 0.12, 0.18);
}

export function playVictorySound(): void {
  playTone(523.25, 523.25, 0.14, 'triangle', 0.12, 0);
  playTone(659.25, 659.25, 0.14, 'triangle', 0.12, 0.1);
  playTone(783.99, 783.99, 0.14, 'triangle', 0.12, 0.2);
  playTone(1046.5, 1046.5, 0.3, 'triangle', 0.14, 0.3);
}

export function playDefeatSound(): void {
  playTone(330, 260, 0.18, 'sawtooth', 0.1, 0);
  playTone(260, 170, 0.22, 'sawtooth', 0.1, 0.16);
  playTone(170, 90, 0.32, 'sawtooth', 0.12, 0.34);
}
