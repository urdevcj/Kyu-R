import { Server } from 'socket.io';
import admin from '../config/firebase.js';
import { registerHandlers } from './rooms.js';
import { recoverActiveGames } from '../services/game.service.js';
import { isDeviceSessionActive } from '../repositories/deviceSession.repository.js';

let ioInstance = null;

export async function disconnectUserSockets(userId) {
  if (!ioInstance) return;
  const sockets = await ioInstance.fetchSockets();
  for (const socket of sockets) {
    if ((socket.data?.userId ?? socket.userId) === userId) socket.disconnect(true);
  }
}

export async function disconnectDeviceSockets(userId, deviceId) {
  if (!ioInstance) return;
  const sockets = await ioInstance.fetchSockets();
  for (const socket of sockets) {
    if ((socket.data?.userId ?? socket.userId) === userId && (socket.data?.deviceId ?? socket.deviceId) === deviceId) {
      socket.emit('session:revoked', { reason: 'SESSION_REPLACED' });
      socket.disconnect(true);
    }
  }
}

export async function isDeviceConnected(userId, deviceId) {
  if (!ioInstance) return false;
  const sockets = await ioInstance.fetchSockets();
  return sockets.some((socket) => (socket.data?.userId ?? socket.userId) === userId && (socket.data?.deviceId ?? socket.deviceId) === deviceId);
}

export async function requestDeviceTakeover(userId, deviceId, payload) {
  if (!ioInstance) return false;
  const sockets = await ioInstance.fetchSockets();
  const targets = sockets.filter((socket) => (socket.data?.userId ?? socket.userId) === userId && (socket.data?.deviceId ?? socket.deviceId) === deviceId);
  for (const socket of targets) socket.emit(payload.type, payload);
  return targets.length > 0;
}

export function initSocket(server) {
  const allowedOrigins = [
    process.env.CLIENT_URL,
    process.env.CLIENT_ORIGIN,
    ...(process.env.CORS_ORIGINS || '').split(','),
    'http://localhost:3000',
  ].filter(Boolean).map((value) => {
    try {
      return new URL(value.trim()).origin;
    } catch {
      return null;
    }
  }).filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    },
  });

  ioInstance = io;

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    const deviceId = String(socket.handshake.auth?.deviceId ?? '').trim();

    if (!token || !deviceId) {
      return next(new Error('Authentication token and device session are required.'));
    }

    try {
      const decoded = await admin.auth().verifyIdToken(token, true);
      if (decoded.email && decoded.email_verified !== true) {
        return next(new Error('Please verify your email address before using Kyu-R.'));
      }
      if (!(await isDeviceSessionActive(decoded.uid, deviceId))) {
        return next(new Error('SESSION_REPLACED'));
      }
      socket.user = decoded;
      socket.userId = decoded.uid;
      socket.deviceId = deviceId;
      socket.data.userId = decoded.uid;
      socket.data.deviceId = deviceId;
      return next();
    } catch (error) {
      return next(new Error(error?.message === 'SESSION_REPLACED' ? 'SESSION_REPLACED' : 'Invalid or expired token.'));
    }
  });

  recoverActiveGames(io).catch((error) => {
    console.error('[game-recovery] Startup recovery failed:', error);
  });

  io.on('connection', (socket) => {
    registerHandlers(socket, io);
  });

  return io;
}
