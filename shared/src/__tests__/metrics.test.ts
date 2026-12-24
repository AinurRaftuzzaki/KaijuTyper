import { describe, expect, it } from 'vitest';
import { buildScoreboard, calculateAccuracy, calculateWpm } from '../metrics.js';
import type { PlayerState } from '../types.js';

function makePlayer(overrides: Partial<PlayerState>): PlayerState {
  return {
    id: 'p1',
    name: 'Player 1',
    isHost: false,
    isReady: true,
    isConnected: true,
    color: '#38bdf8',
    promptIndex: 0,
    cursorIndex: 0,
    totalTypedChars: 0,
    correctChars: 0,
    incorrectChars: 0,
    combo: 0,
    maxCombo: 0,
    totalDamage: 0,
    wpm: 0,
    accuracy: 100,
    ...overrides,
  };
}

describe('metrics & scoreboard', () => {
  it('calculates WPM accurately (5 chars per word)', () => {
    expect(calculateWpm(0, 60_000)).toBe(0);
    expect(calculateWpm(300, 60_000)).toBe(60); // 300/5 = 60 words in 1 min
    expect(calculateWpm(150, 30_000)).toBe(60);
  });

  it('calculates accuracy percentage', () => {
    expect(calculateAccuracy(0, 0)).toBe(100);
    expect(calculateAccuracy(90, 10)).toBe(90);
    expect(calculateAccuracy(2, 1)).toBe(66.7);
  });

  it('builds scoreboard sorted by damage with contribution and MVP', () => {
    const p1 = makePlayer({ id: 'p1', name: 'Alice', totalDamage: 300, wpm: 70 });
    const p2 = makePlayer({ id: 'p2', name: 'Bob', totalDamage: 700, wpm: 85 });

    const board = buildScoreboard([p1, p2]);
    expect(board[0].id).toBe('p2');
    expect(board[0].isMvp).toBe(true);
    expect(board[0].contributionPercent).toBe(70);
    expect(board[1].id).toBe('p1');
    expect(board[1].isMvp).toBe(false);
    expect(board[1].contributionPercent).toBe(30);
  });

  it('does not award MVP when total team damage is 0', () => {
    const p1 = makePlayer({ id: 'p1', totalDamage: 0 });
    const board = buildScoreboard([p1]);
    expect(board[0].isMvp).toBe(false);
    expect(board[0].contributionPercent).toBe(0);
  });
});
