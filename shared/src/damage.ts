import { GAME_CONSTANTS } from './constants.js';
import type { DamageResult } from './types.js';

/**
 * Returns the combo damage multiplier for a given combo count.
 * Scales in steps of COMBO_STEP_SIZE up to MAX_COMBO_MULTIPLIER.
 */
export function getComboMultiplier(combo: number): number {
  if (combo <= 0) return 1;
  const steps = Math.floor(combo / GAME_CONSTANTS.COMBO_STEP_SIZE);
  const raw = 1 + steps * GAME_CONSTANTS.COMBO_MULTIPLIER_STEP;
  return Math.min(GAME_CONSTANTS.MAX_COMBO_MULTIPLIER, Number(raw.toFixed(4)));
}

/**
 * Returns critical hit probability [0, CRIT_CHANCE_MAX] based on current combo.
 * Crits unlock once combo reaches CRIT_COMBO_THRESHOLD.
 */
export function getCritChance(combo: number): number {
  if (combo < GAME_CONSTANTS.CRIT_COMBO_THRESHOLD) return 0;
  const extraCombo = combo - GAME_CONSTANTS.CRIT_COMBO_THRESHOLD;
  const chance =
    GAME_CONSTANTS.CRIT_CHANCE_BASE +
    extraCombo * GAME_CONSTANTS.CRIT_CHANCE_PER_COMBO;
  return Math.min(GAME_CONSTANTS.CRIT_CHANCE_MAX, chance);
}

/**
 * Computes damage for a single correct keystroke and increments combo.
 * Accepts an optional deterministic rng for testing.
 */
export function calculateCharacterDamage(
  currentCombo: number,
  rng: () => number = Math.random,
): DamageResult {
  const newCombo = currentCombo + 1;
  const comboMultiplier = getComboMultiplier(newCombo);
  const critChance = getCritChance(newCombo);
  const isCrit = critChance > 0 && rng() < critChance;

  const rawDamage =
    GAME_CONSTANTS.BASE_CHAR_DAMAGE *
    comboMultiplier *
    (isCrit ? GAME_CONSTANTS.CRIT_MULTIPLIER : 1);

  return {
    damage: Math.round(rawDamage),
    isCrit,
    newCombo,
    comboMultiplier,
  };
}

/**
 * Computes aggregate damage for a batched progress update (used by server).
 * If any mistake occurred in the batch, combo resets before applying remaining hits.
 */
export function calculateBatchDamage(
  startCombo: number,
  correctCount: number,
  incorrectCount: number,
  rng: () => number = Math.random,
): {
  totalDamage: number;
  endCombo: number;
  crits: number;
  maxMultiplier: number;
} {
  let combo = incorrectCount > 0 ? 0 : startCombo;
  let totalDamage = 0;
  let crits = 0;
  let maxMultiplier = getComboMultiplier(combo);

  for (let i = 0; i < correctCount; i++) {
    const res = calculateCharacterDamage(combo, rng);
    totalDamage += res.damage;
    combo = res.newCombo;
    if (res.isCrit) crits++;
    if (res.comboMultiplier > maxMultiplier) {
      maxMultiplier = res.comboMultiplier;
    }
  }

  return {
    totalDamage,
    endCombo: combo,
    crits,
    maxMultiplier,
  };
}
