export type GameMode = 'solo' | 'coop';

export type GamePhase = 'lobby' | 'countdown' | 'playing' | 'victory' | 'defeat';

export type MonsterTier = 'normal' | 'elite' | 'boss';

export type TextDifficulty = 'easy' | 'medium' | 'hard' | 'boss';

export interface MonsterTemplate {
  id: string;
  name: string;
  title: string;
  tier: MonsterTier;
  baseHp: number;
  attackDamage: number;
  attackIntervalMs: number;
  difficulty: TextDifficulty;
  spriteKey: string;
}

export interface MonsterState {
  id: string;
  name: string;
  title: string;
  tier: MonsterTier;
  maxHp: number;
  currentHp: number;
  attackDamage: number;
  attackIntervalMs: number;
  difficulty: TextDifficulty;
  spriteKey: string;
  lastAttackAt: number;
}

export interface PlayerState {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  color: string;
  /** Index of the current prompt the player is typing (0-based within wave) */
  promptIndex: number;
  /** Current character cursor position within the assigned prompt */
  cursorIndex: number;
  totalTypedChars: number;
  correctChars: number;
  incorrectChars: number;
  combo: number;
  maxCombo: number;
  totalDamage: number;
  wpm: number;
  accuracy: number;
}

export interface PlayerScoreSummary {
  id: string;
  name: string;
  color: string;
  totalDamage: number;
  wpm: number;
  accuracy: number;
  maxCombo: number;
  contributionPercent: number;
  isMvp: boolean;
}

export interface RoomState {
  code: string;
  mode: GameMode;
  phase: GamePhase;
  waveIndex: number;
  totalWaves: number;
  monster: MonsterState;
  teamMaxHp: number;
  teamHp: number;
  /** Pool of prompts for the current wave */
  prompts: string[];
  players: PlayerState[];
  startedAt: number | null;
  endedAt: number | null;
}

export interface DamageResult {
  damage: number;
  isCrit: boolean;
  newCombo: number;
  comboMultiplier: number;
}

export interface TypingProgressPayload {
  roomCode: string;
  promptIndex: number;
  cursorIndex: number;
  correctDelta: number;
  incorrectDelta: number;
  clientTimestamp: number;
}

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}
