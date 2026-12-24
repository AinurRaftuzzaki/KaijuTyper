import React, { useState } from 'react';
import { Check, Copy, Crown, LogOut, Play, Users } from 'lucide-react';
import { GAME_CONSTANTS } from '@kaijutyper/shared';
import { useCoopStore } from '../store/useCoopStore';
import { SoundToggle } from './SoundToggle';
import { ThemeToggle } from './ThemeToggle';
import { ArenaBackdrop } from './ArenaBackdrop';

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
    <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 py-10">
      <ArenaBackdrop />

      <div className="w-full rounded-3xl border border-slate-200 bg-white/90 p-6 sm:p-8 shadow-2xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-2xl backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
              <Users className="h-4 w-4" />
              Lobby Skuad Co-op
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              Siap Bertempur
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SoundToggle />
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2.5 font-mono text-lg font-extrabold tracking-widest text-sky-700 hover:bg-sky-500/20 dark:text-sky-300 transition"
            >
              <span>{room.code}</span>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Squad list */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>
              Pemain ({room.players.length} / {GAME_CONSTANTS.MAX_PLAYERS_PER_ROOM})
            </span>
            <span>HP Tim: {room.teamMaxHp}</span>
          </div>

          <div className="space-y-2.5">
            {room.players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/70"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full ring-2 ring-slate-300 dark:ring-white/20"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {p.name}
                    {p.id === playerId && (
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">(Kamu)</span>
                    )}
                  </span>
                  {p.isHost && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Crown className="h-3 w-3" />
                      HOST
                    </span>
                  )}
                </div>

                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                    p.isReady || p.isHost
                      ? 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-400'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {p.isHost ? 'Host' : p.isReady ? 'Siap' : 'Menunggu'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {!isHost && (
            <button
              onClick={toggleReady}
              className={`flex-1 rounded-xl px-5 py-3 font-bold transition ${
                me?.isReady
                  ? 'border border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  : 'bg-emerald-500 text-white dark:text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {me?.isReady ? 'Batalkan Siap' : 'Siap Bertempur'}
            </button>
          )}

          {isHost && (
            <button
              onClick={startGame}
              disabled={!allReady}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3 font-bold text-white dark:text-slate-950 shadow-lg shadow-sky-500/20 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 transition"
            >
              <Play className="h-4 w-4" />
              {allReady ? 'Mulai Pertempuran Co-op' : 'Menunggu Semua Siap...'}
            </button>
          )}

          <button
            onClick={leaveRoom}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
};
