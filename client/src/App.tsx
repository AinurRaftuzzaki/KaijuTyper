import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { WAVE_MONSTERS } from '@kaijutyper/shared';
import { useSoloStore } from './store/useSoloStore';
import { useCoopStore } from './store/useCoopStore';
import { SoloGame } from './components/SoloGame';
import { CoopLobby } from './components/CoopLobby';
import { CoopGame } from './components/CoopGame';
import { SoundToggle } from './components/SoundToggle';
import { ThemeToggle } from './components/ThemeToggle';
import { ArenaBackdrop } from './components/ArenaBackdrop';
import { MonsterSprite } from './components/MonsterSprite';

export function App() {
  const { phase: soloPhase, startSoloGame } = useSoloStore();
  const {
    screen: coopScreen,
    isConnecting,
    error: coopError,
    createRoom,
    joinRoom,
    tryReconnect,
    clearError,
  } = useCoopStore();

  const [playerName, setPlayerName] = useState('Striker');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [previewIdx, setPreviewIdx] = useState(4); // Start showcase on Ignis Rex

  useEffect(() => {
    void tryReconnect();
  }, [tryReconnect]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPreviewIdx((i) => (i + 1) % WAVE_MONSTERS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  if (soloPhase !== 'idle') {
    return <SoloGame />;
  }

  if (coopScreen === 'lobby') {
    return <CoopLobby />;
  }

  if (coopScreen === 'game') {
    return <CoopGame />;
  }

  const showcaseMonster = WAVE_MONSTERS[previewIdx];

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCodeInput.trim().length < 4) return;
    void joinRoom(roomCodeInput.trim().toUpperCase(), playerName);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6">
      <ArenaBackdrop bossMode={showcaseMonster.tier === 'boss'} />

      {/* Top Navigation / Brand Strip */}
      <div className="mb-6 flex w-full max-w-5xl items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-white/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-sky-700 shadow-sm dark:bg-slate-900/70 dark:text-sky-300 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
          <span>Kaiju Defense Network</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SoundToggle />
        </div>
      </div>

      {/* Main Two-Column Command Center */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Monster Showcase & Mechanics */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white/85 p-6 sm:p-8 shadow-xl shadow-slate-200/60 dark:border-slate-800/90 dark:bg-slate-900/65 dark:shadow-2xl backdrop-blur lg:col-span-7"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              5-Wave Boss Rush · Bahasa Indonesia
            </div>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Kaiju<span className="bg-gradient-to-r from-sky-500 to-cyan-500 dark:from-sky-400 dark:to-cyan-300 bg-clip-text text-transparent">Typer</span>
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Ketik kalimat Bahasa Indonesia secepat dan seakurat mungkin untuk melancarkan serangan beruntun, membangun combo kritikal, dan menumbangkan Kaiju bersama skuad.
            </p>
          </div>

          {/* Animated Monster Spotlight */}
          <div className="relative my-6 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/90 py-6 dark:border-slate-800/80 dark:bg-slate-950/60">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.16),transparent_65%)]" />
            <div className="scale-90 sm:scale-100">
              <MonsterSprite
                spriteKey={showcaseMonster.spriteKey}
                hitId={0}
                attackId={0}
              />
            </div>
            <div className="mt-2 text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                Wave {previewIdx + 1} · {showcaseMonster.tier.toUpperCase()}
              </div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                {showcaseMonster.name}{' '}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  — {showcaseMonster.title}
                </span>
              </div>
            </div>

            {/* Wave Selector Dots */}
            <div className="mt-3 flex gap-1.5">
              {WAVE_MONSTERS.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreviewIdx(idx)}
                  aria-label={`Preview ${m.name}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === previewIdx
                      ? 'w-6 bg-sky-500 dark:bg-sky-400'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-2.5 text-center sm:text-left">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-950/50">
              <Zap className="mx-auto mb-1 h-4 w-4 text-amber-500 dark:text-amber-400 sm:mx-0" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Combo & Crit</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Hingga 3.0x DMG</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-950/50">
              <Users className="mx-auto mb-1 h-4 w-4 text-sky-500 dark:text-sky-400 sm:mx-0" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Co-op 4 Pemain</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Cursor real-time</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-950/50">
              <Shield className="mx-auto mb-1 h-4 w-4 text-emerald-500 dark:text-emerald-400 sm:mx-0" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Anti-Cheat</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Validasi server</div>
            </div>
          </div>
        </motion.div>

        {/* Right: Mission Launch Console */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white/90 p-6 sm:p-8 shadow-xl shadow-slate-200/60 dark:border-slate-800/90 dark:bg-slate-900/80 dark:shadow-2xl backdrop-blur lg:col-span-5"
        >
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Konsol Misi</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Atur nama pilot dan pilih mode pertempuran.
            </p>

            <div className="mt-5">
              <label
                htmlFor="player-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Nama Pilot
              </label>
              <input
                id="player-name"
                type="text"
                maxLength={18}
                value={playerName}
                onChange={(e) => {
                  clearError();
                  setPlayerName(e.target.value);
                }}
                placeholder="Masukkan namamu..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-white dark:placeholder-slate-500"
              />
            </div>

            {/* Solo Mode Card */}
            <div className="mt-6">
              <button
                onClick={() => startSoloGame(playerName)}
                className="group flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 p-4 text-left text-white dark:text-slate-950 shadow-lg shadow-sky-500/25 hover:brightness-110 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 dark:bg-slate-950/15">
                    <Swords className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-extrabold">Mulai Mode Solo</div>
                    <div className="text-xs font-semibold text-sky-50 dark:text-slate-900/80">
                      5 Wave · Lawan Boss Ignis Rex
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-[11px] font-bold uppercase tracking-widest">
                <span className="bg-white px-3 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  Mode Co-op Multiplayer
                </span>
              </div>
            </div>

            {/* Co-op Actions */}
            <div className="space-y-3">
              <button
                disabled={isConnecting}
                onClick={() => void createRoom(playerName)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-5 py-3.5 font-bold text-sky-700 hover:bg-sky-500/20 disabled:opacity-50 dark:text-sky-300 transition"
              >
                <Plus className="h-4 w-4" />
                Buat Room Co-op Baru
              </button>

              <form onSubmit={handleJoin} className="flex gap-2">
                <div className="relative flex-1">
                  <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    maxLength={6}
                    value={roomCodeInput}
                    onChange={(e) => {
                      clearError();
                      setRoomCodeInput(e.target.value.toUpperCase());
                    }}
                    placeholder="KODE ROOM"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-3 font-mono text-sm font-bold uppercase tracking-widest text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/85 dark:text-white dark:placeholder-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isConnecting || roomCodeInput.trim().length < 4}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
                >
                  Gabung
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {coopError && (
                <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-300">
                  {coopError}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 text-center text-[11px] text-slate-500 dark:border-slate-800/80">
            Tips: Ketik tanpa salah untuk memicu <span className="text-amber-600 dark:text-amber-400 font-semibold">Critical Hit</span> di combo 15+
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
