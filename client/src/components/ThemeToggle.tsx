import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../lib/theme';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === 'dark' ? 'Ganti ke Tema Putih' : 'Ganti ke Tema Gelap'}
      aria-label={theme === 'dark' ? 'Ganti ke Tema Putih' : 'Ganti ke Tema Gelap'}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/80 px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="h-4 w-4 text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-indigo-600" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
};
