import { describe, expect, it } from 'vitest';
import {
  applyDamageToMonster,
  applyMonsterAttack,
  calculateTeamMaxHp,
  createMonsterForWave,
  getPromptsForDifficulty,
} from '../wave.js';
import { GAME_CONSTANTS, WAVE_MONSTERS } from '../constants.js';

describe('wave & monster logic', () => {
  it('scales monster HP for co-op player count', () => {
    const soloMonster = createMonsterForWave(0, 1, 1000);
    const coopMonster = createMonsterForWave(0, 3, 1000);

    expect(soloMonster.maxHp).toBe(WAVE_MONSTERS[0].baseHp);
    expect(coopMonster.maxHp).toBeGreaterThan(soloMonster.maxHp);
    expect(coopMonster.currentHp).toBe(coopMonster.maxHp);
  });

  it('clamps wave index to valid range and ends with boss', () => {
    const boss = createMonsterForWave(WAVE_MONSTERS.length - 1, 1);
    expect(boss.tier).toBe('boss');

    const overflow = createMonsterForWave(99, 1);
    expect(overflow.id).toBe(boss.id);
  });

  it('computes team max HP for solo and co-op', () => {
    expect(calculateTeamMaxHp('solo', 1)).toBe(GAME_CONSTANTS.SOLO_MAX_HP);
    expect(calculateTeamMaxHp('coop', 3)).toBe(
      GAME_CONSTANTS.COOP_BASE_TEAM_HP + 2 * GAME_CONSTANTS.COOP_HP_PER_PLAYER,
    );
  });

  it('applies damage to monster and detects defeat', () => {
    const monster = createMonsterForWave(0, 1);
    const hit = applyDamageToMonster(monster, 50);
    expect(hit.defeated).toBe(false);
    expect(hit.monster.currentHp).toBe(monster.maxHp - 50);

    const lethal = applyDamageToMonster(hit.monster, 99999);
    expect(lethal.defeated).toBe(true);
    expect(lethal.monster.currentHp).toBe(0);
  });

  it('applies monster attack to team HP and detects defeat', () => {
    const hit = applyMonsterAttack(100, 25);
    expect(hit.teamHp).toBe(75);
    expect(hit.defeated).toBe(false);

    const lethal = applyMonsterAttack(hit.teamHp, 100);
    expect(lethal.teamHp).toBe(0);
    expect(lethal.defeated).toBe(true);
  });

  it('returns prompts for each difficulty', () => {
    expect(getPromptsForDifficulty('easy').length).toBeGreaterThan(0);
    expect(getPromptsForDifficulty('boss').length).toBeGreaterThan(0);
  });
});
