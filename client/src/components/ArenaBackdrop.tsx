import React from 'react';
import { motion } from 'framer-motion';

interface ArenaBackdropProps {
  danger?: boolean;
  bossMode?: boolean;
}

const EMBERS = [
  { left: '8%', delay: 0, duration: 7 },
  { left: '22%', delay: 1.5, duration: 9 },
  { left: '38%', delay: 0.7, duration: 6.5 },
  { left: '54%', delay: 2.2, duration: 8.5 },
  { left: '71%', delay: 0.4, duration: 7.5 },
  { left: '86%', delay: 1.8, duration: 9.2 },
];

export const ArenaBackdrop: React.FC<ArenaBackdropProps> = ({
  danger = false,
  bossMode = false,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 transition-colors duration-300">
      {/* Cyber tactical grid */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(14,165,233,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(14,165,233,0.16) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse at 50% 45%, black 35%, transparent 80%)',
        }}
      />

      {/* Ambient energy glows */}
      <div
        className={`absolute -top-44 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full blur-[120px] transition-colors duration-700 ${
          bossMode
            ? 'bg-amber-400/25 dark:bg-amber-500/20'
            : 'bg-sky-400/25 dark:bg-sky-500/15'
        }`}
      />
      <div
        className={`absolute -bottom-44 left-1/3 h-96 w-96 rounded-full blur-[120px] transition-colors duration-700 ${
          danger
            ? 'bg-rose-500/30 dark:bg-rose-600/30'
            : 'bg-indigo-300/20 dark:bg-rose-500/10'
        }`}
      />

      {/* Rising ember / energy particles */}
      {EMBERS.map((ember, idx) => (
        <motion.span
          key={idx}
          initial={{ y: '105vh', opacity: 0 }}
          animate={{ y: '-10vh', opacity: [0, 0.7, 0] }}
          transition={{
            duration: ember.duration,
            repeat: Infinity,
            delay: ember.delay,
            ease: 'linear',
          }}
          style={{ left: ember.left }}
          className={`absolute h-1.5 w-1.5 rounded-full ${
            bossMode
              ? 'bg-amber-500/70 dark:bg-amber-400/70'
              : 'bg-sky-500/50 dark:bg-sky-400/60'
          } blur-[0.5px]`}
        />
      ))}

      {/* Low HP danger vignette */}
      {danger && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            boxShadow: 'inset 0 0 110px rgba(225, 29, 72, 0.4)',
          }}
        />
      )}
    </div>
  );
};
