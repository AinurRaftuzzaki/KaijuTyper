import React from 'react';
import type { MonsterState } from '@kaijutyper/shared';
import type { FloatingDamage } from '../store/useSoloStore';
import { HealthBar } from './HealthBar';
import { MonsterSprite } from './MonsterSprite';
import { AttackEffects } from './AttackEffects';

interface BattleStageCardProps {
  monster: MonsterState;
  attackProgressPct: number;
  attackLabel: string;
  hitId: number;
  attackId: number;
  slashId: number;
  lastSlashCrit: boolean;
  floatingNumbers: FloatingDamage[];
  onPruneFloating: (id: number) => void;
}

export const BattleStageCard: React.FC<BattleStageCardProps> = ({
  monster,
  attackProgressPct,
  attackLabel,
  hitId,
  attackId,
  slashId,
  lastSlashCrit,
  floatingNumbers,
  onPruneFloating,
}) => {
  const isBoss = monster.tier === 'boss';
  const isElite = monster.tier === 'elite';

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-slate-200 bg-white/90 p-5 sm:p-6 shadow-xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-2xl backdrop-blur">
      {/* Decorative illustrated skyline / mountain horizon */}
      <svg
        viewBox="0 0 800 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full opacity-35 dark:opacity-25"
      >
        <path
          d="M0 180 L0 120 L45 120 L45 85 L85 85 L85 115 L130 115 L130 65 L175 65 L175 110 L230 110 L230 90 L275 90 L275 130 L340 130 L340 75 L390 75 L390 125 L460 125 L460 55 L515 55 L515 115 L575 115 L575 80 L635 80 L635 125 L700 125 L700 70 L755 70 L755 110 L800 110 L800 180 Z"
          className="fill-slate-300 dark:fill-slate-800"
        />
      </svg>

      {/* Top Monster HP & Tier Pill */}
      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
              isBoss
                ? 'bg-amber-500/20 text-amber-700 ring-1 ring-amber-500/40 dark:text-amber-300'
                : isElite
                  ? 'bg-purple-500/15 text-purple-700 ring-1 ring-purple-500/30 dark:text-purple-300'
                  : 'bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300'
            }`}
          >
            {isBoss ? 'BOSS AKHIR' : isElite ? 'ELITE MONSTER' : 'MONSTER'}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kesulitan: <strong className="uppercase text-slate-700 dark:text-slate-200">{monster.difficulty}</strong>
          </span>
        </div>

        <HealthBar
          label={monster.name}
          sublabel={monster.title}
          current={monster.currentHp}
          max={monster.maxHp}
          variant={isBoss ? 'boss' : 'monster'}
        />

        {/* Monster attack wind-up bar */}
        <div className="mt-2.5 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="shrink-0 font-medium">{attackLabel}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-[width] duration-100"
              style={{ width: `${attackProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Monster Stage + Glowing Arena Ring */}
      <div className="relative z-10 mt-3 flex h-44 sm:h-52 w-full items-center justify-center">
        {/* Glowing floor ring */}
        <div
          className={`pointer-events-none absolute bottom-3 h-8 w-52 rounded-full blur-md ${
            isBoss
              ? 'bg-amber-500/30 dark:bg-amber-400/25'
              : 'bg-sky-500/25 dark:bg-sky-400/20'
          }`}
        />
        <div
          className={`pointer-events-none absolute bottom-4 h-6 w-48 rounded-full border-2 ${
            isBoss
              ? 'border-amber-500/40 dark:border-amber-400/35'
              : 'border-sky-500/35 dark:border-sky-400/30'
          }`}
        />

        <MonsterSprite
          spriteKey={monster.spriteKey}
          hitId={hitId}
          attackId={attackId}
          isDead={monster.currentHp === 0}
        />
        <AttackEffects
          slashId={slashId}
          lastSlashCrit={lastSlashCrit}
          floatingNumbers={floatingNumbers}
          onPruneFloating={onPruneFloating}
        />
      </div>
    </div>
  );
};
