import type { Server } from 'socket.io';
import {
  GAME_CONSTANTS,
  PLAYER_COLORS,
  WAVE_MONSTERS,
  applyDamageToMonster,
  applyMonsterAttack,
  buildScoreboard,
  calculateAccuracy,
  calculateBatchDamage,
  calculateTeamMaxHp,
  calculateWpm,
  createMonsterForWave,
  generateRoomCode,
  getPromptsForDifficulty,
  type ClientToServerEvents,
  type PlayerState,
  type RoomActionResponse,
  type RoomState,
  type ServerToClientEvents,
  type TypingProgressPayload,
} from '@kaijutyper/shared';

type TypedIO = Server<ClientToServerEvents, ServerToClientEvents>;

interface ManagedRoom {
  state: RoomState;
  socketToPlayerId: Map<string, string>;
  playerTimers: {
    countdown?: ReturnType<typeof setInterval>;
    attack?: ReturnType<typeof setInterval>;
    waveTransition?: ReturnType<typeof setTimeout>;
  };
}

export class RoomManager {
  private rooms = new Map<string, ManagedRoom>();
  private socketToRoom = new Map<string, string>();

  constructor(private io: TypedIO) {}

  createRoom(socketId: string, playerName: string): RoomActionResponse {
    const cleanName = playerName.trim().slice(0, 18) || 'Pilot';
    let code = generateRoomCode();
    while (this.rooms.has(code)) {
      code = generateRoomCode();
    }

    const playerId = `p_${socketId.slice(0, 8)}`;
    const monster = createMonsterForWave(0, 1);
    const teamMaxHp = calculateTeamMaxHp('coop', 1);

    const host: PlayerState = this.makePlayer(playerId, cleanName, true, PLAYER_COLORS[0]);

    const state: RoomState = {
      code,
      mode: 'coop',
      phase: 'lobby',
      waveIndex: 0,
      totalWaves: WAVE_MONSTERS.length,
      monster,
      teamMaxHp,
      teamHp: teamMaxHp,
      prompts: getPromptsForDifficulty(monster.difficulty),
      players: [host],
      startedAt: null,
      endedAt: null,
    };

    const managed: ManagedRoom = {
      state,
      socketToPlayerId: new Map([[socketId, playerId]]),
      playerTimers: {},
    };

    this.rooms.set(code, managed);
    this.socketToRoom.set(socketId, code);

    return { ok: true, room: state, playerId };
  }

  joinRoom(
    socketId: string,
    rawCode: string,
    playerName: string,
  ): RoomActionResponse {
    const code = rawCode.trim().toUpperCase();
    const managed = this.rooms.get(code);
    if (!managed) {
      return { ok: false, error: `Room "${code}" not found.` };
    }
    if (managed.state.phase !== 'lobby') {
      return { ok: false, error: 'Game has already started in this room.' };
    }
    if (managed.state.players.length >= GAME_CONSTANTS.MAX_PLAYERS_PER_ROOM) {
      return { ok: false, error: 'Room is full.' };
    }

    const cleanName = playerName.trim().slice(0, 18) || 'Pilot';
    const playerId = `p_${socketId.slice(0, 8)}`;
    const usedColors = new Set(managed.state.players.map((p) => p.color));
    const color =
      PLAYER_COLORS.find((c) => !usedColors.has(c)) ??
      PLAYER_COLORS[managed.state.players.length % PLAYER_COLORS.length];

    const player = this.makePlayer(playerId, cleanName, false, color);
    managed.state.players.push(player);
    managed.socketToPlayerId.set(socketId, playerId);
    this.socketToRoom.set(socketId, code);

    // Update monster & team HP preview for lobby player count
    const count = managed.state.players.length;
    managed.state.monster = createMonsterForWave(0, count);
    managed.state.teamMaxHp = calculateTeamMaxHp('coop', count);
    managed.state.teamHp = managed.state.teamMaxHp;

    this.io.to(code).emit('room:player-joined', {
      playerId,
      playerName: cleanName,
    });
    this.io.to(code).emit('room:state', managed.state);

    return { ok: true, room: managed.state, playerId };
  }

  toggleReady(socketId: string, roomCode: string): void {
    const managed = this.rooms.get(roomCode.toUpperCase());
    if (!managed || managed.state.phase !== 'lobby') return;

    const playerId = managed.socketToPlayerId.get(socketId);
    if (!playerId) return;

    const player = managed.state.players.find((p) => p.id === playerId);
    if (!player) return;

    player.isReady = !player.isReady;
    this.io.to(managed.state.code).emit('room:state', managed.state);
  }

