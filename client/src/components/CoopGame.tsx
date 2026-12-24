import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, Flame, LogOut, Skull, Swords, WifiOff, Zap } from 'lucide-react';
import { WAVE_MONSTERS, getComboMultiplier, getCritChance } from '@kaijutyper/shared';
import { useCoopStore } from '../store/useCoopStore';
import { HealthBar } from './HealthBar';
import { TypingArena } from './TypingArena';
import { ScoreboardModal } from './ScoreboardModal';
import { SoundToggle } from './SoundToggle';
import { ThemeToggle } from './ThemeToggle';
import { ArenaBackdrop } from './ArenaBackdrop';
import { BattleStageCard } from './BattleStageCard';

export const CoopGame: React.FC = () => {
  const {
    room,
    playerId,
    countdown,
    waveClearedBanner,
    gameOver,
    rejectionNotice,
    isReconnecting,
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
  const myCombo = me?.combo ?? 0;
  const critChance = Math.round(getCritChance(myCombo) * 100);
  const currentPrompt = room.prompts[localPromptIndex] ?? '';
  const attackProgressPct = Math.min(
    100,
    Math.max(
      0,
      ((now - room.monster.lastAttackAt) / room.monster.attackIntervalMs) * 100,
    ),
  );

  const peersOnSamePrompt = room.players.filter(
    (p) => p.id !== playerId && p.promptIndex === localPromptIndex,
  );

  const lowTeamHp = room.teamHp / Math.max(1, room.teamMaxHp) <= 0.3;

  return (
    <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-5 sm:px-6">
      <ArenaBackdrop danger={lowTeamHp} bossMode={room.monster.tier === 'boss'} />

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-extrabold tracking-widest text-sky-700 dark:bg-slate-800 dark:text-sky-300">
            ROOM {room.code}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
            <Swords className="h-3.5 w-3.5" />
            Wave {room.waveIndex + 1} / {room.totalWaves}
          </span>

          {/* 5-Wave Stepper */}
          <div className="hidden md:flex items-center gap-1.5">
            {WAVE_MONSTERS.map((m, idx) => {
              const cleared = idx < room.waveIndex;
              const current = idx === room.waveIndex;
              const isBoss = m.tier === 'boss';
              return (
                <div
                  key={m.id}
                  title={`Wave ${idx + 1}: ${m.name}`}
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition ${
                    cleared
                      ? 'bg-emerald-500 text-white'
                      : current
                        ? isBoss
                          ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-400/50'
                          : 'bg-sky-500 text-white ring-2 ring-sky-400/50'
                        : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {cleared ? (
                    <Check className="h-3 w-3" />
                  ) : isBoss ? (
                    <Skull className="h-3 w-3" />
                  ) : (
                    idx + 1
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs sm:text-sm">
          {me && (
            <>
              <div className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">WPM </span>
                <span className="font-bold text-slate-900 dark:text-white">{me.wpm}</span>
              </div>
              <div className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">DMG </span>
                <span className="font-bold text-sky-600 dark:text-sky-400">{me.totalDamage}</span>
              </div>
            </>
          )}
          <ThemeToggle />
          <SoundToggle />
          <button
            onClick={leaveRoom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Main Battle Stage */}
      <main className="my-5 flex flex-1 flex-col items-center justify-center gap-5">
        <BattleStageCard
          monster={room.monster}
          attackProgressPct={attackProgressPct}
          attackLabel={`Serangan Monster (-${room.monster.attackDamage} HP Tim)`}
          hitId={monsterHitId}
          attackId={monsterAttackId}
          slashId={slashId}
          lastSlashCrit={lastSlashCrit}
          floatingNumbers={floatingNumbers}
          onPruneFloating={pruneFloatingNumber}
        />

        {/* Team HP & Local Combo */}
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-12">
          <motion.div
            key={`team-hp-${monsterAttackId}`}
            animate={monsterAttackId > 0 ? { x: [-4, 4, -2, 0] } : {}}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none backdrop-blur sm:col-span-7"
          >
            <HealthBar
              label="HP Skuad"
              current={room.teamHp}
              max={room.teamMaxHp}
              variant="team"
            />
          </motion.div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none backdrop-blur sm:col-span-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  myCombo >= 15
                    ? 'bg-amber-500/20 text-amber-500 dark:text-amber-400'
                    : myCombo > 0
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Combo Kamu
                </div>
                <div className="font-mono text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  {myCombo}{' '}
                  <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                    ({getComboMultiplier(myCombo)}x)
                  </span>
                </div>
              </div>
            </div>

            {critChance > 0 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300">
                <Zap className="h-3.5 w-3.5" />
                {critChance}% CRIT
              </span>
            )}
          </div>
        </div>

        {/* Squad Real-time Progress & Cursors */}
        <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
          {room.players.map((p) => {
            const pPrompt = room.prompts[p.promptIndex] ?? '';
            const pct =
              pPrompt.length > 0
                ? Math.min(100, Math.round((p.cursorIndex / pPrompt.length) * 100))
                : 0;
            return (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/65"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200 truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.name}
                    {p.id === playerId && (
                      <span className="font-normal text-slate-500 dark:text-slate-400">(Kamu)</span>
                    )}
                    {!p.isConnected && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-300">
                        <WifiOff className="h-2.5 w-2.5" />
                        OFFLINE
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-400">
                    {p.wpm} WPM · {p.totalDamage} DMG
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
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
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>Di baris ini:</span>
            {peersOnSamePrompt.map((peer) => (
              <span
                key={peer.id}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-mono ring-1 ring-slate-300 dark:bg-slate-900 dark:ring-slate-700"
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
        <div className="w-full">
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

      {/* Reconnecting / Validation Notice */}
      <AnimatePresence>
        {(isReconnecting || rejectionNotice) && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/90 px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-xl backdrop-blur"
          >
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              {isReconnecting
                ? 'Koneksi terputus — mencoba menyambung kembali...'
                : `Validasi server: ${rejectionNotice}`}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Modal */}
      <AnimatePresence>
        {gameOver && (
          <ScoreboardModal
            outcome={gameOver.outcome}
            title={
              gameOver.outcome === 'victory'
                ? 'Kemenangan Skuad!'
                : 'Skuad Tumbang!'
            }
            subtitle={
              gameOver.outcome === 'victory'
                ? 'Tim berhasil menumbangkan Kaiju terakhir bersama-sama!'
                : `Skuad gugur di Wave ${room.waveIndex + 1}.`
            }
            durationMs={gameOver.durationMs}
            scores={gameOver.scores}
            onExit={leaveRoom}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
