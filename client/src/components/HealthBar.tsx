import React from 'react';
import { motion } from 'framer-motion';

interface HealthBarProps {
  label: string;
  sublabel?: string;
  current: number;
  max: number;
  variant?: 'monster' | 'boss' | 'team';
}

export const HealthBar: React.FC<HealthBarProps> = ({
  label,
  sublabel,
  current,
  max,
  variant = 'monster',
}) => {
  const safeMax = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, (current / safeMax) * 100));

  const barColors = {
    monster: 'from-rose-500 to-red-600',
    boss: 'from-amber-400 via-orange-500 to-rose-600',
    team: 'from-emerald-500 to-teal-500',
  }[variant];

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold tracking-wide text-slate-900 dark:text-slate-100 truncate">
            {label}
          </span>
          {sublabel && (
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
              {sublabel}
            </span>
          )}
        </div>
        <span className="font-mono text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 shrink-0">
          {current.toLocaleString()} / {max.toLocaleString()} HP
        </span>
      </div>

      <div className="relative h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-900/90 ring-1 ring-slate-300 dark:ring-slate-700/80 shadow-inner">
        {/* Delayed trailing damage bar */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-slate-400/50 dark:bg-white/40"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
        />
        {/* Primary health bar */}
        <motion.div
          className={`relative h-full rounded-full bg-gradient-to-r ${barColors} shadow-[0_0_12px_rgba(244,63,94,0.3)]`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};
