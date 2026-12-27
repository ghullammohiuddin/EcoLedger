import type { Server as HttpServer } from 'http';
import { env } from '../config/env';
import { Server } from 'socket.io';

let io: Server | null = null;

export function initSocketServer(httpServer: HttpServer): Server {
  if (!io) {
    io = new Server(httpServer, {
      cors: {
        origin: env.FRONTEND_URL,
        credentials: true,
      },
    });
  }
  return io;
}

export function getSocketServer(): Server {
  if (!io) {
    throw new Error('Socket.IO server is not initialized');
  }
  return io;
}