  startGame(
    socketId: string,
    roomCode: string,
  ): { ok: boolean; error?: string } {
    const managed = this.rooms.get(roomCode.toUpperCase());
    if (!managed) return { ok: false, error: 'Room not found.' };
    if (managed.state.phase !== 'lobby') {
      return { ok: false, error: 'Game already in progress.' };
    }

    const playerId = managed.socketToPlayerId.get(socketId);
    const requester = managed.state.players.find((p) => p.id === playerId);
    if (!requester?.isHost) {
      return { ok: false, error: 'Only the host can start the game.' };
    }

    const allReady = managed.state.players.every((p) => p.isReady || p.isHost);
    if (!allReady) {
      return { ok: false, error: 'All players must be ready first.' };
    }

    const code = managed.state.code;
    managed.state.phase = 'countdown';
    this.io.to(code).emit('room:state', managed.state);

    let secondsLeft = GAME_CONSTANTS.COUNTDOWN_SECONDS;
    this.io.to(code).emit('game:countdown', secondsLeft);

    managed.playerTimers.countdown = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft > 0) {
        this.io.to(code).emit('game:countdown', secondsLeft);
        return;
      }

      if (managed.playerTimers.countdown) {
        clearInterval(managed.playerTimers.countdown);
        managed.playerTimers.countdown = undefined;
      }

