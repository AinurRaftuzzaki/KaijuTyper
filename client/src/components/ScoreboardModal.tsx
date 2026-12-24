import React from 'react';
import { motion } from 'framer-motion';
import { Crown, RotateCcw, Skull, Timer, Trophy } from 'lucide-react';
import type { PlayerScoreSummary } from '@kaijutyper/shared';

interface ScoreboardModalProps {
  outcome: 'victory' | 'defeat';
  title: string;
  subtitle: string;
  durationMs: number;
  scores: PlayerScoreSummary[];
  onPlayAgain?: () => void;
  onExit: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

export const ScoreboardModal: React.FC<ScoreboardModalProps> = ({
  outcome,
  title,
  subtitle,
  durationMs,
  scores,
  onPlayAgain,
  onExit,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.92, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="text-center">
          {outcome === 'victory' ? (
            <Trophy className="mx-auto mb-2.5 h-12 w-12 text-amber-500 dark:text-amber-400" />
          ) : (
            <Skull className="mx-auto mb-2.5 h-12 w-12 text-rose-500" />
          )}
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Timer className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            Durasi: {formatDuration(durationMs)}
          </div>
        </div>

        <div className="mt-5 max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {scores.map((s) => (
            <div
              key={s.id}
              className={`rounded-xl border p-3.5 ${
                s.isMvp
                  ? 'border-amber-400/60 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/5'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/65'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="font-bold text-slate-900 dark:text-white">{s.name}</span>
                  {s.isMvp && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                      <Crown className="h-3 w-3" />
                      MVP
                    </span>
                  )}
                </div>

                <span className="font-mono text-sm font-bold text-sky-600 dark:text-sky-400">
                  {s.totalDamage.toLocaleString()} DMG ({s.contributionPercent}%)
                </span>
              </div>

              {/* Contribution bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(2, s.contributionPercent)}%`,
                    backgroundColor: s.color,
                  }}
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                <span>
                  WPM: <strong className="text-slate-900 dark:text-slate-200">{s.wpm}</strong>
                </span>
                <span>
                  Akurasi:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">{s.accuracy}%</strong>
                </span>
                <span>
                  Max Combo:{' '}
                  <strong className="text-amber-600 dark:text-amber-300">{s.maxCombo}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {onPlayAgain && (
            <button
              onClick={onPlayAgain}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 font-bold text-white dark:text-slate-950 hover:bg-sky-400 transition"
            >
              <RotateCcw className="h-4 w-4" />
              Main Lagi
            </button>
          )}
          <button
            onClick={onExit}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition"
          >
            Kembali ke Menu Utama
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
