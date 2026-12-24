import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, LogOut, Skull, Swords, Trophy } from 'lucide-react';
import { getComboMultiplier } from '@kaijutyper/shared';
import { useCoopStore } from '../store/useCoopStore';
import { HealthBar } from './HealthBar';
import { MonsterSprite } from './MonsterSprite';
import { AttackEffects } from './AttackEffects';
import { TypingArena } from './TypingArena';

export const CoopGame: React.FC = () => {
  const {
    room,
    playerId,
    countdown,
    waveClearedBanner,
    gameOver,
    localPromptIndex,
    localCursorIndex,
    floatingNumbers,
    slashId,
    lastSlashCrit,
    monsterHitId,
    monsterAttackId,
    mistakeId,
    handleKeyInput,
    leaveRoom,
    pruneFloatingNumber,
  } = useCoopStore();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 120);
    return () => window.clearInterval(id);
  }, []);

  if (!room) return null;

  const me = room.players.find((p) => p.id === playerId);
  const currentPrompt = room.prompts[localPromptIndex] ?? '';
  const attackProgressPct = Math.min(
    100,
    Math.max(
      0,
      ((now - room.monster.lastAttackAt) / room.monster.attackIntervalMs) * 100,
    ),
  );

  // Other players on the same prompt so we can render their real-time cursors
  const peersOnSamePrompt = room.players.filter(
    (p) => p.id !== playerId && p.promptIndex === localPromptIndex,
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-5 sm:px-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold tracking-widest text-sky-300">
            ROOM {room.code}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300 ring-1 ring-sky-500/30">
            <Swords className="h-3.5 w-3.5" />
            Wave {room.waveIndex + 1} / {room.totalWaves}
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono text-sm">
          {me && (
            <>
              <div>
                <span className="text-slate-400">WPM </span>
                <span className="font-bold text-white">{me.wpm}</span>
              </div>
              <div>
                <span className="text-slate-400">DMG </span>
                <span className="font-bold text-sky-400">{me.totalDamage}</span>
              </div>
            </>
          )}
          <button
            onClick={leaveRoom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave
          </button>
        </div>
      </header>

      {/* Main Battle Stage */}
      <main className="my-5 flex flex-1 flex-col items-center justify-center gap-5">
        <div className="w-full max-w-xl">
          <HealthBar
            label={room.monster.name}
            sublabel={room.monster.title}
            current={room.monster.currentHp}
            max={room.monster.maxHp}
            variant={room.monster.tier === 'boss' ? 'boss' : 'monster'}
          />
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <span className="shrink-0">
              Monster Attack (-{room.monster.attackDamage} Team HP)
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400/80 transition-[width] duration-100"
                style={{ width: `${attackProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Monster + Attack VFX */}
        <div className="relative flex h-52 w-full items-center justify-center">
          <MonsterSprite
            spriteKey={room.monster.spriteKey}
            hitId={monsterHitId}
            attackId={monsterAttackId}
            isDead={room.monster.currentHp === 0}
          />
          <AttackEffects
            slashId={slashId}
            lastSlashCrit={lastSlashCrit}
            floatingNumbers={floatingNumbers}
            onPruneFloating={pruneFloatingNumber}
          />
        </div>

        {/* Team HP & Local Combo */}
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
          <motion.div
            key={`team-hp-${monsterAttackId}`}
            animate={monsterAttackId > 0 ? { x: [-4, 4, -2, 0] } : {}}
            transition={{ duration: 0.2 }}
          >
            <HealthBar
              label="Squad HP"
              current={room.teamHp}
              max={room.teamMaxHp}
              variant="team"
            />
          </motion.div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Flame
                className={`h-5 w-5 ${
                  (me?.combo ?? 0) >= 15
                    ? 'text-amber-400'
                    : (me?.combo ?? 0) > 0
                      ? 'text-sky-400'
                      : 'text-slate-600'
                }`}
              />
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Your Combo
                </div>
                <div className="font-mono text-lg font-extrabold text-slate-100">
                  {me?.combo ?? 0}{' '}
                  <span className="text-xs font-normal text-sky-400">
                    ({getComboMultiplier(me?.combo ?? 0)}x)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Squad Real-time Progress & Cursors */}
        <div className="grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
          {room.players.map((p) => {
            const pPrompt = room.prompts[p.promptIndex] ?? '';
            const pct =
              pPrompt.length > 0
                ? Math.min(100, Math.round((p.cursorIndex / pPrompt.length) * 100))
                : 0;
            return (
              <div
                key={p.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200 truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.name}
                    {p.id === playerId && (
                      <span className="text-slate-400">(You)</span>
                    )}
                  </span>
                  <span className="font-mono text-slate-400">
                    {p.wpm} WPM · {p.totalDamage} DMG
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full transition-all duration-100"
                    style={{ width: `${pct}%`, backgroundColor: p.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Remote peer cursors indicator on current prompt */}
        {peersOnSamePrompt.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>On this line:</span>
            {peersOnSamePrompt.map((peer) => (
              <span
                key={peer.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 font-mono ring-1 ring-slate-700"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: peer.color }}
                />
                {peer.name} @{peer.cursorIndex}
              </span>
            ))}
          </div>
        )}

        {/* Typing Box */}
        <div className="w-full max-w-2xl">
          <TypingArena
            prompt={currentPrompt}
            cursorIndex={localCursorIndex}
            mistakeId={mistakeId}
            disabled={room.phase !== 'playing' || Boolean(waveClearedBanner)}
            onKeyChar={handleKeyInput}
          />
        </div>
      </main>

      {/* Countdown Overlay */}
      <AnimatePresence>
        {room.phase === 'countdown' && countdown !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm"
          >
            <motion.div
              key={countdown}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="font-mono text-7xl font-black text-sky-400 drop-shadow-[0_0_24px_rgba(56,189,248,0.6)]"
            >
              {countdown}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wave Cleared Banner */}
      <AnimatePresence>
        {waveClearedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-emerald-500/40 bg-emerald-950/90 px-5 py-2.5 text-sm font-bold text-emerald-300 shadow-xl backdrop-blur"
          >
            {waveClearedBanner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Modal (expanded with full scoreboard & MVP in Fase 4) */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
              <div className="text-center">
                {gameOver.outcome === 'victory' ? (
                  <Trophy className="mx-auto mb-2 h-11 w-11 text-amber-400" />
                ) : (
                  <Skull className="mx-auto mb-2 h-11 w-11 text-rose-500" />
                )}
                <h2 className="text-2xl font-extrabold text-white">
                  {gameOver.outcome === 'victory'
                    ? 'Squad Victory!'
                    : 'Squad Defeated!'}
                </h2>
              </div>

              <div className="mt-4 space-y-2">
                {gameOver.scores.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-slate-950/70 px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-bold text-white">{s.name}</span>
                      {s.isMvp && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-xs font-extrabold text-amber-300">
                          MVP
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs text-slate-300">
                      {s.totalDamage} DMG · {s.wpm} WPM · {s.accuracy}%
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={leaveRoom}
                className="mt-6 w-full rounded-xl bg-sky-500 px-4 py-3 font-bold text-slate-950 hover:bg-sky-400 transition"
              >
                Back to Main Menu
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
