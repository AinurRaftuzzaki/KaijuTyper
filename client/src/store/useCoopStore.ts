import { create } from 'zustand';
import {
  GAME_CONSTANTS,
  type GameOverPayload,
  type RoomState,
} from '@kaijutyper/shared';
import { getSocket } from '../lib/socket';
import {
  playDefeatSound,
  playHitSound,
  playMissSound,
  playMonsterAttackSound,
  playVictorySound,
  playWaveClearSound,
} from '../lib/sound';
import type { FloatingDamage } from './useSoloStore';

export type CoopScreen = 'none' | 'lobby' | 'game';

const SESSION_KEY = 'kaijutyper_coop_session';

function saveSession(roomCode: string, playerId: string): void {
  try {
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ roomCode, playerId }),
    );
  } catch {
    // Ignore storage errors
  }
}

function clearSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSession(): { roomCode: string; playerId: string } | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { roomCode?: string; playerId?: string };
    if (parsed.roomCode && parsed.playerId) {
      return { roomCode: parsed.roomCode, playerId: parsed.playerId };
    }
    return null;
  } catch {
    return null;
  }
}

interface CoopStoreState {
  screen: CoopScreen;
  room: RoomState | null;
  playerId: string | null;
  countdown: number | null;
  waveClearedBanner: string | null;
  gameOver: GameOverPayload | null;
  error: string | null;
  rejectionNotice: string | null;
  isConnecting: boolean;
  isReconnecting: boolean;

  localPromptIndex: number;
  localCursorIndex: number;
  pendingCorrect: number;
  pendingIncorrect: number;

  floatingNumbers: FloatingDamage[];
  slashId: number;
  lastSlashCrit: boolean;
  monsterHitId: number;
  monsterAttackId: number;
  mistakeId: number;

  createRoom: (playerName: string) => Promise<boolean>;
  joinRoom: (roomCode: string, playerName: string) => Promise<boolean>;
  tryReconnect: () => Promise<boolean>;
  leaveRoom: () => void;
  toggleReady: () => void;
  startGame: () => void;
  handleKeyInput: (key: string) => void;
  flushProgress: () => void;
  clearError: () => void;
  pruneFloatingNumber: (id: number) => void;
}

let nextCoopFloatingId = 10_000;
let listenersBound = false;
let throttleTimer: number | null = null;
let rejectionTimer: number | null = null;

