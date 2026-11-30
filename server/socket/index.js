import { Server } from 'socket.io';
import admin from '../config/firebase.js';
import { registerHandlers } from './rooms.js';
import { recoverActiveGames } from '../services/game.service.js';
import supabase from '../config/supabase.js';
import { sendReplyPushNotification } from '../services/notification.service.js';

let ioInstance = null;

export async function disconnectUserSockets(userId, payload = {}) {
  if (!ioInstance) return;
  const sockets = await ioInstance.fetchSockets();
  for (const socket of sockets) {
    if ((socket.data?.userId ?? socket.userId) !== userId) continue;
    socket.emit('account:terminated', payload);
    await new Promise((resolve) => setTimeout(resolve, 150));
    socket.disconnect(true);
  }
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

  supabase
    .channel('kyu-r-notification-events')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'notifications' },
      (payload) => {
        const notification = payload.new ?? payload.old;
        const recipientId = notification?.recipient_user_id;
        if (!recipientId) return;
        io.to(`user:${recipientId}`).emit('notifications:changed', {
          event: payload.eventType,
        });
        if (payload.eventType === 'INSERT' && notification.type === 'reply') {
          sendReplyPushNotification(notification).catch((error) => {
            console.error('[notifications] Could not dispatch reply push:', error?.message ?? error);
          });
        }
      }
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        console.info('[notifications] Realtime subscription active.');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('[notifications] Realtime subscription unavailable:', error?.message ?? status);
      }
    });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication token is required.'));
    }

    try {
      const decoded = await admin.auth().verifyIdToken(token, true);
      if (decoded.email && decoded.email_verified !== true) {
        return next(new Error('Please verify your email address before using Kyu-R.'));
      }
      socket.user = decoded;
      socket.userId = decoded.uid;
      socket.data.userId = decoded.uid;
      return next();
    } catch {
      return next(new Error('Invalid or expired token.'));
    }
  });

  recoverActiveGames(io).catch((error) => {
    console.error('[game-recovery] Startup recovery failed:', error);
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    registerHandlers(socket, io);
  });

  return io;
}
