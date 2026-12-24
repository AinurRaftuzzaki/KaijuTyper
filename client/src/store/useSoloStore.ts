import { create } from 'zustand';
import {
  GAME_CONSTANTS,
  PLAYER_COLORS,
  WAVE_MONSTERS,
  applyDamageToMonster,
  applyMonsterAttack,
  buildScoreboard,
  calculateAccuracy,
  calculateCharacterDamage,
  calculateTeamMaxHp,
  calculateWpm,
  createMonsterForWave,
  getPromptsForDifficulty,
  type MonsterState,
  type PlayerScoreSummary,
  type PlayerState,
} from '@kaijutyper/shared';

import {
  playDefeatSound,
  playHitSound,
  playMissSound,
  playMonsterAttackSound,
  playVictorySound,
  playWaveClearSound,
} from '../lib/sound';

export type SoloPhase = 'idle' | 'playing' | 'wave_clear' | 'victory' | 'defeat';

export interface FloatingDamage {
  id: number;
  damage: number;
  isCrit: boolean;
  isMiss?: boolean;
  offsetX: number;
  offsetY: number;
}

interface SoloStoreState {
  phase: SoloPhase;
  playerName: string;
  waveIndex: number;
  totalWaves: number;
  monster: MonsterState;
  playerHp: number;
  playerMaxHp: number;
  prompts: string[];
  promptIndex: number;
  cursorIndex: number;
  combo: number;
  maxCombo: number;
  totalDamage: number;
  correctChars: number;
  incorrectChars: number;
  startedAt: number | null;
  endedAt: number | null;

  // Animation / VFX triggers
  floatingNumbers: FloatingDamage[];
  slashId: number;
  lastSlashCrit: boolean;
  monsterHitId: number;
  monsterAttackId: number;
  mistakeId: number;

  // Actions
  startSoloGame: (playerName?: string) => void;
  handleKeyInput: (key: string) => void;
  tickMonsterAttack: (now?: number) => void;
  advanceWave: () => void;
  resetToMenu: () => void;
  pruneFloatingNumber: (id: number) => void;
  getScoreboard: () => PlayerScoreSummary[];
}

let nextFloatingId = 1;