      this.beginMatch(managed);
    }, 1000);

    return { ok: true };
  }

  handleTypingProgress(socketId: string, payload: TypingProgressPayload): void {
    const code = payload.roomCode.toUpperCase();
    const managed = this.rooms.get(code);
    if (!managed || managed.state.phase !== 'playing') return;

    const playerId = managed.socketToPlayerId.get(socketId);
    if (!playerId) return;

    const player = managed.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const now = Date.now();
    const elapsedMs = managed.state.startedAt
      ? Math.max(1000, now - managed.state.startedAt)
      : 1000;

    player.promptIndex = payload.promptIndex;
    player.cursorIndex = payload.cursorIndex;
    player.correctChars += Math.max(0, payload.correctDelta);
    player.incorrectChars += Math.max(0, payload.incorrectDelta);
    player.totalTypedChars = player.correctChars + player.incorrectChars;
    player.wpm = calculateWpm(player.correctChars, elapsedMs);
    player.accuracy = calculateAccuracy(
      player.correctChars,
      player.incorrectChars,
    );

    const batch = calculateBatchDamage(
      player.combo,
      Math.max(0, payload.correctDelta),
      Math.max(0, payload.incorrectDelta),
    );
    player.combo = batch.endCombo;
    player.maxCombo = Math.max(player.maxCombo, batch.endCombo);
    player.totalDamage += batch.totalDamage;

    if (batch.totalDamage > 0) {
      const hit = applyDamageToMonster(managed.state.monster, batch.totalDamage);
      managed.state.monster = hit.monster;

      this.io.to(code).emit('game:attack', {
        playerId: player.id,
        playerName: player.name,
        color: player.color,
        damage: batch.totalDamage,
        isCrit: batch.crits > 0,
        combo: player.combo,
        monsterHp: hit.monster.currentHp,
        monsterMaxHp: hit.monster.maxHp,
      });

      if (hit.defeated) {
        this.handleWaveDefeated(managed);
        return;
      }
    }

    this.io.to(code).emit('room:state', managed.state);
  }

  leaveRoom(socketId: string): void {
    const code = this.socketToRoom.get(socketId);
    if (!code) return;
    this.socketToRoom.delete(socketId);

    const managed = this.rooms.get(code);
    if (!managed) return;

    const playerId = managed.socketToPlayerId.get(socketId);
    managed.socketToPlayerId.delete(socketId);
    if (!playerId) return;

    const idx = managed.state.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return;

    const [removed] = managed.state.players.splice(idx, 1);

    if (managed.state.players.length === 0) {
      this.clearRoomTimers(managed);
      this.rooms.delete(code);
      return;
    }

    let newHostId: string | undefined;
    if (removed.isHost && managed.state.players.length > 0) {
      managed.state.players[0].isHost = true;
      managed.state.players[0].isReady = true;
      newHostId = managed.state.players[0].id;
    }

    this.io.to(code).emit('room:player-left', { playerId, newHostId });
    this.io.to(code).emit('room:state', managed.state);
  }

  private beginMatch(managed: ManagedRoom): void {
    const now = Date.now();
    const count = managed.state.players.length;
    const monster = createMonsterForWave(0, count, now);
    const teamMaxHp = calculateTeamMaxHp('coop', count);

    managed.state.phase = 'playing';
    managed.state.waveIndex = 0;
    managed.state.monster = monster;
    managed.state.teamMaxHp = teamMaxHp;
    managed.state.teamHp = teamMaxHp;
    managed.state.prompts = getPromptsForDifficulty(monster.difficulty);
    managed.state.startedAt = now;
    managed.state.endedAt = null;

    for (const p of managed.state.players) {
      p.promptIndex = 0;
      p.cursorIndex = 0;
      p.totalTypedChars = 0;
      p.correctChars = 0;
      p.incorrectChars = 0;
      p.combo = 0;
      p.maxCombo = 0;
      p.totalDamage = 0;
      p.wpm = 0;
      p.accuracy = 100;
    }

    this.io.to(managed.state.code).emit('room:state', managed.state);
    this.startMonsterAttackLoop(managed);
  }

  private startMonsterAttackLoop(managed: ManagedRoom): void {
    if (managed.playerTimers.attack) {
      clearInterval(managed.playerTimers.attack);
    }

    managed.playerTimers.attack = setInterval(() => {
      if (managed.state.phase !== 'playing') return;
      const now = Date.now();
      const { monster } = managed.state;
      if (now - monster.lastAttackAt < monster.attackIntervalMs) return;

      monster.lastAttackAt = now;
      const result = applyMonsterAttack(managed.state.teamHp, monster.attackDamage);
      managed.state.teamHp = result.teamHp;

      this.io.to(managed.state.code).emit('game:monster-attack', {
        damage: monster.attackDamage,
        teamHp: result.teamHp,
        teamMaxHp: managed.state.teamMaxHp,
        timestamp: now,
      });

      if (result.defeated) {
        this.endGame(managed, 'defeat');
      } else {
        this.io.to(managed.state.code).emit('room:state', managed.state);
      }
    }, 250);
  }

  private handleWaveDefeated(managed: ManagedRoom): void {
    if (managed.playerTimers.attack) {
      clearInterval(managed.playerTimers.attack);
      managed.playerTimers.attack = undefined;
    }

    const code = managed.state.code;
    const isFinalWave = managed.state.waveIndex >= managed.state.totalWaves - 1;

    if (isFinalWave) {
      this.endGame(managed, 'victory');
      return;
    }

    this.io.to(code).emit('room:state', managed.state);
    this.io.to(code).emit('game:wave-cleared', {
      waveIndex: managed.state.waveIndex,
      totalWaves: managed.state.totalWaves,
      room: managed.state,
    });

    managed.playerTimers.waveTransition = setTimeout(() => {
      if (!this.rooms.has(code)) return;
      const nextWave = managed.state.waveIndex + 1;
      const count = Math.max(1, managed.state.players.length);
      const nextMonster = createMonsterForWave(nextWave, count, Date.now());

      managed.state.waveIndex = nextWave;
      managed.state.monster = nextMonster;
      managed.state.prompts = getPromptsForDifficulty(nextMonster.difficulty);
      managed.state.teamHp = Math.min(
        managed.state.teamMaxHp,
        managed.state.teamHp + Math.round(managed.state.teamMaxHp * 0.25),
      );

      for (const p of managed.state.players) {
        p.promptIndex = 0;
        p.cursorIndex = 0;
      }

      this.io.to(code).emit('room:state', managed.state);
      this.startMonsterAttackLoop(managed);
    }, 2500);
  }

  private endGame(
    managed: ManagedRoom,
    outcome: 'victory' | 'defeat',
  ): void {
    this.clearRoomTimers(managed);
    const now = Date.now();
    managed.state.phase = outcome;
    managed.state.endedAt = now;

    const durationMs = managed.state.startedAt
      ? Math.max(1000, now - managed.state.startedAt)
      : 1000;

    this.io.to(managed.state.code).emit('room:state', managed.state);
    this.io.to(managed.state.code).emit('game:over', {
      outcome,
      durationMs,
      scores: buildScoreboard(managed.state.players),
    });
  }

  private clearRoomTimers(managed: ManagedRoom): void {
    if (managed.playerTimers.countdown) {
      clearInterval(managed.playerTimers.countdown);
      managed.playerTimers.countdown = undefined;
    }
    if (managed.playerTimers.attack) {
      clearInterval(managed.playerTimers.attack);
      managed.playerTimers.attack = undefined;
    }
    if (managed.playerTimers.waveTransition) {
      clearTimeout(managed.playerTimers.waveTransition);
      managed.playerTimers.waveTransition = undefined;
    }
  }

  private makePlayer(
    id: string,
    name: string,
    isHost: boolean,
    color: string,
  ): PlayerState {
    return {
      id,
      name,
      isHost,
      isReady: isHost,
      isConnected: true,
      color,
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
    };
  }
}
