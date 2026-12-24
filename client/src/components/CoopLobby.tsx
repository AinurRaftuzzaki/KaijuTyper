import React, { useState } from 'react';
import { Check, Copy, Crown, LogOut, Play, Users } from 'lucide-react';
import { GAME_CONSTANTS } from '@kaijutyper/shared';
import { useCoopStore } from '../store/useCoopStore';
import { SoundToggle } from './SoundToggle';

export const CoopLobby: React.FC = () => {
  const { room, playerId, error, toggleReady, startGame, leaveRoom } =
    useCoopStore();
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const me = room.players.find((p) => p.id === playerId);
  const isHost = me?.isHost ?? false;
  const allReady = room.players.every((p) => p.isReady || p.isHost);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 py-10">
      <div className="w-full rounded-3xl border border-slate-800 bg-slate-900/85 p-6 sm:p-8 shadow-2xl backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sky-400">
              <Users className="h-4 w-4" />
              Co-op Squad Lobby
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              Ready for Deployment
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <SoundToggle />
            <button
              onClick={handleCopyCode}
            className="flex items-center gap-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2.5 font-mono text-lg font-extrabold tracking-widest text-sky-300 hover:bg-sky-500/20 transition"
          >
            <span>{room.code}</span>
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
          </div>
        </div>

        {/* Squad list */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>
              Players ({room.players.length} / {GAME_CONSTANTS.MAX_PLAYERS_PER_ROOM})
            </span>
            <span>Team HP: {room.teamMaxHp}</span>
          </div>

          <div className="space-y-2.5">
            {room.players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full ring-2 ring-white/20"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="font-semibold text-slate-100">
                    {p.name}
                    {p.id === playerId && (
                      <span className="ml-2 text-xs text-slate-400">(You)</span>
                    )}
                  </span>
                  {p.isHost && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                      <Crown className="h-3 w-3" />
                      HOST
                    </span>
                  )}
                </div>

                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                    p.isReady || p.isHost
                      ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {p.isHost ? 'Host' : p.isReady ? 'Ready' : 'Waiting'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {!isHost && (
            <button
              onClick={toggleReady}
              className={`flex-1 rounded-xl px-5 py-3 font-bold transition ${
                me?.isReady
                  ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {me?.isReady ? 'Cancel Ready' : 'Ready Up'}
            </button>
          )}

          {isHost && (
            <button
              onClick={startGame}
              disabled={!allReady}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3 font-bold text-slate-950 shadow-lg shadow-sky-500/20 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 transition"
            >
              <Play className="h-4 w-4" />
              {allReady ? 'Start Co-op Raid' : 'Waiting for Ready...'}
            </button>
          )}

          <button
            onClick={leaveRoom}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-300 hover:bg-slate-800 transition"
          >
            <LogOut className="h-4 w-4" />
            Leave
          </button>
        </div>
      </div>
    </div>
  );
};
