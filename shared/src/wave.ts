import {
  GAME_CONSTANTS,
  TYPING_PROMPTS,
  WAVE_MONSTERS,
} from './constants.js';
import type { GameMode, MonsterState, TextDifficulty } from './types.js';

/**
 * Creates a MonsterState for a given wave (0-indexed), scaling HP for co-op player count.
 */
export function createMonsterForWave(
  waveIndex: number,
  playerCount = 1,
  now = Date.now(),
): MonsterState {
  const clampedIndex = Math.max(0, Math.min(waveIndex, WAVE_MONSTERS.length - 1));
  const template = WAVE_MONSTERS[clampedIndex];
  const safePlayers = Math.max(1, playerCount);
  const scale =
    1 + (safePlayers - 1) * GAME_CONSTANTS.COOP_MONSTER_HP_SCALE_PER_PLAYER;
  const maxHp = Math.round(template.baseHp * scale);

  return {
    id: template.id,
    name: template.name,
    title: template.title,
    tier: template.tier,
    maxHp,
    currentHp: maxHp,
    attackDamage: template.attackDamage,
    attackIntervalMs: template.attackIntervalMs,
    difficulty: template.difficulty,
    spriteKey: template.spriteKey,
    lastAttackAt: now,
  };
}

/**
 * Computes initial team/player max HP based on mode and player count.
 */
export function calculateTeamMaxHp(mode: GameMode, playerCount: number): number {
  if (mode === 'solo') return GAME_CONSTANTS.SOLO_MAX_HP;
  const safePlayers = Math.max(1, playerCount);
  return (
    GAME_CONSTANTS.COOP_BASE_TEAM_HP +
    (safePlayers - 1) * GAME_CONSTANTS.COOP_HP_PER_PLAYER
  );
}

/**
 * Returns a copy of prompts for the given difficulty.
 */
export function getPromptsForDifficulty(difficulty: TextDifficulty): string[] {
  return [...TYPING_PROMPTS[difficulty]];
}

/**
 * Applies damage to a monster immutably and reports whether it was defeated.
 */
export function applyDamageToMonster(
  monster: MonsterState,
  damage: number,
): { monster: MonsterState; defeated: boolean } {
  const safeDamage = Math.max(0, damage);
  const nextHp = Math.max(0, monster.currentHp - safeDamage);
  return {
    monster: {
      ...monster,
      currentHp: nextHp,
    },
    defeated: nextHp === 0,
  };
}

/**
 * Applies monster attack damage to team HP and reports whether the team fell.
 */
export function applyMonsterAttack(
  teamHp: number,
  attackDamage: number,
): { teamHp: number; defeated: boolean } {
  const safeDamage = Math.max(0, attackDamage);
  const nextHp = Math.max(0, teamHp - safeDamage);
  return {
    teamHp: nextHp,
    defeated: nextHp === 0,
  };
}
