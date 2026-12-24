import { io, type Socket } from 'socket.io-client';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '@kaijutyper/shared';

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';

export type TypedClientSocket = Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;

let socketInstance: TypedClientSocket | null = null;

export function getSocket(): TypedClientSocket {
  if (!socketInstance) {
    socketInstance = io(SERVER_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socketInstance;
}
