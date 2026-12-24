import type {
  GamePhase,
  PlayerScoreSummary,
  RoomState,
  TypingProgressPayload,
} from './types.js';

export interface CreateRoomRequest {
  playerName: string;
}

export interface JoinRoomRequest {
  roomCode: string;
  playerName: string;
}

export interface ReconnectRoomRequest {
  roomCode: string;
  playerId: string;
}

export interface RoomActionResponse {
  ok: boolean;
  room?: RoomState;
  playerId?: string;
  error?: string;
}

export interface AttackEventPayload {
  playerId: string;
  playerName: string;
  color: string;
  damage: number;
  isCrit: boolean;
  combo: number;
  monsterHp: number;
  monsterMaxHp: number;
}

export interface MonsterAttackPayload {
  damage: number;
  teamHp: number;
  teamMaxHp: number;
  timestamp: number;
}

export interface WaveTransitionPayload {
  waveIndex: number;
  totalWaves: number;
  room: RoomState;
}

export interface GameOverPayload {
  outcome: Extract<GamePhase, 'victory' | 'defeat'>;
  durationMs: number;
  scores: PlayerScoreSummary[];
}

export interface ClientToServerEvents {
  'room:create': (
    payload: CreateRoomRequest,
    callback: (res: RoomActionResponse) => void,
  ) => void;
  'room:join': (
    payload: JoinRoomRequest,
    callback: (res: RoomActionResponse) => void,
  ) => void;
  'room:reconnect': (
    payload: ReconnectRoomRequest,
    callback: (res: RoomActionResponse) => void,
  ) => void;
  'room:leave': (roomCode: string) => void;
  'room:toggle-ready': (roomCode: string) => void;
  'game:start': (
    roomCode: string,
    callback?: (res: { ok: boolean; error?: string }) => void,
  ) => void;
  'typing:progress': (payload: TypingProgressPayload) => void;
}

export interface ServerToClientEvents {
  'room:state': (room: RoomState) => void;
  'room:player-joined': (payload: { playerId: string; playerName: string }) => void;
  'room:player-left': (payload: { playerId: string; newHostId?: string }) => void;
  'game:countdown': (secondsLeft: number) => void;
  'game:attack': (payload: AttackEventPayload) => void;
  'game:monster-attack': (payload: MonsterAttackPayload) => void;
  'game:wave-cleared': (payload: WaveTransitionPayload) => void;
  'game:over': (payload: GameOverPayload) => void;
  'typing:rejected': (payload: { reason: string }) => void;
}
