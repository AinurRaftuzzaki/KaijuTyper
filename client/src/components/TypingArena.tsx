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
        className="rounded-2xl border border-slate-700/80 bg-slate-900/85 p-5 sm:p-7 shadow-xl backdrop-blur"
      >
        <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
          <span>Type to Attack <span className="sm:hidden text-sky-400">(Tap to type)</span></span>
          <span>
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
                    ? 'text-emerald-400'
                    : isCurrent
                      ? 'relative rounded bg-sky-500/25 text-sky-200 underline decoration-sky-400 decoration-2 underline-offset-4'
                      : 'text-slate-400'
                }
              >
                {char}
              </span>
            );
          })}
        </p>
      </motion.div>
    </div>
  );
};
