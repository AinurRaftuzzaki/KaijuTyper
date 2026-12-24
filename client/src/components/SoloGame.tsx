import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, RotateCcw, Shield, Skull, Swords, Trophy, Zap } from 'lucide-react';
import {
  calculateAccuracy,
  calculateWpm,
  getComboMultiplier,
  getCritChance,
} from '@kaijutyper/shared';
import { useSoloStore } from '../store/useSoloStore';
import { HealthBar } from './HealthBar';
import { MonsterSprite } from './MonsterSprite';
import { AttackEffects } from './AttackEffects';
import { TypingArena } from './TypingArena';

export const SoloGame: React.FC = () => {
  const {
    phase,
    waveIndex,
    totalWaves,
    monster,
    playerHp,
    playerMaxHp,
    prompts,
    promptIndex,
    cursorIndex,
    combo,
    maxCombo,
    totalDamage,
    correctChars,
    incorrectChars,
    startedAt,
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

  // Monster attack & live WPM ticker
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

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-between px-4 py-6 sm:px-6">
      {/* Top Bar: Wave + Stats + Exit */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300 ring-1 ring-sky-500/30">
            <Swords className="h-3.5 w-3.5" />
            Wave {waveIndex + 1} / {totalWaves}
          </span>
          {monster.tier === 'boss' && (
            <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-500/40">
              FINAL BOSS
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 font-mono text-sm">
          <div>
            <span className="text-slate-400">WPM </span>
            <span className="font-bold text-slate-100">{wpm}</span>
          </div>
          <div>
            <span className="text-slate-400">ACC </span>
            <span className="font-bold text-emerald-400">{accuracy}%</span>
          </div>
          <div>
            <span className="text-slate-400">DMG </span>
            <span className="font-bold text-sky-400">{totalDamage}</span>
          </div>
          <button
            onClick={resetToMenu}
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
          >
            Quit
          </button>
        </div>
      </header>

      {/* Main Arena: Monster + Health Bars */}
      <main className="my-6 flex flex-1 flex-col items-center justify-center gap-6">
        <div className="w-full max-w-xl">
          <HealthBar
            label={monster.name}
            sublabel={monster.title}
            current={monster.currentHp}
            max={monster.maxHp}
            variant={monster.tier === 'boss' ? 'boss' : 'monster'}
          />
          {/* Monster attack wind-up bar */}
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <span className="shrink-0">Next Attack (-{monster.attackDamage} HP)</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400/80 transition-[width] duration-100"
                style={{ width: `${attackProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Monster Stage */}
        <div className="relative flex h-56 w-full items-center justify-center">
          <MonsterSprite
            spriteKey={monster.spriteKey}
            hitId={monsterHitId}
            attackId={monsterAttackId}
            isDead={monster.currentHp === 0}
          />
          <AttackEffects
            slashId={slashId}
            lastSlashCrit={lastSlashCrit}
            floatingNumbers={floatingNumbers}
            onPruneFloating={pruneFloatingNumber}
          />
        </div>

        {/* Combo & Player HP Row */}
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
          <motion.div
            key={`hp-flash-${monsterAttackId}`}
            animate={
              monsterAttackId > 0
                ? { x: [-4, 4, -2, 0] }
                : {}
            }
            transition={{ duration: 0.2 }}
          >
            <HealthBar
              label="Your Shield & HP"
              current={playerHp}
              max={playerMaxHp}
              variant="team"
            />
          </motion.div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Flame
                className={`h-5 w-5 ${
                  combo >= 15 ? 'text-amber-400' : combo > 0 ? 'text-sky-400' : 'text-slate-600'
                }`}
              />
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Combo</div>
                <div className="font-mono text-lg font-extrabold text-slate-100">
                  {combo} <span className="text-xs font-normal text-sky-400">({multiplier}x)</span>
                </div>
              </div>
            </div>

            {critChance > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-500/30">
                <Zap className="h-3 w-3" />
                {critChance}% CRIT
              </span>
            )}
          </div>
        </div>

        {/* Typing Prompt Box */}
        <div className="w-full max-w-2xl">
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
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 text-center shadow-2xl"
            >
              <Shield className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
              <h2 className="text-2xl font-extrabold text-white">
                {monster.name} Defeated!
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                You recovered 25% HP. Prepare for Wave {waveIndex + 2} of {totalWaves}.
              </p>
              <button
                onClick={advanceWave}
                className="mt-6 w-full rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                Next Wave
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Victory / Defeat Modal */}
      <AnimatePresence>
        {(phase === 'victory' || phase === 'defeat') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="text-center">
                {phase === 'victory' ? (
                  <Trophy className="mx-auto mb-3 h-12 w-12 text-amber-400" />
                ) : (
                  <Skull className="mx-auto mb-3 h-12 w-12 text-rose-500" />
                )}
                <h2 className="text-2xl font-extrabold text-white">
                  {phase === 'victory' ? 'Kaiju Vanquished!' : 'Defeated!'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {phase === 'victory'
                    ? 'All waves cleared. Your keystrokes shattered the titan.'
                    : `Fallen on Wave ${waveIndex + 1} against ${monster.name}.`}
                </p>
              </div>

              {scoreboard[0] && (
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-950/60 p-4 text-center sm:grid-cols-4">
                  <div>
                    <div className="text-xs text-slate-400">Damage</div>
                    <div className="font-mono text-lg font-bold text-sky-400">
                      {scoreboard[0].totalDamage}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">WPM</div>
                    <div className="font-mono text-lg font-bold text-white">
                      {scoreboard[0].wpm}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Accuracy</div>
                    <div className="font-mono text-lg font-bold text-emerald-400">
                      {scoreboard[0].accuracy}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Max Combo</div>
                    <div className="font-mono text-lg font-bold text-amber-400">
                      {maxCombo}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => startSoloGame()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 font-bold text-slate-950 hover:bg-sky-400 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
                <button
                  onClick={resetToMenu}
                  className="flex-1 rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 hover:bg-slate-800 transition"
                >
                  Main Menu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
