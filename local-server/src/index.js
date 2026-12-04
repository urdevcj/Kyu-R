import 'dotenv/config';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Server } from 'socket.io';
import { verifyFirebaseIdToken } from './auth.js';
import { verifyQuizPackage, verifyLanJoinTicket } from './quiz-package.js';
import { RoomManager } from './room-manager.js';
import { ResultUploader } from './result-uploader.js';
import { RoomStateStore } from './room-state-store.js';

if (!process.env.KYU_R_API_URL) throw new Error('KYU_R_API_URL is required.');
if (!/^[a-f0-9]{64}$/i.test(process.env.KYU_R_LAN_SERVER_SECRET ?? '')) {
  throw new Error('KYU_R_LAN_SERVER_SECRET must be a 32-byte hexadecimal secret shared with the cloud API.');
}
if (!process.env.KYU_R_QUIZ_PACKAGE_PUBLIC_KEY) throw new Error('KYU_R_QUIZ_PACKAGE_PUBLIC_KEY is required.');


const host = process.env.KYU_R_LAN_HOST ?? '0.0.0.0';
const port = Number(process.env.KYU_R_LAN_PORT ?? 4174);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('KYU_R_LAN_PORT must be a valid TCP port.');

const allowedOrigins = new Set((process.env.KYU_R_LAN_ALLOWED_ORIGINS ?? '')
  .split(',').map(value => value.trim()).filter(Boolean));
const rooms = new RoomManager();
const apiUrl = process.env.KYU_R_API_URL.replace(/\/$/, '');
const CONFIG_REFRESH_MS = 30_000;
const configCacheFile = process.env.KYU_R_LAN_CONFIG_FILE ?? './data/server-config.json';
let configRefreshTimer = null;

function loadCachedServerConfig() {
  try {
    const cached = JSON.parse(readFileSync(configCacheFile, 'utf8'));
    rooms.setConfig(cached);
    console.info('[lan-config] Loaded the last valid cached Developer settings.');
  } catch (error) {
    if (error?.code !== 'ENOENT') console.warn('[lan-config] Cached settings were invalid; using safe defaults:', error?.message ?? error);
  }
}

function cacheServerConfig(config) {
  mkdirSync(dirname(configCacheFile), { recursive: true });
  writeFileSync(configCacheFile, JSON.stringify(config), { mode: 0o600 });
}

