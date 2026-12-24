import { GAME_CONSTANTS } from './constants.js';
import type { ValidationResult } from './types.js';

/**
 * Generates an uppercase 6-character room code using unambiguous characters.
 */
export function generateRoomCode(rng: () => number = Math.random): string {
  const chars = GAME_CONSTANTS.ROOM_CODE_CHARS;
  let code = '';
  for (let i = 0; i < GAME_CONSTANTS.ROOM_CODE_LENGTH; i++) {
    const idx = Math.floor(rng() * chars.length);
    code += chars[idx];
  }
  return code;
}

export interface ValidateProgressParams {
  prompt: string;
  prevCursorIndex: number;
  nextCursorIndex: number;
  correctDelta: number;
  incorrectDelta: number;
  elapsedSinceLastMs: number;
}

/**
 * Server-side validation of client typing progress.
 * Ensures cursor bounds, non-negative deltas, and human-plausible typing speed.
 */
export function validateTypingProgress(
  params: ValidateProgressParams,
): ValidationResult {
  const {
    prompt,
    prevCursorIndex,
    nextCursorIndex,
    correctDelta,
    incorrectDelta,
    elapsedSinceLastMs,
  } = params;

  if (correctDelta < 0 || incorrectDelta < 0) {
    return { valid: false, reason: 'Negative character delta is not allowed' };
  }

  if (nextCursorIndex < 0 || nextCursorIndex > prompt.length) {
    return { valid: false, reason: 'Cursor index out of prompt bounds' };
  }

  if (nextCursorIndex < prevCursorIndex && correctDelta > 0) {
    return { valid: false, reason: 'Cursor regressed with positive correct delta' };
  }

  const cursorAdvance = Math.max(0, nextCursorIndex - prevCursorIndex);
  if (correctDelta > cursorAdvance && nextCursorIndex !== 0) {
    // Allow wrap-around only when advancing to next prompt (handled by caller resetting prevCursorIndex = 0)
    return { valid: false, reason: 'Correct delta exceeds cursor advancement' };
  }

  const totalCharsInBatch = correctDelta + incorrectDelta;
  const effectiveWindowMs = Math.max(
    elapsedSinceLastMs,
    GAME_CONSTANTS.MIN_VALIDATION_WINDOW_MS,
  );
  const cps = totalCharsInBatch / (effectiveWindowMs / 1000);

  if (cps > GAME_CONSTANTS.MAX_HUMAN_CPS) {
    return {
      valid: false,
      reason: `Typing speed (${cps.toFixed(1)} cps) exceeds human limit`,
    };
  }

  return { valid: true };
}
