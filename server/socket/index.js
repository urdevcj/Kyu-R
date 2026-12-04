import { Server } from 'socket.io';
import { Redis } from 'ioredis';
import { createAdapter } from '@socket.io/redis-adapter';
import { registerRoomSocketCleanup } from './roomSocketCleanup.js';
import admin, { getAuth } from '../config/firebase.js';
import { getAppCheck } from 'firebase-admin/app-check';
import { registerHandlers } from './rooms.js';
import { recoverActiveGames } from '../services/game.service.js';
import supabase from '../config/supabase.js';
import { consumeRateLimit, claimSocketSlot, releaseSocketSlot, renewConnectionLeases } from '../utils/distributedRateLimit.js';

let ioInstance = null;
let socketRedisClients = [];

async function connectSocketRedis() {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    console.warn('[socket-redis] REDIS_URL is not configured; using the in-memory adapter. Cross-instance Socket.IO communication is disabled.');
    return null;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(redisUrl);
  } catch {
    throw new Error('REDIS_URL must be a valid Redis TCP connection URL.');
  }

  if (!['redis:', 'rediss:'].includes(parsedUrl.protocol)) {
    throw new Error('REDIS_URL must use redis:// or rediss://.');
  }

  const clientOptions = {
    lazyConnect: true,
    maxRetriesPerRequest: null,
    connectTimeout: 10_000,
    keepAlive: 10_000,
    retryStrategy(times) {
      return Math.min(times * 250, 2_000);
    },
  };

  const pubClient = new Redis(redisUrl, clientOptions);
  const subClient = pubClient.duplicate();

  for (const [name, client] of [['publisher', pubClient], ['subscriber', subClient]]) {
    client.on('error', (error) => {
      console.error(`[socket-redis:${name}] Connection error:`, error?.message ?? error);
    });
    client.on('reconnecting', (delay) => {
      console.warn(`[socket-redis:${name}] Reconnecting in ${delay}ms.`);
    });
  }

  try {
    await Promise.all([pubClient.connect(), subClient.connect()]);
  } catch (error) {
    pubClient.disconnect();
    subClient.disconnect();
    throw new Error(`Could not connect the Socket.IO Redis adapter: ${error?.message ?? error}`);
  }

  socketRedisClients = [pubClient, subClient];
  console.info('[socket-redis] Publisher and subscriber connections are ready.');
  return { pubClient, subClient };
}

export async function closeSocketRedisClients() {
  const clients = socketRedisClients;
  socketRedisClients = [];

  await Promise.allSettled(clients.map(async (client) => {
    if (client.status === 'end') return;
    try {
      await client.quit();
    } catch {
      client.disconnect();
    }
  }));
}
const MAX_DEVICES_PER_USER = 1;
const MAX_SOCKET_EVENTS_PER_WINDOW = 60;
const SOCKET_EVENT_WINDOW_MS = 10_000;

export async function disconnectUserSockets(userId, payload = {}) {
  if (!ioInstance) return;
  const sockets = await ioInstance.in(`user:${userId}`).fetchSockets();
  for (const socket of sockets) {
    if ((socket.data?.userId ?? socket.userId) !== userId) continue;
    socket.emit('account:terminated', payload);
    await new Promise((resolve) => setTimeout(resolve, 150));
    socket.disconnect(true);
  }
}