export const useCoopStore = create<CoopStoreState>((set, get) => {
  const bindListeners = () => {
    if (listenersBound) return;
    listenersBound = true;

    const socket = getSocket();

    socket.on('disconnect', () => {
      if (get().room && get().screen === 'game') {
        set({ isReconnecting: true });
      }
    });

    socket.on('connect', () => {
      const state = get();
      if (state.isReconnecting && state.room && state.playerId) {
        socket.emit(
          'room:reconnect',
          { roomCode: state.room.code, playerId: state.playerId },
          (res) => {
            if (res.ok && res.room) {
              set({
                isReconnecting: false,
                room: res.room,
                localPromptIndex:
                  res.room.players.find((p) => p.id === state.playerId)
                    ?.promptIndex ?? 0,
                localCursorIndex:
                  res.room.players.find((p) => p.id === state.playerId)
                    ?.cursorIndex ?? 0,
              });
            } else {
              clearSession();
              set({
                isReconnecting: false,
                screen: 'none',
                room: null,
                playerId: null,
                error: res.error ?? 'Session expired.',
              });
            }
          },
        );
      }
    });

    socket.on('room:state', (room) => {
      const prev = get().room;
      const waveChanged = prev && prev.waveIndex !== room.waveIndex;
      const justStarted =
        prev?.phase !== 'playing' && room.phase === 'playing';

      set({
        room,
        screen: room.phase === 'lobby' ? 'lobby' : 'game',
        countdown: room.phase === 'playing' ? null : get().countdown,
        waveClearedBanner: waveChanged ? null : get().waveClearedBanner,
        ...(waveChanged || justStarted
          ? {
              localPromptIndex: 0,
              localCursorIndex: 0,
              pendingCorrect: 0,
              pendingIncorrect: 0,
            }
          : {}),
      });
    });

    socket.on('game:countdown', (secondsLeft) => {
      set({ countdown: secondsLeft });
    });

    socket.on('game:attack', (payload) => {
      playHitSound(payload.isCrit);
      const floating: FloatingDamage = {
        id: nextCoopFloatingId++,
        damage: payload.damage,
        isCrit: payload.isCrit,
        offsetX: (Math.random() - 0.5) * 110,
        offsetY: (Math.random() - 0.5) * 35,
      };
      set((s) => ({
        slashId: s.slashId + 1,
        lastSlashCrit: payload.isCrit,
        monsterHitId: s.monsterHitId + 1,
        floatingNumbers: [...s.floatingNumbers.slice(-16), floating],
      }));
    });

    socket.on('game:monster-attack', () => {
      playMonsterAttackSound();
      set((s) => ({ monsterAttackId: s.monsterAttackId + 1 }));
    });

    socket.on('game:wave-cleared', ({ waveIndex, totalWaves }) => {
      playWaveClearSound();
      set({
        waveClearedBanner: `Wave ${waveIndex + 1} / ${totalWaves} Cleared! Next monster incoming...`,
      });
    });

    socket.on('game:over', (payload) => {
      clearSession();
      if (payload.outcome === 'victory') {
        playVictorySound();
      } else {
        playDefeatSound();
      }
      set({ gameOver: payload });
    });

    socket.on('typing:rejected', ({ reason }) => {
      if (rejectionTimer !== null) {
        window.clearTimeout(rejectionTimer);
      }
      set({ rejectionNotice: reason });
      rejectionTimer = window.setTimeout(() => {
        set({ rejectionNotice: null });
      }, 2500);
    });
  };

  const ensureConnected = async () => {
    const socket = getSocket();
    bindListeners();
    if (socket.connected) return socket;

    return new Promise<typeof socket>((resolve, reject) => {
      const onConnect = () => {
        socket.off('connect_error', onError);
        resolve(socket);
      };
      const onError = (err: Error) => {
        socket.off('connect', onConnect);
        reject(err);
      };
      socket.once('connect', onConnect);
      socket.once('connect_error', onError);
      socket.connect();
    });
  };

  return {
    screen: 'none',
    room: null,
    playerId: null,
    countdown: null,
    waveClearedBanner: null,
    gameOver: null,
    error: null,
    rejectionNotice: null,
    isConnecting: false,
    isReconnecting: false,

    localPromptIndex: 0,
    localCursorIndex: 0,
    pendingCorrect: 0,
    pendingIncorrect: 0,

    floatingNumbers: [],
    slashId: 0,
    lastSlashCrit: false,
    monsterHitId: 0,
    monsterAttackId: 0,
    mistakeId: 0,

    createRoom: async (playerName) => {
      set({ isConnecting: true, error: null, gameOver: null });
      try {
        const socket = await ensureConnected();
        return await new Promise<boolean>((resolve) => {
          socket.emit('room:create', { playerName }, (res) => {
            if (res.ok && res.room && res.playerId) {
              saveSession(res.room.code, res.playerId);
              set({
                isConnecting: false,
                screen: 'lobby',
                room: res.room,
                playerId: res.playerId,
              });
              resolve(true);
            } else {
              set({
                isConnecting: false,
                error: res.error ?? 'Failed to create room.',
              });
              resolve(false);
            }
          });
        });
      } catch {
        set({
          isConnecting: false,
          error: 'Could not connect to game server.',
        });
        return false;
      }
    },

    joinRoom: async (roomCode, playerName) => {
      set({ isConnecting: true, error: null, gameOver: null });
      try {
        const socket = await ensureConnected();
        return await new Promise<boolean>((resolve) => {
          socket.emit('room:join', { roomCode, playerName }, (res) => {
            if (res.ok && res.room && res.playerId) {
              saveSession(res.room.code, res.playerId);
              set({
                isConnecting: false,
                screen: 'lobby',
                room: res.room,
                playerId: res.playerId,
              });
              resolve(true);
            } else {
              set({
                isConnecting: false,
                error: res.error ?? 'Failed to join room.',
              });
              resolve(false);
            }
          });
        });
      } catch {
        set({
          isConnecting: false,
          error: 'Could not connect to game server.',
        });
        return false;
      }
    },

    tryReconnect: async () => {
      const saved = loadSession();
      if (!saved) return false;
      set({ isConnecting: true });
      try {
        const socket = await ensureConnected();
        return await new Promise<boolean>((resolve) => {
          socket.emit('room:reconnect', saved, (res) => {
            if (res.ok && res.room && res.playerId) {
              const me = res.room.players.find((p) => p.id === res.playerId);
              set({
                isConnecting: false,
                room: res.room,
                playerId: res.playerId,
                screen: res.room.phase === 'lobby' ? 'lobby' : 'game',
                localPromptIndex: me?.promptIndex ?? 0,
                localCursorIndex: me?.cursorIndex ?? 0,
              });
              resolve(true);
            } else {
              clearSession();
              set({ isConnecting: false });
              resolve(false);
            }
          });
        });
      } catch {
        set({ isConnecting: false });
        return false;
      }
    },

    leaveRoom: () => {
      const { room } = get();
      clearSession();
      if (throttleTimer !== null) {
        window.clearTimeout(throttleTimer);
        throttleTimer = null;
      }
      const socket = getSocket();
      if (room && socket.connected) {
        socket.emit('room:leave', room.code);
      }
      set({
        screen: 'none',
        room: null,
        playerId: null,
        countdown: null,
        waveClearedBanner: null,
        gameOver: null,
        isReconnecting: false,
        rejectionNotice: null,
        floatingNumbers: [],
      });
    },

    toggleReady: () => {
      const { room } = get();
      if (!room) return;
      getSocket().emit('room:toggle-ready', room.code);
    },

    startGame: () => {
      const { room } = get();
      if (!room) return;
      getSocket().emit('game:start', room.code, (res) => {
        if (!res.ok && res.error) {
          set({ error: res.error });
        }
      });
    },

    handleKeyInput: (key) => {
      const state = get();
      const { room } = state;
      if (!room || room.phase !== 'playing' || state.waveClearedBanner) return;
      if (key.length !== 1) return;

      const prompts = room.prompts;
      const currentPrompt = prompts[state.localPromptIndex] ?? '';
      const expected = currentPrompt[state.localCursorIndex];
      if (!expected) return;

      if (key === expected) {
        let nextCursor = state.localCursorIndex + 1;
        let nextPromptIdx = state.localPromptIndex;
        if (nextCursor >= currentPrompt.length) {
          nextCursor = 0;
          nextPromptIdx = (nextPromptIdx + 1) % Math.max(1, prompts.length);
        }

        set({
          localPromptIndex: nextPromptIdx,
          localCursorIndex: nextCursor,
          pendingCorrect: state.pendingCorrect + 1,
        });
      } else {
        playMissSound();
        const miss: FloatingDamage = {
          id: nextCoopFloatingId++,
          damage: 0,
          isCrit: false,
          isMiss: true,
          offsetX: (Math.random() - 0.5) * 60,
          offsetY: -10,
        };
        set({
          pendingIncorrect: state.pendingIncorrect + 1,
          mistakeId: state.mistakeId + 1,
          floatingNumbers: [...state.floatingNumbers.slice(-14), miss],
        });
      }

      if (throttleTimer === null) {
        throttleTimer = window.setTimeout(() => {
          throttleTimer = null;
          get().flushProgress();
        }, GAME_CONSTANTS.PROGRESS_THROTTLE_MS);
      }
    },

    flushProgress: () => {
      const state = get();
      if (!state.room || state.room.phase !== 'playing') return;
      if (state.pendingCorrect === 0 && state.pendingIncorrect === 0) return;

      const correctDelta = state.pendingCorrect;
      const incorrectDelta = state.pendingIncorrect;

      set({ pendingCorrect: 0, pendingIncorrect: 0 });

      getSocket().emit('typing:progress', {
        roomCode: state.room.code,
        promptIndex: state.localPromptIndex,
        cursorIndex: state.localCursorIndex,
        correctDelta,
        incorrectDelta,
        clientTimestamp: Date.now(),
      });
    },

    clearError: () => set({ error: null }),

    pruneFloatingNumber: (id) => {
      set((s) => ({
        floatingNumbers: s.floatingNumbers.filter((f) => f.id !== id),
      }));
    },
  };
});
