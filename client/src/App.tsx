import React, { useEffect, useState } from 'react';
import { ArrowRight, Plus, Sparkles, Swords, Users } from 'lucide-react';
import { useSoloStore } from './store/useSoloStore';
import { useCoopStore } from './store/useCoopStore';
import { SoloGame } from './components/SoloGame';
import { CoopLobby } from './components/CoopLobby';
import { CoopGame } from './components/CoopGame';
import { SoundToggle } from './components/SoundToggle';

export function App() {
  const { phase: soloPhase, startSoloGame } = useSoloStore();
  const {
    screen: coopScreen,
    isConnecting,
    error: coopError,
    createRoom,
    joinRoom,
    tryReconnect,
    clearError,
  } = useCoopStore();

  useEffect(() => {
    void tryReconnect();
  }, [tryReconnect]);

  const [playerName, setPlayerName] = useState('Striker');
  const [roomCodeInput, setRoomCodeInput] = useState('');

  if (soloPhase !== 'idle') {
    return <SoloGame />;
  }

  if (coopScreen === 'lobby') {
    return <CoopLobby />;
  }

  if (coopScreen === 'game') {
    return <CoopGame />;
  }

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCodeInput.trim().length < 4) return;
    void joinRoom(roomCodeInput.trim().toUpperCase(), playerName);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-40 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 h-96 w-96 rounded-full bg-rose-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="absolute right-6 top-6">
          <SoundToggle />
        </div>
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
            onChange={(e) => {
              clearError();
              setPlayerName(e.target.value);
            }}
            placeholder="Enter your name..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm font-medium text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        <div className="space-y-4">
          <button
            onClick={() => startSoloGame(playerName)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3.5 font-bold text-slate-950 shadow-lg shadow-sky-500/20 hover:brightness-110 transition"
          >
            <Swords className="h-5 w-5" />
            Start Solo Campaign (5 Waves)
          </button>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest">
              <span className="bg-slate-900 px-3 text-slate-500">
                Co-op Multiplayer
              </span>
            </div>
          </div>

          <button
            disabled={isConnecting}
            onClick={() => void createRoom(playerName)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-5 py-3 font-bold text-sky-300 hover:bg-sky-500/20 disabled:opacity-50 transition"
          >
            <Plus className="h-4 w-4" />
            Create Co-op Room
          </button>

          <form onSubmit={handleJoin} className="flex gap-2">
            <div className="relative flex-1">
              <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                maxLength={6}
                value={roomCodeInput}
                onChange={(e) => {
                  clearError();
                  setRoomCodeInput(e.target.value.toUpperCase());
                }}
                placeholder="ROOM CODE"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-3 pl-10 pr-3 font-mono text-sm font-bold uppercase tracking-widest text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isConnecting || roomCodeInput.trim().length < 4}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-40 transition"
            >
              Join
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {coopError && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
              {coopError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
