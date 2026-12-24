import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flame, Shield, Skull, Swords, Zap } from 'lucide-react';
import {
  WAVE_MONSTERS,
  calculateAccuracy,
  calculateWpm,
  getComboMultiplier,
  getCritChance,
} from '@kaijutyper/shared';
import { useSoloStore } from '../store/useSoloStore';
import { HealthBar } from './HealthBar';
import { TypingArena } from './TypingArena';
import { ScoreboardModal } from './ScoreboardModal';
import { SoundToggle } from './SoundToggle';
import { ThemeToggle } from './ThemeToggle';
import { ArenaBackdrop } from './ArenaBackdrop';
import { BattleStageCard } from './BattleStageCard';

export const SoloGame: React.FC = () => {
  const {
    phase,
    playerName,
    waveIndex,
    totalWaves,
    monster,
    playerHp,
    playerMaxHp,
    prompts,
    promptIndex,
    cursorIndex,
    combo,
    totalDamage,
    correctChars,
    incorrectChars,
    startedAt,
    endedAt,
    floatingNumbers,
    slashId,
    lastSlashCrit,
    monsterHitId,
    monsterAttackId,
    mistakeId,
    handleKeyInput,
    tickMonsterAttack,
    advanceWave,
    startSoloGame,
    resetToMenu,
    pruneFloatingNumber,
    getScoreboard,
  } = useSoloStore();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      tickMonsterAttack(t);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, tickMonsterAttack]);

  const currentPrompt = prompts[promptIndex] ?? '';
  const elapsedMs = startedAt ? Math.max(1000, now - startedAt) : 1000;
  const wpm = calculateWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(correctChars, incorrectChars);
  const multiplier = getComboMultiplier(combo);
  const critChance = Math.round(getCritChance(combo) * 100);

  const attackProgressPct = Math.min(
    100,
    Math.max(0, ((now - monster.lastAttackAt) / monster.attackIntervalMs) * 100),
  );

  const scoreboard =
    phase === 'victory' || phase === 'defeat' ? getScoreboard() : [];

  const lowHp = playerHp / Math.max(1, playerMaxHp) <= 0.3;

  return (
    <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-5 sm:px-6">
      <ArenaBackdrop danger={lowHp} bossMode={monster.tier === 'boss'} />

      {/* Top Tactical Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
            <Swords className="h-3.5 w-3.5" />
            Wave {waveIndex + 1} / {totalWaves}
          </span>

          {/* 5-Wave Stepper */}
          <div className="hidden sm:flex items-center gap-1.5">
            {WAVE_MONSTERS.map((m, idx) => {
              const cleared = idx < waveIndex;
              const current = idx === waveIndex;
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
          <div className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800/80">
            <span className="text-slate-500 dark:text-slate-400">WPM </span>
            <span className="font-bold text-slate-900 dark:text-white">{wpm}</span>
          </div>
          <div className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800/80">
            <span className="text-slate-500 dark:text-slate-400">AKURASI </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{accuracy}%</span>
          </div>
          <div className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800/80">
            <span className="text-slate-500 dark:text-slate-400">DMG </span>
            <span className="font-bold text-sky-600 dark:text-sky-400">{totalDamage}</span>
          </div>
          <ThemeToggle />
          <SoundToggle />
          <button
            onClick={resetToMenu}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Main Arena */}
      <main className="my-5 flex flex-1 flex-col items-center justify-center gap-5">
        <BattleStageCard
          monster={monster}
          attackProgressPct={attackProgressPct}
          attackLabel={`Serangan Berikutnya (-${monster.attackDamage} HP)`}
          hitId={monsterHitId}
          attackId={monsterAttackId}
          slashId={slashId}
          lastSlashCrit={lastSlashCrit}
          floatingNumbers={floatingNumbers}
          onPruneFloating={pruneFloatingNumber}
        />

        {/* Player HP & Combo Meter Row */}
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-12">
          <motion.div
            key={`hp-flash-${monsterAttackId}`}
            animate={monsterAttackId > 0 ? { x: [-4, 4, -2, 0] } : {}}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none backdrop-blur sm:col-span-7"
          >
            <HealthBar
              label={`Perisai ${playerName}`}
              current={playerHp}
              max={playerMaxHp}
              variant="team"
            />
          </motion.div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none backdrop-blur sm:col-span-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  combo >= 15
                    ? 'bg-amber-500/20 text-amber-500 dark:text-amber-400'
                    : combo > 0
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Combo
                </div>
                <div className="font-mono text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  {combo}{' '}
                  <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                    ({multiplier}x)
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

        {/* Typing Prompt Box */}
        <div className="w-full">
          <TypingArena
            prompt={currentPrompt}
            cursorIndex={cursorIndex}
            mistakeId={mistakeId}
            disabled={phase !== 'playing'}
            onKeyChar={handleKeyInput}
          />
        </div>
      </main>

      {/* Wave Clear Overlay */}
      <AnimatePresence>
        {phase === 'wave_clear' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-white p-6 text-center shadow-2xl dark:bg-slate-900"
            >
              <Shield className="mx-auto mb-3 h-12 w-12 text-emerald-500 dark:text-emerald-400" />
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {monster.name} Dikalahkan!
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                HP pulih 25%. Bersiap menghadapi Wave {waveIndex + 2} dari {totalWaves}.
              </p>
              <button
                onClick={advanceWave}
                className="mt-6 w-full rounded-xl bg-emerald-500 px-5 py-3 font-bold text-white dark:text-slate-950 hover:bg-emerald-400 transition"
              >
                Lanjut Wave Berikutnya
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Victory / Defeat Modal */}
      <AnimatePresence>
        {(phase === 'victory' || phase === 'defeat') && (
          <ScoreboardModal
            outcome={phase}
            title={phase === 'victory' ? 'Kaiju Tumbang!' : 'Kamu Kalah!'}
            subtitle={
              phase === 'victory'
                ? 'Semua wave berhasil ditaklukkan dengan ketikanmu.'
                : `Tumbang di Wave ${waveIndex + 1} melawan ${monster.name}.`
            }
            durationMs={
              startedAt ? Math.max(1000, (endedAt ?? Date.now()) - startedAt) : 1000
            }
            scores={scoreboard}
            onPlayAgain={() => startSoloGame()}
            onExit={resetToMenu}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
