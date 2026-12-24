import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface TypingArenaProps {
  prompt: string;
  cursorIndex: number;
  mistakeId: number;
  disabled?: boolean;
  onKeyChar: (char: string) => void;
}

export const TypingArena: React.FC<TypingArenaProps> = ({
  prompt,
  cursorIndex,
  mistakeId,
  disabled = false,
  onKeyChar,
}) => {
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (disabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ') {
        e.preventDefault();
      }
      if (e.key.length === 1) {
        onKeyChar(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, onKeyChar]);

  const handleMobileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0 && !disabled) {
      const lastChar = val[val.length - 1];
      onKeyChar(lastChar);
    }
    e.target.value = '';
  };

  return (
    <div
      onClick={() => hiddenInputRef.current?.focus()}
      className="relative cursor-text select-none"
    >
      {/* Hidden input for mobile virtual keyboards */}
      <input
        ref={hiddenInputRef}
        type="text"
        aria-label="Typing input"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onChange={handleMobileInput}
        className="sr-only"
      />

      <motion.div
        key={`mistake-${mistakeId}`}
        animate={
          mistakeId > 0
            ? {
                x: [-6, 6, -4, 4, 0],
                borderColor: ['rgba(244,63,94,0.9)', 'rgba(51,65,85,0.8)'],
              }
            : {}
        }
        transition={{ duration: 0.22 }}
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-5 sm:p-7 shadow-xl shadow-slate-200/60 dark:border-slate-700/80 dark:bg-slate-900/90 dark:shadow-2xl backdrop-blur"
      >
        <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span className="font-bold text-sky-600 dark:text-sky-400">
            Ketik untuk Menyerang{' '}
            <span className="sm:hidden text-slate-600 dark:text-slate-300">(Ketuk untuk mengetik)</span>
          </span>
          <span className="font-mono font-semibold">
            {cursorIndex} / {prompt.length}
          </span>
        </div>

        <p className="font-mono text-base sm:text-2xl leading-relaxed tracking-wide break-words">
          {prompt.split('').map((char, idx) => {
            const isTyped = idx < cursorIndex;
            const isCurrent = idx === cursorIndex;

            return (
              <span
                key={idx}
                className={
                  isTyped
                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                    : isCurrent
                      ? 'relative rounded bg-sky-500/20 text-sky-900 dark:bg-sky-500/30 dark:text-white underline decoration-sky-500 dark:decoration-sky-400 decoration-2 underline-offset-4 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                      : 'text-slate-400 dark:text-slate-400'
                }
              >
                {char}
              </span>
            );
          })}
        </p>

        {/* Bottom line progress bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800/80">
          <div
            className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-75"
            style={{
              width: `${prompt.length > 0 ? Math.round((cursorIndex / prompt.length) * 100) : 0}%`,
            }}
          />
        </div>
      </motion.div>
    </div>
  );
};
