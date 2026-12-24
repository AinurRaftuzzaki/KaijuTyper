import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '@kaijutyper/shared';
import { RoomManager } from './roomManager.js';

const PORT = Number(process.env.PORT ?? 3001);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? '*';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'kaijutyper-server' });
});

const httpServer = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

const roomManager = new RoomManager(io);

io.on('connection', (socket) => {
  socket.on('room:create', (payload, callback) => {
    const res = roomManager.createRoom(socket.id, payload.playerName);
    if (res.ok && res.room) {
      socket.join(res.room.code);
    }
    callback(res);
  });

  socket.on('room:join', (payload, callback) => {
    const res = roomManager.joinRoom(
      socket.id,
      payload.roomCode,
      payload.playerName,
    );
    if (res.ok && res.room) {
      socket.join(res.room.code);
    }
    callback(res);
  });

  socket.on('room:reconnect', (payload, callback) => {
    const res = roomManager.reconnectRoom(
      socket.id,
      payload.roomCode,
      payload.playerId,
    );
    if (res.ok && res.room) {
      socket.join(res.room.code);
    }
    callback(res);
  });

  socket.on('room:toggle-ready', (roomCode) => {
    roomManager.toggleReady(socket.id, roomCode);
  });

  socket.on('game:start', (roomCode, callback) => {
    const res = roomManager.startGame(socket.id, roomCode);
    callback?.(res);
  });

  socket.on('typing:progress', (payload) => {
    const result = roomManager.handleTypingProgress(socket.id, payload);
    if (result.rejectedReason) {
      socket.emit('typing:rejected', { reason: result.rejectedReason });
    }
  });

  socket.on('room:leave', () => {
    roomManager.leaveRoom(socket.id, true);
  });

  socket.on('disconnect', () => {
    roomManager.leaveRoom(socket.id, false);
  });
});

httpServer.listen(PORT, () => {
  console.log(`[KaijuTyper Server] listening on http://localhost:${PORT}`);
});