function shufflePrompts(list: string[]): string[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createInitialMonster(): MonsterState {
  return createMonsterForWave(0, 1, Date.now());
}

export const useSoloStore = create<SoloStoreState>((set, get) => ({
  phase: 'idle',
  playerName: 'Striker',
  waveIndex: 0,
  totalWaves: WAVE_MONSTERS.length,
  monster: createInitialMonster(),
  playerHp: GAME_CONSTANTS.SOLO_MAX_HP,
  playerMaxHp: GAME_CONSTANTS.SOLO_MAX_HP,
  prompts: shufflePrompts(getPromptsForDifficulty(WAVE_MONSTERS[0].difficulty)),
  promptIndex: 0,
  cursorIndex: 0,
  combo: 0,
  maxCombo: 0,
  totalDamage: 0,
  correctChars: 0,
  incorrectChars: 0,
  startedAt: null,
  endedAt: null,

  floatingNumbers: [],
  slashId: 0,
  lastSlashCrit: false,
  monsterHitId: 0,
  monsterAttackId: 0,
  mistakeId: 0,

  startSoloGame: (playerName) => {
    const now = Date.now();
    const monster = createMonsterForWave(0, 1, now);
    const maxHp = calculateTeamMaxHp('solo', 1);
    set({
      phase: 'playing',
      playerName: playerName?.trim() || 'Striker',
      waveIndex: 0,
      totalWaves: WAVE_MONSTERS.length,
      monster,
      playerHp: maxHp,
      playerMaxHp: maxHp,
      prompts: shufflePrompts(getPromptsForDifficulty(monster.difficulty)),
      promptIndex: 0,
      cursorIndex: 0,
      combo: 0,
      maxCombo: 0,
      totalDamage: 0,
      correctChars: 0,
      incorrectChars: 0,
      startedAt: now,
      endedAt: null,
      floatingNumbers: [],
      slashId: 0,
      lastSlashCrit: false,
      monsterHitId: 0,
      monsterAttackId: 0,
      mistakeId: 0,
    });
  },

  handleKeyInput: (key) => {
    const state = get();
    if (state.phase !== 'playing') return;
    if (key.length !== 1) return;

    const currentPrompt = state.prompts[state.promptIndex] ?? '';
    const expectedChar = currentPrompt[state.cursorIndex];
    if (!expectedChar) return;

    if (key === expectedChar) {
      const dmg = calculateCharacterDamage(state.combo);
      const { monster: updatedMonster, defeated } = applyDamageToMonster(
        state.monster,
        dmg.damage,
      );

      let nextCursor = state.cursorIndex + 1;
      let nextPromptIndex = state.promptIndex;
      let nextPrompts = state.prompts;

      if (nextCursor >= currentPrompt.length) {
        nextCursor = 0;
        nextPromptIndex += 1;
        if (nextPromptIndex >= state.prompts.length) {
          nextPrompts = shufflePrompts(
            getPromptsForDifficulty(state.monster.difficulty),
          );
          nextPromptIndex = 0;
        }
      }

      const floating: FloatingDamage = {
        id: nextFloatingId++,
        damage: dmg.damage,
        isCrit: dmg.isCrit,
        offsetX: (Math.random() - 0.5) * 90,
        offsetY: (Math.random() - 0.5) * 30,
      };

      const isFinalWave = state.waveIndex >= state.totalWaves - 1;
      const nextPhase: SoloPhase = defeated
        ? isFinalWave
          ? 'victory'
          : 'wave_clear'
        : 'playing';

      playHitSound(dmg.isCrit);
      if (nextPhase === 'victory') {
        playVictorySound();
      } else if (nextPhase === 'wave_clear') {
        playWaveClearSound();
      }

      set({
        monster: updatedMonster,
        phase: nextPhase,
        endedAt: nextPhase === 'victory' ? Date.now() : state.endedAt,
        prompts: nextPrompts,
        promptIndex: nextPromptIndex,
        cursorIndex: nextCursor,
        combo: dmg.newCombo,
        maxCombo: Math.max(state.maxCombo, dmg.newCombo),
        totalDamage: state.totalDamage + dmg.damage,
        correctChars: state.correctChars + 1,
        slashId: state.slashId + 1,
        lastSlashCrit: dmg.isCrit,
        monsterHitId: state.monsterHitId + 1,
        floatingNumbers: [...state.floatingNumbers.slice(-14), floating],
      });
    } else {
      // Wrong keystroke: break combo & spawn MISS indicator
      playMissSound();
      const miss: FloatingDamage = {
        id: nextFloatingId++,
        damage: 0,
        isCrit: false,
        isMiss: true,
        offsetX: (Math.random() - 0.5) * 60,
        offsetY: -10,
      };

      set({
        combo: 0,
        incorrectChars: state.incorrectChars + 1,
        mistakeId: state.mistakeId + 1,
        floatingNumbers: [...state.floatingNumbers.slice(-14), miss],
      });
    }
  },

  tickMonsterAttack: (now = Date.now()) => {
    const state = get();
    if (state.phase !== 'playing') return;

    const elapsed = now - state.monster.lastAttackAt;
    if (elapsed < state.monster.attackIntervalMs) return;

    const { teamHp, defeated } = applyMonsterAttack(
      state.playerHp,
      state.monster.attackDamage,
    );

    playMonsterAttackSound();
    if (defeated) {
      playDefeatSound();
    }

    set({
      playerHp: teamHp,
      phase: defeated ? 'defeat' : 'playing',
      endedAt: defeated ? now : state.endedAt,
      monster: {
        ...state.monster,
        lastAttackAt: now,
      },
      monsterAttackId: state.monsterAttackId + 1,
    });
  },

  advanceWave: () => {
    const state = get();
    if (state.phase !== 'wave_clear') return;

    const nextWave = state.waveIndex + 1;
    const now = Date.now();
    const nextMonster = createMonsterForWave(nextWave, 1, now);
    // Heal 25% of max HP between waves as a breather
    const healedHp = Math.min(
      state.playerMaxHp,
      state.playerHp + Math.round(state.playerMaxHp * 0.25),
    );

    set({
      phase: 'playing',
      waveIndex: nextWave,
      monster: nextMonster,
      playerHp: healedHp,
      prompts: shufflePrompts(getPromptsForDifficulty(nextMonster.difficulty)),
      promptIndex: 0,
      cursorIndex: 0,
      floatingNumbers: [],
    });
  },

  resetToMenu: () => {
    set({
      phase: 'idle',
      waveIndex: 0,
      monster: createInitialMonster(),
      floatingNumbers: [],
    });
  },

  pruneFloatingNumber: (id) => {
    set((state) => ({
      floatingNumbers: state.floatingNumbers.filter((f) => f.id !== id),
    }));
  },

  getScoreboard: () => {
    const state = get();
    const end = state.endedAt ?? Date.now();
    const elapsedMs = state.startedAt ? Math.max(1000, end - state.startedAt) : 1000;
    const soloPlayer: PlayerState = {
      id: 'solo-player',
      name: state.playerName,
      isHost: true,
      isReady: true,
      isConnected: true,
      color: PLAYER_COLORS[0],
      promptIndex: state.promptIndex,
      cursorIndex: state.cursorIndex,
      totalTypedChars: state.correctChars + state.incorrectChars,
      correctChars: state.correctChars,
      incorrectChars: state.incorrectChars,
      combo: state.combo,
      maxCombo: state.maxCombo,
      totalDamage: state.totalDamage,
      wpm: calculateWpm(state.correctChars, elapsedMs),
      accuracy: calculateAccuracy(state.correctChars, state.incorrectChars),
    };
    return buildScoreboard([soloPlayer]);
  },
}));
