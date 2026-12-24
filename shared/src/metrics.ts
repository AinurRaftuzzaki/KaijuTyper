import type { PlayerScoreSummary, PlayerState } from './types.js';

/**
 * Standard WPM calculation: 5 characters = 1 word.
 * Uses a minimum floor of 1 second to avoid huge spikes at match start.
 */
export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (correctChars <= 0 || elapsedMs <= 0) return 0;
  const minutes = Math.max(elapsedMs, 1000) / 60_000;
  return Math.round(correctChars / 5 / minutes);
}

/**
 * Returns typing accuracy percentage in [0, 100], rounded to 1 decimal place.
 */
export function calculateAccuracy(
  correctChars: number,
  incorrectChars: number,
): number {
  const total = correctChars + incorrectChars;
  if (total <= 0) return 100;
  const pct = (correctChars / total) * 100;
  return Math.round(pct * 10) / 10;
}

/**
 * Builds the end-of-match scoreboard sorted by totalDamage descending,
 * with contribution percentage and MVP badge for the top damage dealer.
 */
export function buildScoreboard(players: PlayerState[]): PlayerScoreSummary[] {
  const totalTeamDamage = players.reduce((sum, p) => sum + p.totalDamage, 0);

  const sorted = [...players].sort((a, b) => {
    if (b.totalDamage !== a.totalDamage) return b.totalDamage - a.totalDamage;
    if (b.wpm !== a.wpm) return b.wpm - a.wpm;
    return b.accuracy - a.accuracy;
  });

  const topDamage = sorted[0]?.totalDamage ?? 0;

  return sorted.map((p, index) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    totalDamage: p.totalDamage,
    wpm: p.wpm,
    accuracy: p.accuracy,
    maxCombo: p.maxCombo,
    contributionPercent:
      totalTeamDamage > 0
        ? Math.round((p.totalDamage / totalTeamDamage) * 1000) / 10
        : 0,
    isMvp: index === 0 && topDamage > 0,
  }));
}
