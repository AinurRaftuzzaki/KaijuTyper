import React, { useState } from 'react';
import { Swords, Users, Sparkles } from 'lucide-react';
import { useSoloStore } from './store/useSoloStore';
import { SoloGame } from './components/SoloGame';

export function App() {
  const { phase, startSoloGame } = useSoloStore();
  const [playerName, setPlayerName] = useState('Striker');

  if (phase !== 'idle') {
    return <SoloGame />;
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute -top-40 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 h-96 w-96 rounded-full bg-rose-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sky-400 ring-1 ring-sky-500/25">
            <Sparkles className="h-3.5 w-3.5" />
            Typing Boss Rush
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
            Kaiju<span className="text-sky-400">Typer</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Chain flawless keystrokes, build combos, and slay colossal monsters.
          </p>
        </div>

        <div className="mb-6">
          <label
            htmlFor="player-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
          >
            Pilot Callsign
          </label>
          <input
            id="player-name"
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm font-medium text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        <div className="space-y-3">
          <button
            onClick={() => startSoloGame(playerName)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3.5 font-bold text-slate-950 shadow-lg shadow-sky-500/20 hover:brightness-110 transition"
          >
            <Swords className="h-5 w-5" />
            Start Solo Campaign (5 Waves)
          </button>

          <button
            disabled
            title="Co-op multiplayer will be added in Fase 3"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3.5 font-semibold text-slate-500"
          >
            <Users className="h-5 w-5" />
            Co-op Multiplayer (Fase 3)
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