export async function initSocket(server) {
  const redisClients = await connectSocketRedis();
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
    maxHttpBufferSize: 64 * 1024,
    perMessageDeflate: false,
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

  if (redisClients) {
    io.adapter(createAdapter(redisClients.pubClient, redisClients.subClient, {
      requestsTimeout: 5_000,
      publishOnSpecificResponseChannel: true,
    }));
    io.clusterRedisAdapterEnabled = true;
    console.info('[socket-redis] Socket.IO Redis adapter enabled.');
  } else {
    io.clusterRedisAdapterEnabled = false;
  }

  registerRoomSocketCleanup(io);
  ioInstance = io;

  // Supabase realtime relays for non-gameplay app data are intentionally disabled.

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    const forwardedFor = socket.handshake.headers['x-forwarded-for'];
    const clientIp = typeof forwardedFor === 'string'
      ? forwardedFor.split(',').at(-1).trim()
      : socket.handshake.address || 'unknown';

    try {
      const connectionRate = await consumeRateLimit(`socket:connect:ip:${clientIp}`, 120, 60);
      if (!connectionRate.allowed) {
        const error = new Error('Too many connection attempts. Please wait before reconnecting.');
        error.data = { code: 'SOCKET_RATE_LIMITED', retryAfter: connectionRate.retryAfter };
        return next(error);
      }
    } catch (error) {
      console.error('[security] Socket connection limiter unavailable:', error?.message ?? error);
      return next(new Error('Real-time service is temporarily unavailable. Please try again shortly.'));
    }

    if (!token) {
      return next(new Error('Authentication token is required.'));
    }

    if (process.env.ENFORCE_FIREBASE_APP_CHECK === 'true') {
      const appCheckToken = socket.handshake.auth?.appCheckToken;
      if (!appCheckToken) {
        return next(new Error('A valid app verification token is required.'));
      }
      try {
        await getAppCheck(admin).verifyToken(appCheckToken);
      } catch (error) {
        console.warn('[security] Socket App Check verification failed.', {
          code: error?.code ?? 'unknown',
        });
        return next(new Error('This app session could not be verified.'));
      }
    }

    try {
      const decoded = await getAuth(admin).verifyIdToken(token, true);
      if (decoded.email && decoded.email_verified !== true) {
        return next(new Error('Please verify your email address before using Kyu-R.'));
      }
      const suppliedDeviceId = socket.handshake.auth?.deviceId;
      const deviceId = typeof suppliedDeviceId === 'string' && /^[a-f0-9-]{32,36}$/i.test(suppliedDeviceId)
        ? suppliedDeviceId
        : `legacy:${socket.id}`;
      socket.user = decoded;
      socket.userId = decoded.uid;
      socket.deviceId = deviceId;
      socket.data.userId = decoded.uid;
      socket.data.deviceId = deviceId;
      return next();
    } catch (error) {
      const code = error?.code ?? error?.errorInfo?.code ?? error?.cause?.code;
      const message = error?.message ?? error?.errorInfo?.message ?? 'No error message provided.';
      const authError = new Error('Invalid or expired token.');
      authError.data = {
        code: typeof code === 'string' ? code : 'auth/unknown',
      };

      console.error('[socket] Firebase ID token verification failed:', {
        name: error?.name ?? 'UnknownError',
        code: authError.data.code,
        message,
        httpErrorCode: error?.httpErrorCode ?? error?.cause?.httpErrorCode ?? null,
        causeCode: error?.cause?.code ?? null,
      });

      return next(authError);
    }
  });

  recoverActiveGames(io).catch((error) => {
    console.error('[game-recovery] Startup recovery failed:', error);
  });

  const commentTyping = new Map();
  const broadcastCommentTypingCount = (announcementId) => {
    const users = commentTyping.get(announcementId);
    const activeUserIds = users ? [...users.keys()] : [];
    for (const recipient of io.sockets.sockets.values()) {
      recipient.emit('announcements:commenting:changed', {
        announcementId,
        count: Math.max(0, activeUserIds.length - (activeUserIds.includes(recipient.userId) ? 1 : 0)),
      });
    }
  };
  const stopCommentTyping = (announcementId, userId, socketId) => {
    const users = commentTyping.get(announcementId);
    const sockets = users?.get(userId);
    const timeout = sockets?.get(socketId);
    if (timeout) clearTimeout(timeout);
    sockets?.delete(socketId);
    if (sockets?.size === 0) users.delete(userId);
    if (users?.size === 0) commentTyping.delete(announcementId);
    broadcastCommentTypingCount(announcementId);
  };

  io.on('connection', async (socket) => {
    let eventWindowStartedAt = Date.now();
    let eventCount = 0;
    socket.use((packet, next) => {
      const now = Date.now();
      if (now - eventWindowStartedAt >= SOCKET_EVENT_WINDOW_MS) {
        eventWindowStartedAt = now;
        eventCount = 0;
      }

      eventCount += 1;
      if (eventCount > MAX_SOCKET_EVENTS_PER_WINDOW) {
        socket.emit('security:rate_limited', {
          message: 'Too many real-time actions. Please slow down.',
        });
        return next(new Error('Socket event rate limit exceeded.'));
      }

      next();
    });

    try {
      const claimed = await claimSocketSlot(socket.userId, socket.deviceId, socket.id, MAX_DEVICES_PER_USER);
      if (!claimed) {
        socket.emit('security:connection_limit', {
          message: 'This account is already active on another device. Sign out there or wait for its session to expire before trying again.',
        });
        socket.disconnect(true);
        return;
      }
    } catch (error) {
      console.error('[security] Could not reserve a Socket.IO connection slot:', error?.message ?? error);
      socket.disconnect(true);
      return;
    }

    if (!socket.connected) {
      releaseSocketSlot(socket.userId, socket.deviceId, socket.id).catch(() => {});
      return;
    }

    const socketSlotRenewal = setInterval(() => {
      renewConnectionLeases(
        socket.userId,
        socket.deviceId,
        socket.id,
        socket.gameplayRoomCode ?? '',
        socket.roomCode ?? ''
      ).then(({ socketRenewed, gameplayRenewed, roomMembershipRenewed }) => {
        if (!socketRenewed) {
          socket.emit('security:connection_lease_lost', {
            message: 'Your device session could not be verified. Please reconnect.',
          });
          socket.disconnect(true);
          return;
        }
        if (!gameplayRenewed) {
          socket.emit('security:gameplay_device_lock_lost', {
            message: 'Your active game session could not be verified. Reconnect using the device that started this game.',
          });
          socket.disconnect(true);
          return;
        }
        if (!roomMembershipRenewed) {
          socket.emit('room:error', {
            message: 'Your room membership could not be verified. Rejoin the room to continue.',
            code: 'ROOM_MEMBERSHIP_LOST',
          });
          socket.disconnect(true);
        }
      }).catch((error) => {
        console.error('[security] Could not renew a Socket.IO or gameplay lease:', error?.message ?? error);
        socket.disconnect(true);
      });
    }, 60_000);
    socketSlotRenewal.unref?.();

    socket.join(`user:${socket.userId}`);
    const typingAnnouncementIds = new Set();
    socket.on('announcements:commenting', (payload = {}) => {
      const announcementId = typeof payload.announcementId === 'string' ? payload.announcementId.trim() : '';
      if (!announcementId || announcementId.length > 128) return;
      if (payload.typing !== true) {
        typingAnnouncementIds.delete(announcementId);
        stopCommentTyping(announcementId, socket.userId, socket.id);
        return;
      }

      if (!typingAnnouncementIds.has(announcementId) && typingAnnouncementIds.size >= 3) {
        socket.emit('security:rate_limited', {
          message: 'You are already sending typing status for several discussions.',
        });
        return;
      }
      typingAnnouncementIds.add(announcementId);

      let users = commentTyping.get(announcementId);
      if (!users) {
        users = new Map();
        commentTyping.set(announcementId, users);
      }
      let sockets = users.get(socket.userId);
      if (!sockets) {
        sockets = new Map();
        users.set(socket.userId, sockets);
      }
      const previousTimeout = sockets.get(socket.id);
      if (previousTimeout) clearTimeout(previousTimeout);
      sockets.set(socket.id, setTimeout(() => {
        typingAnnouncementIds.delete(announcementId);
        stopCommentTyping(announcementId, socket.userId, socket.id);
      }, 6000));
      broadcastCommentTypingCount(announcementId);
    });

    socket.on('disconnect', () => {
      clearInterval(socketSlotRenewal);
      releaseSocketSlot(socket.userId, socket.deviceId, socket.id).catch((error) => {
        console.error('[security] Could not release a Socket.IO connection slot:', error?.message ?? error);
      });

      for (const [announcementId, users] of commentTyping) {
        if (users.get(socket.userId)?.has(socket.id)) {
          stopCommentTyping(announcementId, socket.userId, socket.id);
        }
      }
      typingAnnouncementIds.clear();
    });

    registerHandlers(socket, io);
  });

  return io;
}
