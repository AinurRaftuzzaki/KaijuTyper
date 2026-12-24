import { describe, expect, it } from 'vitest';
import {
  calculateBatchDamage,
  calculateCharacterDamage,
  getComboMultiplier,
  getCritChance,
} from '../damage.js';
import { GAME_CONSTANTS } from '../constants.js';

describe('damage & combo logic', () => {
  it('calculates combo multiplier in steps and caps at MAX_COMBO_MULTIPLIER', () => {
    expect(getComboMultiplier(0)).toBe(1);
    expect(getComboMultiplier(4)).toBe(1);
    expect(getComboMultiplier(5)).toBe(1.05);
    expect(getComboMultiplier(10)).toBe(1.1);
    expect(getComboMultiplier(1000)).toBe(GAME_CONSTANTS.MAX_COMBO_MULTIPLIER);
  });

  it('unlocks crit chance at CRIT_COMBO_THRESHOLD and caps at CRIT_CHANCE_MAX', () => {
    expect(getCritChance(0)).toBe(0);
    expect(getCritChance(GAME_CONSTANTS.CRIT_COMBO_THRESHOLD - 1)).toBe(0);
    expect(getCritChance(GAME_CONSTANTS.CRIT_COMBO_THRESHOLD)).toBe(
      GAME_CONSTANTS.CRIT_CHANCE_BASE,
    );
    expect(getCritChance(1000)).toBe(GAME_CONSTANTS.CRIT_CHANCE_MAX);
  });

  it('calculates single character damage with and without crit', () => {
    // Non-crit (rng returns 0.99)
    const normal = calculateCharacterDamage(0, () => 0.99);
    expect(normal.newCombo).toBe(1);
    expect(normal.isCrit).toBe(false);
    expect(normal.damage).toBe(GAME_CONSTANTS.BASE_CHAR_DAMAGE);

    // Crit at combo 14 -> newCombo = 15 (rng returns 0.0)
    const crit = calculateCharacterDamage(14, () => 0.0);
    expect(crit.newCombo).toBe(15);
    expect(crit.isCrit).toBe(true);
    expect(crit.damage).toBeGreaterThan(GAME_CONSTANTS.BASE_CHAR_DAMAGE);
  });

  it('resets combo in batch damage when incorrect characters occur', () => {
    const cleanBatch = calculateBatchDamage(20, 5, 0, () => 0.99);
    expect(cleanBatch.endCombo).toBe(25);
    expect(cleanBatch.totalDamage).toBeGreaterThan(50);

    const brokenBatch = calculateBatchDamage(20, 3, 1, () => 0.99);
    expect(brokenBatch.endCombo).toBe(3);
    expect(brokenBatch.totalDamage).toBe(3 * GAME_CONSTANTS.BASE_CHAR_DAMAGE);
  });
});