async function refreshServerConfig() {
  const response = await fetch(`${apiUrl}/api/lan/config`, {
    headers: { 'x-kyu-r-lan-server-key': process.env.KYU_R_LAN_SERVER_SECRET },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Cloud LAN configuration request failed (${response.status}).`);
  const config = await response.json();
  const applied = rooms.setConfig(config);
  cacheServerConfig(applied);
  console.info('[lan-config] Applied Developer settings:', applied);
  return config;
}

const userSockets = new Map();
const roomStore = new RoomStateStore(process.env.KYU_R_LAN_STATE_FILE ?? './data/rooms.json');
const uploader = new ResultUploader({
  apiUrl: process.env.KYU_R_API_URL,
  serverSecret: process.env.KYU_R_LAN_SERVER_SECRET,
  directory: process.env.KYU_R_LAN_RESULT_DIR ?? './data/pending-results',
});
rooms.on('question-expired', payload => {
  io.to(payload.code).emit('game:question-expired', {
    questionId: payload.questionId,
    index: payload.index,
    unansweredUserIds: payload.unansweredUserIds,
  });
});
rooms.on('answer-count', payload => {
  io.to(payload.code).emit('game:answer-count', {
    questionId: payload.questionId,
    answeredCount: payload.answeredCount,
    playerCount: payload.playerCount,
  });
});
rooms.on('player-left', ({ code, userId, room }) => {
  if (room) io.to(code).emit('room:state', room);
  else io.to(code).emit('room:closed', { code, userId });
});
rooms.on('question', payload => {
  if (payload.userId) {
    io.to(`user:${payload.userId}`).emit('game:question', payload);
    return;
  }
  const room = rooms.getRoom(payload.code);
  for (const player of room?.players ?? []) io.to(`user:${player.userId}`).emit('game:question', payload);
});
rooms.on('player-finished', payload => {
  io.to(`user:${payload.userId}`).emit('normal:player-finished', { waitingForOthers: true });
});
rooms.on('finished', results => {
  if (!results) return;
  io.to(results.code).emit('game:finished', results);
  uploader.persist(results).then(async () => {
    const saved = await uploader.flushPending();
    const persisted = saved.some(result => result.resultId === results.resultId);
    io.to(results.code).emit(persisted ? 'game:results-persisted' : 'game:results-pending', { resultId: results.resultId });
  }).catch(error => {
    console.error('[lan-results] Could not queue or upload a completed result:', error?.message ?? error);
    io.to(results.code).emit('game:results-pending', { resultId: results.resultId });
  });
});
const handleHttpRequest = (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ok: true, service: 'kyu-r-lan-server', protocolVersion: 1 }));
    return;
  }
  res.writeHead(404);
  res.end();
};
const tlsCertPath = process.env.KYU_R_LAN_TLS_CERT_FILE;
const tlsKeyPath = process.env.KYU_R_LAN_TLS_KEY_FILE;
if (Boolean(tlsCertPath) !== Boolean(tlsKeyPath)) throw new Error('Configure both KYU_R_LAN_TLS_CERT_FILE and KYU_R_LAN_TLS_KEY_FILE, or neither.');
let persistenceTimer = null;
let persistenceChain = Promise.resolve();
let isShuttingDown = false;

function persistRoomState() {
  const snapshot = rooms.exportSnapshot();
  persistenceChain = persistenceChain.catch(() => {}).then(() => roomStore.save(snapshot));
  return persistenceChain;
}

function scheduleRoomPersistence() {
  if (persistenceTimer) clearTimeout(persistenceTimer);
  persistenceTimer = setTimeout(() => {
    persistenceTimer = null;
    persistRoomState().catch(error => console.error('[lan-state] Snapshot write failed:', error?.message ?? error));
  }, 200);
  persistenceTimer.unref?.();
}

for (const event of ['question', 'answer-count', 'question-expired', 'question-advanced', 'player-finished', 'player-left', 'finished']) {
  rooms.on(event, scheduleRoomPersistence);
}

const server = tlsCertPath
  ? createHttpsServer({ cert: readFileSync(tlsCertPath), key: readFileSync(tlsKeyPath) }, handleHttpRequest)
  : createHttpServer(handleHttpRequest);
const io = new Server(server, {
  maxHttpBufferSize: 2_100_000,
  perMessageDeflate: false,
  cors: {
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: false,
  },
});

loadCachedServerConfig();
try {
  await refreshServerConfig();
} catch (error) {
  console.warn('[lan-config] Could not fetch cloud settings; retaining the last valid/default configuration:', error?.message ?? error);
}
configRefreshTimer = setInterval(() => {
  refreshServerConfig().catch(error => {
    console.warn('[lan-config] Refresh failed; retaining the last valid configuration:', error?.message ?? error);
  });
}, CONFIG_REFRESH_MS);
configRefreshTimer.unref?.();

const persistedRoomState = await roomStore.load();
if (persistedRoomState) {
  const restoredCount = rooms.restoreSnapshot(persistedRoomState);
  console.info(`[lan-state] Restored ${restoredCount} room(s) from disk.`);
  scheduleRoomPersistence();
}

io.use(async (socket, next) => {
  try {
    const user = await verifyFirebaseIdToken(socket.handshake.auth?.token);
    socket.data.user = user;
    next();
  } catch {
    next(new Error('Authentication failed.'));
  }
});

io.on('connection', socket => {
  let eventWindowStartedAt = Date.now();
  let eventCount = 0;
  socket.use((packet, next) => {
    const now = Date.now();
    if (now - eventWindowStartedAt >= 10_000) {
      eventWindowStartedAt = now;
      eventCount = 0;
    }
    eventCount += 1;
    if (eventCount > 60) return next(new Error('Too many LAN actions. Please slow down.'));
    next();
  });
  const user = socket.data.user;
  socket.join(`user:${user.userId}`);
  uploader.flushPending().catch(error => {
    console.warn('[lan-results] Pending result retry failed:', error?.message ?? error);
  });
  const sockets = userSockets.get(user.userId) ?? new Set();
  sockets.add(socket.id);
  userSockets.set(user.userId, sockets);

  const reconnectingRoomCode = rooms.getUserRoom(user.userId);
  if (reconnectingRoomCode) {
    const existingRoom = rooms.getRoom(reconnectingRoomCode);
    const existingPlayer = existingRoom?.players.find(player => player.userId === user.userId);
    if (existingPlayer) {
      try {
        if (!existingPlayer.connected) rooms.reconnectUser(reconnectingRoomCode, user);
        socket.join(reconnectingRoomCode);
        socket.emit('room:state', rooms.getRoom(reconnectingRoomCode));
        socket.emit('game:resume', rooms.getResumeState(reconnectingRoomCode, user.userId));
        scheduleRoomPersistence();
        const restoredState = rooms.getRoom(reconnectingRoomCode);
        if (restoredState?.status === 'finished') socket.emit('game:finished', rooms.getResults(reconnectingRoomCode));
      } catch {}
    }
  }

  socket.on('room:create', async (payload = {}, ack = () => {}) => {
    let room;
    try {
      const apiUrl = process.env.KYU_R_API_URL?.endsWith('/') ? process.env.KYU_R_API_URL.slice(0, -1) : process.env.KYU_R_API_URL;
      const serverSecret = process.env.KYU_R_LAN_SERVER_SECRET;
      if (!apiUrl || !serverSecret) throw new Error('KYU_R_API_URL and KYU_R_LAN_SERVER_SECRET are required for cloud-authorized LAN rooms.');
      const packageResponse = await fetch(`${apiUrl}/api/lan/quiz-packages`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${socket.handshake.auth?.token}`,
          'x-firebase-appcheck': socket.handshake.auth?.appCheckToken,
          'x-kyu-r-lan-server-key': serverSecret,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          quizId: payload.quizId,
          mode: payload.mode,
          playerLimit: payload.playerLimit,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!packageResponse.ok) {
        const body = await packageResponse.json().catch(() => ({}));
        throw new Error(body.message ?? 'The cloud service rejected this quiz authorization.');
      }
      const grant = await packageResponse.json();
      const quiz = verifyQuizPackage(grant.quizPackage, user.userId);
      if (grant.grantId !== quiz.grantId) throw new Error('The cloud grant does not match the signed quiz package.');
      room = rooms.createRoom(user, quiz, { mode: quiz.mode });
      const response = await fetch(`${apiUrl}/api/lan/rooms/register`, {
        method: 'POST',
        headers: { authorization: `Bearer ${socket.handshake.auth?.token}`, 'x-firebase-appcheck': socket.handshake.auth?.appCheckToken, 'content-type': 'application/json' },
        body: JSON.stringify({ grantId: quiz.grantId, roomCode: room.code }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message ?? 'The cloud service rejected this room authorization.');
      }
      socket.join(room.code);
      scheduleRoomPersistence();
      ack({ ok: true, room });
      socket.emit('room:created', { ok: true, room });
      io.to(room.code).emit('room:state', room);
    } catch (error) {
      if (room) rooms.closeRoom(room.code);
      scheduleRoomPersistence();
      ack({ ok: false, error: error.message });
      socket.emit('room:created', { ok: false, error: error.message });
    }
  });

  socket.on('room:join', (payload = {}, ack = () => {}) => {
    try {
      const currentRoom = rooms.getRoom(payload.code);
      if (!currentRoom) throw new Error('Room is unavailable.');
      verifyLanJoinTicket(payload.joinTicket, user.userId, payload.code, currentRoom.grantId);
      const room = rooms.joinRoom(payload.code, user);
      socket.join(room.code);
      scheduleRoomPersistence();
      ack({ ok: true, room });
      socket.emit('room:joined', { ok: true, room });
      io.to(room.code).emit('room:state', room);
    } catch (error) {
      ack({ ok: false, error: error.message });
      socket.emit('room:joined', { ok: false, error: error.message });
    }
  });

  socket.on('room:start', (payload = {}, ack = () => {}) => {
    try {
      const room = rooms.startRoom(payload.code, user.userId);
      scheduleRoomPersistence();
      ack({ ok: true, room });
      io.to(room.code).emit('game:started', room);
    } catch (error) {
      ack({ ok: false, error: error.message });
    }
  });

  socket.on('answer:submit', (payload = {}, ack = () => {}) => {
    try {
      const result = rooms.submitAnswer(payload.code, user.userId, payload.questionId, payload.choiceId);
      scheduleRoomPersistence();
      ack({ ok: true, result });
      io.to(`user:${user.userId}`).emit('game:score', { questionId: result.questionId, score: result.score, correct: result.correct });
      io.to(payload.code).emit('game:leaderboard', rooms.getLeaderboard(payload.code));
    } catch (error) {
      ack({ ok: false, error: error.message });
      socket.emit('game:answer-rejected', { questionId: payload.questionId, message: error.message });
    }
  });

  socket.on('room:leave', (payload = {}, ack = () => {}) => {
    const room = rooms.leaveRoom(payload.code, user.userId);
    scheduleRoomPersistence();
    io.in(`user:${user.userId}`).socketsLeave(String(payload.code));
    ack({ ok: true, room });
    if (room) io.to(String(payload.code)).emit('room:state', room);
    else io.to(String(payload.code)).emit('room:player-left', { userId: user.userId });
  });

  socket.on('disconnect', () => {
    const activeSockets = userSockets.get(user.userId);
    activeSockets?.delete(socket.id);
    if (activeSockets?.size) return;
    userSockets.delete(user.userId);
    if (isShuttingDown) return;
    const room = rooms.disconnectUser(user.userId);
    scheduleRoomPersistence();
    if (room) io.to(room.code).emit('room:state', room);
  });
});

const retryInterval = setInterval(() => {
  uploader.flushPending().then(saved => {
    for (const result of saved) io.to(result.code).emit('game:results-persisted', { resultId: result.resultId });
  }).catch(error => console.warn('[lan-results] Background retry failed:', error?.message ?? error));
}, 15_000);
retryInterval.unref?.();

uploader.flushPending().then(saved => {
  if (saved.length) console.info(`[lan-results] Uploaded ${saved.length} pending result(s) from the previous process.`);
}).catch(error => console.warn('[lan-results] Startup upload retry failed:', error?.message ?? error));

const shutdown = async () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  clearInterval(retryInterval);
  if (configRefreshTimer) clearInterval(configRefreshTimer);
  if (persistenceTimer) clearTimeout(persistenceTimer);
  try {
    await persistRoomState();
  } catch (error) {
    console.error('[lan-state] Final room snapshot failed:', error?.message ?? error);
  }
  io.close(() => process.exit(0));
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.listen(port, host, () => {
  console.log(`Kyu-R LAN server listening on ${host}:${port}`);
});
