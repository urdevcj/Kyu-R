import { Server } from 'socket.io';
import admin, { getAuth } from '../config/firebase.js';
import { registerHandlers } from './rooms.js';
import { recoverActiveGames } from '../services/game.service.js';
import supabase from '../config/supabase.js';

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

  const quizRealtimeChannel = supabase.channel('kyu-r-quiz-events');
  const relayQuizChange = async (table, payload) => {
    const row = { ...(payload.old ?? {}), ...(payload.new ?? {}) };
    let quizId = row.id;

    if (table === 'questions') {
      quizId = row.quiz_id;
    } else if (table === 'quiz_languages') {
      quizId = row.quiz_id;
    } else if (table === 'answer_choices') {
      const questionId = row.question_id;
      if (!questionId) return;
      const { data: question, error } = await supabase
        .from('questions')
        .select('quiz_id')
        .eq('id', questionId)
        .maybeSingle();

      if (error) {
        console.error('[quizzes] Could not resolve answer-choice change:', error.message);
        return;
      }
      quizId = question?.quiz_id;
    }

    if (!quizId) return;
    io.emit('quizzes:changed', {
      quizId: String(quizId),
      table,
      event: payload.eventType,
    });
  };

  for (const table of ['quizzes', 'questions', 'answer_choices', 'quiz_languages']) {
    quizRealtimeChannel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      (payload) => relayQuizChange(table, payload)
    );
  }

  quizRealtimeChannel.subscribe((status, error) => {
    if (status === 'SUBSCRIBED') {
      console.info('[quizzes] Quiz content realtime subscription active.');
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      console.error('[quizzes] Quiz content realtime subscription unavailable:', error?.message ?? status);
    }
  });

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
      }
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        console.info('[notifications] Realtime subscription active.');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('[notifications] Realtime subscription unavailable:', error?.message ?? status);
      }
    });

  supabase
    .channel('kyu-r-announcement-comment-events')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'announcement_comments' },
      (payload) => {
        const comment = { ...(payload.old ?? {}), ...(payload.new ?? {}) };
        if (!comment?.announcement_id) return;
        io.emit('announcements:comments:changed', {
          announcementId: comment.announcement_id,
          event: payload.eventType,
          parentCommentId: comment.parent_comment_id ?? null,
          deletedAt: comment.deleted_at ?? null,
        });
      }
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        console.info('[announcements] Comment realtime subscription active.');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('[announcements] Comment realtime subscription unavailable:', error?.message ?? status);
      }
    });

  supabase
    .channel('kyu-r-announcement-comment-heart-events')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'announcement_comment_hearts' },
      async (payload) => {
        const heart = { ...(payload.old ?? {}), ...(payload.new ?? {}) };
        const commentId = heart?.comment_id;
        if (!commentId) return;

        const { data: comment, error } = await supabase
          .from('announcement_comments')
          .select('announcement_id')
          .eq('id', commentId)
          .maybeSingle();

        if (error) {
          console.error('[announcements] Could not resolve comment reaction event:', error.message);
          return;
        }
        if (!comment?.announcement_id) return;

        io.emit('announcements:comments:changed', {
          announcementId: comment.announcement_id,
          commentId,
          event: `HEART_${payload.eventType}`,
        });
      }
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        console.info('[announcements] Comment reaction realtime subscription active.');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('[announcements] Comment reaction realtime subscription unavailable:', error?.message ?? status);
      }
    });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication token is required.'));
    }

    try {
      const decoded = await getAuth(admin).verifyIdToken(token, true);
      if (decoded.email && decoded.email_verified !== true) {
        return next(new Error('Please verify your email address before using Kyu-R.'));
      }
      socket.user = decoded;
      socket.userId = decoded.uid;
      socket.data.userId = decoded.uid;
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

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    socket.on('announcements:commenting', (payload = {}) => {
      const announcementId = typeof payload.announcementId === 'string' ? payload.announcementId.trim() : '';
      if (!announcementId || announcementId.length > 128) return;
      if (payload.typing !== true) {
        stopCommentTyping(announcementId, socket.userId, socket.id);
        return;
      }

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
        stopCommentTyping(announcementId, socket.userId, socket.id);
      }, 6000));
      broadcastCommentTypingCount(announcementId);
    });

    socket.on('disconnect', () => {
      for (const [announcementId, users] of commentTyping) {
        if (users.get(socket.userId)?.has(socket.id)) {
          stopCommentTyping(announcementId, socket.userId, socket.id);
        }
      }
    });

    registerHandlers(socket, io);
  });

  return io;
}
