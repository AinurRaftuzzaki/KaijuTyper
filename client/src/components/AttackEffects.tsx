import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { FloatingDamage } from '../store/useSoloStore';

interface AttackEffectsProps {
  slashId: number;
  lastSlashCrit: boolean;
  floatingNumbers: FloatingDamage[];
  onPruneFloating: (id: number) => void;
}

export const AttackEffects: React.FC<AttackEffectsProps> = ({
  slashId,
  lastSlashCrit,
  floatingNumbers,
  onPruneFloating,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {/* Slash / Crit arc on each hit */}
      <AnimatePresence mode="popLayout">
        {slashId > 0 && (
          <motion.svg
            key={`slash-${slashId}`}
            viewBox="0 0 160 160"
            className="absolute h-44 w-44"
            initial={{ opacity: 0.95, scale: 0.65, rotate: (slashId % 4) * 35 - 45 }}
            animate={{ opacity: 0, scale: lastSlashCrit ? 1.35 : 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <path
              d="M 20 130 Q 80 20 145 30 Q 95 65 20 130 Z"
              fill={lastSlashCrit ? '#fbbf24' : '#38bdf8'}
              opacity={0.9}
            />
            {lastSlashCrit && (
              <circle
                cx="80"
                cy="80"
                r="52"
                fill="none"
                stroke="#fde047"
                strokeWidth="3"
                strokeDasharray="10 8"
              />
            )}
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Floating damage / miss numbers */}
      <AnimatePresence>
        {floatingNumbers.map((item) => (
          <FloatingNumberItem
            key={item.id}
            item={item}
            onDone={() => onPruneFloating(item.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

const FloatingNumberItem: React.FC<{
  item: FloatingDamage;
  onDone: () => void;
}> = ({ item, onDone }) => {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 700);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1, y: item.offsetY, x: item.offsetX, scale: item.isCrit ? 1.25 : 0.9 }}
      animate={{ opacity: 0, y: item.offsetY - 65, scale: item.isCrit ? 1.45 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className={`absolute select-none font-mono font-extrabold drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
        item.isMiss
          ? 'text-sm text-rose-400 tracking-wider'
          : item.isCrit
            ? 'text-2xl text-amber-300'
            : 'text-lg text-sky-300'
      }`}
    >
      {item.isMiss ? 'MISS!' : item.isCrit ? `CRIT -${item.damage}!` : `-${item.damage}`}
    </motion.div>
  );
};
