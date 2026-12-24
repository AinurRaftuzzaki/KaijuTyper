import { describe, expect, it } from 'vitest';
import { generateRoomCode, validateTypingProgress } from '../validation.js';
import { GAME_CONSTANTS } from '../constants.js';

describe('validation & room code', () => {
  it('generates 6-char room code from allowed characters', () => {
    const code = generateRoomCode();
    expect(code).toHaveLength(GAME_CONSTANTS.ROOM_CODE_LENGTH);
    for (const ch of code) {
      expect(GAME_CONSTANTS.ROOM_CODE_CHARS).toContain(ch);
    }
  });

  it('accepts valid typing progress within human speed limits', () => {
    const res = validateTypingProgress({
      prompt: 'strike the beast swiftly',
      prevCursorIndex: 0,
      nextCursorIndex: 4,
      correctDelta: 4,
      incorrectDelta: 0,
      elapsedSinceLastMs: 400, // 10 cps
    });
    expect(res.valid).toBe(true);
  });

  it('rejects inhuman typing speed', () => {
    const res = validateTypingProgress({
      prompt: 'strike the beast swiftly and cleanly with maximum precision',
      prevCursorIndex: 0,
      nextCursorIndex: 40,
      correctDelta: 40,
      incorrectDelta: 0,
      elapsedSinceLastMs: 200, // 200 cps
    });
    expect(res.valid).toBe(false);
    expect(res.reason).toContain('human limit');
  });

  it('rejects out-of-bounds cursor or negative deltas', () => {
    expect(
      validateTypingProgress({
        prompt: 'abc',
        prevCursorIndex: 0,
        nextCursorIndex: 10,
        correctDelta: 1,
        incorrectDelta: 0,
        elapsedSinceLastMs: 500,
      }).valid,
    ).toBe(false);

    expect(
      validateTypingProgress({
        prompt: 'abc',
        prevCursorIndex: 0,
        nextCursorIndex: 1,
        correctDelta: -1,
        incorrectDelta: 0,
        elapsedSinceLastMs: 500,
      }).valid,
    ).toBe(false);
  });
});
