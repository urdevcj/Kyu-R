import supabase               from '../config/supabase.js';
import * as roomService       from './room.service.js';
import * as scoringService    from './scoring.service.js';
import * as resultService     from './result.service.js';
import { getStartTime, isExpired } from '../utils/timer.js';
import { AppError }           from '../middleware/errorHandler.js';
import { retryWrite }         from '../utils/retryWrite.js';
import { randomUUID }          from 'node:crypto';
import { RECONNECT_WINDOW_MS } from '../utils/constants.js';
import { claimGameplayLock, releaseGameplayLock } from '../utils/distributedRateLimit.js';

async function emitToRoomPlayer(roomCode, userId, event, payload, io) {
  const sockets = await io.in(roomCode).fetchSockets();
  const activeSocket = sockets.find(candidate => candidate.userId === userId);
  activeSocket?.emit(event, payload);
}

function logGameFailure(operation, error, metadata = {}) {
  console.error('[game-operation]', {
    operation,
    ...metadata,
    errorName: error?.name ?? 'Error',
    errorCode: error?.code ?? null,
  });
}

function scheduleOwnedRecoveryTimer(taskKey, delay, callback, metadata = {}) {
  const lockToken = randomUUID();
  const leaseMs = Math.max(30_000, delay + 30_000);

  const schedule = async (isFallback = false) => {
    let claimResult;
    try {
      claimResult = await roomService.claimRecoveryTimer(taskKey, lockToken, leaseMs);
    } catch (error) {
      logGameFailure('recovery_timer_claim', error, metadata);
      if (!isFallback) setTimeout(() => schedule(true), 5000);
      return;
    }

    if (claimResult === -1) return;
    if (claimResult !== 1) {
      if (!isFallback) {
        setTimeout(() => schedule(true), leaseMs + 1000);
      }
      return;
    }

    setTimeout(async () => {
      let completed = false;
      try {
        await callback();
        completed = true;
      } catch (error) {
        logGameFailure('recovery_timer_callback', error, metadata);
      } finally {
        try {
          if (completed) {
            await roomService.completeRecoveryTimer(taskKey, lockToken);
          } else {
            await roomService.releaseRecoveryTimer(taskKey, lockToken);
          }
        } catch (error) {
          logGameFailure('recovery_timer_release', error, metadata);
        }
      }
    }, isFallback ? 0 : delay);
  };

  schedule().catch(error => {
    logGameFailure('recovery_timer_schedule', error, metadata);
  });
}

export function scheduleNormalQuestionStart(roomCode, userId, questionIndex, io, attempt = 0) {
  const delays = [1000, 3000, 7000];
  const delay = delays[attempt];
  if (delay == null) {
    logGameFailure('normal_next_question_retries_exhausted', null, {
      roomCode,
      userId,
      questionIndex,
      attempts: delays.length,
    });
    io.in(roomCode).fetchSockets().then(sockets => {
      const playerSocket = sockets.find(candidate => candidate.userId === userId);
      playerSocket?.emit('room:error', {
        message: 'Your next question is taking longer than expected. We are still trying to resume the session.',
      });
    }).catch(error => {
      logGameFailure('normal_retry_failure_notification', error, {
        roomCode,
        userId,
        questionIndex,
      });
    });
    setTimeout(() => {
      sendNormalQuestion(roomCode, userId, questionIndex, io).catch(error => {
        logGameFailure('normal_next_question_recovery_retry', error, {
          roomCode,
          userId,
          questionIndex,
        });
        scheduleNormalQuestionStart(roomCode, userId, questionIndex, io);
      });
    }, 30_000);
    return;
  }

  setTimeout(() => {
    sendNormalQuestion(roomCode, userId, questionIndex, io).catch(error => {
      logGameFailure('normal_next_question_start', error, {
        roomCode,
        userId,
        questionIndex,
        attempt: attempt + 1,
      });
      scheduleNormalQuestionStart(roomCode, userId, questionIndex, io, attempt + 1);
    });
  }, delay);
}

function scheduleRushQuestionStart(roomCode, questionIndex, io, attempt = 0) {
  const delays = [1000, 3000, 7000];
  const delay = delays[attempt];
  if (delay == null) {
    logGameFailure('rush_next_question_retries_exhausted', null, {
      roomCode,
      questionIndex,
      attempts: delays.length,
    });
    io.to(roomCode).emit('game:error', {
      message: 'The next question is taking longer than expected. The server is still trying to resume the session.',
    });
    setTimeout(() => {
      startQuestion(roomCode, questionIndex, io).catch(error => {
        logGameFailure('rush_next_question_recovery_retry', error, { roomCode, questionIndex });
        scheduleRushQuestionStart(roomCode, questionIndex, io);
      });
    }, 30_000);
    return;
  }

  setTimeout(() => {
    startQuestion(roomCode, questionIndex, io).catch(error => {
      logGameFailure('rush_next_question_start', error, {
        roomCode,
        questionIndex,
        attempt: attempt + 1,
      });
      scheduleRushQuestionStart(roomCode, questionIndex, io, attempt + 1);
    });
  }, delay);
}

async function fetchAllSessionsByStatus(status) {
  const pageSize = 1000;
  const sessions = [];
  let lastId = null;

  while (true) {
    let query = supabase
      .from('game_sessions')
      .select('id, room_code, status, host_id')
      .eq('status', status)
      .order('id', { ascending: true })
      .limit(pageSize);

    if (lastId) query = query.gt('id', lastId);

    const { data, error } = await query;
    if (error) throw error;
    const page = data ?? [];
    sessions.push(...page);

    if (page.length < pageSize) break;
    lastId = page[page.length - 1].id;
  }

  return sessions;
}

async function finalizeNormalRoomIfComplete(roomCode, room, io) {
  if (room?.mode !== 'normal') return false;
  const players = Object.values(room.players ?? {});
  if (!players.length || !players.every(player => player.finishedAt != null)) return false;
  await endGame(roomCode, io);
  return true;
}

async function closeEmptyRoom(roomCode, io) {
  const closedRoom = await roomService.closeRoomIfEmpty(roomCode);
  if (!closedRoom) return false;

  io.to(roomCode).emit('room:closed', {
    message: 'The room was closed because all players left or disconnected.',
  });

  const roomSockets = await io.in(roomCode).fetchSockets();
  for (const roomSocket of roomSockets) {
    roomSocket.leave(roomCode);
    roomSocket.roomCode = null;
  }
  return true;
}

async function recoverDisconnectedPlayer(roomCode, userId, expectedSocketId, disconnectToken, io) {
  const room = await roomService.getRoomState(roomCode);
  if (room.status !== 'in_progress' && room.status !== 'waiting') return;
  const player = room.players?.[userId];
  if (
    !player ||
    player.isConnected === true ||
    player.isForfeited === true ||
    player.disconnectToken !== disconnectToken ||
    (expectedSocketId && player.socketId !== expectedSocketId)
  ) return;

  if (room.status === 'waiting') {
    if (userId === room.hostId) {
      const closed = await roomService.closeRoom(roomCode, userId, [], expectedSocketId, true);
      if (closed?.ok !== false) io.to(roomCode).emit('room:closed', {
        message: 'The room was closed because its host did not reconnect.',
      });
    } else {
      const removal = await roomService.removeRoomPlayer(roomCode, userId, expectedSocketId, '', '', true);
      if (removal.ok) {
        if (await closeEmptyRoom(roomCode, io)) return;
        io.to(roomCode).emit('room:player_left', { userId });
      }
    }
    return;
  }

  if (userId === room.hostId) {
    const transfer = await roomService.transferRoomHost(roomCode, userId, expectedSocketId, true);
    if (!transfer.ok) {
      if (transfer.reason === 'no_connected_players') {
        const forfeiture = await roomService.forfeitRoomPlayer(roomCode, userId, expectedSocketId, true);
        if (forfeiture.ok) {
          const finalized = await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
          if (!finalized) {
            await roomService.closeRoom(roomCode, userId, []);
            io.to(roomCode).emit('room:closed', {
              message: 'The game was closed because no connected players remained.',
            });
          }
        }
      }
      return;
    }

    const forfeiture = await roomService.forfeitRoomPlayer(roomCode, userId, expectedSocketId, true);
    if (forfeiture.ok) {
      await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
      io.to(roomCode).emit('room:player_left', { userId, forfeited: true });
      io.to(roomCode).emit('room:host_changed', { newHostId: transfer.newHostId });
    }
    return;
  }

  const forfeiture = await roomService.forfeitRoomPlayer(roomCode, userId, expectedSocketId, true);
  if (forfeiture.ok) {
    await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
    if (await closeEmptyRoom(roomCode, io)) return;
    io.to(roomCode).emit('room:player_left', { userId, forfeited: true });
  }
}

async function scheduleDisconnectedPlayerRecovery(roomCode, userId, player, io) {
  if (!player.disconnectToken) return false;
  let disconnectedAt = Number(player.disconnectedAt);
  if (!Number.isFinite(disconnectedAt)) {
    disconnectedAt = Date.now();
    await roomService.updateRoomPlayer(roomCode, userId, {
      disconnectedAt,
    }).catch(error => {
      logGameFailure('disconnect_timestamp_recovery', error, { roomCode, userId });
    });
  }

  const remaining = Math.max(0, disconnectedAt + RECONNECT_WINDOW_MS - Date.now());
  const taskKey = `disconnect:${roomCode}:${userId}:${player.disconnectToken}`;

  scheduleOwnedRecoveryTimer(taskKey, remaining, () =>
    recoverDisconnectedPlayer(roomCode, userId, player.socketId ?? '', player.disconnectToken, io),
  { roomCode, userId, operation: 'disconnect_recovery' });
  return true;
}

export async function recoverActiveGames(io) {
  const [activeSessions, waitingSessions, finishingSessions, completedSessions] = await Promise.all([
    fetchAllSessionsByStatus('in_progress'),
    fetchAllSessionsByStatus('waiting'),
    fetchAllSessionsByStatus('finishing'),
    fetchAllSessionsByStatus('completed'),
  ]);

  const sessionsByCode = new Map();
  for (const session of [...activeSessions, ...waitingSessions, ...finishingSessions, ...completedSessions]) {
    sessionsByCode.set(session.room_code, session);
  }

  for (const session of sessionsByCode.values()) {
    const roomCode = session.room_code;
    let room;

    try {
      room = await roomService.getRoomState(roomCode);
    } catch (error) {
      if (error.status === 404) {
        try {
          await roomService.abandonMissingRoom(roomCode, session.host_id);
        } catch (cleanupError) {
          console.error(`[game-recovery] Could not clean missing room ${roomCode}:`, cleanupError);
        }
      } else {
        console.error(`[game-recovery] Could not read room ${roomCode}:`, error);
      }
      continue;
    }

    if (session.status === 'completed' && room.status !== 'finishing') {
      try {
        await roomService.releaseRoomCapacity(roomCode, room);
        await roomService.deleteRoomState(roomCode);
      } catch (cleanupError) {
        console.error(`[game-recovery] Could not clean completed room ${roomCode}:`, cleanupError);
      }
      continue;
    }

    if (room.status === 'waiting') {
      const hostPlayer = room.players?.[room.hostId];
      const hostInGrace = hostPlayer && hostPlayer.isConnected !== true &&
        await scheduleDisconnectedPlayerRecovery(roomCode, room.hostId, hostPlayer, io);
      if ((!hostPlayer || hostPlayer.isConnected !== true) && !hostInGrace) {
        try {
          const closed = await roomService.closeRoom(
            roomCode,
            room.hostId,
            [],
            hostPlayer?.socketId ?? '',
            Boolean(hostPlayer)
          );
          if (closed?.ok !== false) {
            io.to(roomCode).emit('room:closed', {
              message: 'The room was closed because its host did not reconnect.',
            });
          }
        } catch (cleanupError) {
          console.error(`[game-recovery] Could not close orphaned waiting room ${roomCode}:`, cleanupError);
        }
        continue;
      }

      for (const [userId, player] of Object.entries(room.players ?? {})) {
        if (userId === room.hostId || player.isConnected === true) continue;
        if (await scheduleDisconnectedPlayerRecovery(roomCode, userId, player, io)) continue;
        try {
          const removal = await roomService.removeRoomPlayer(
            roomCode,
            userId,
            player.socketId ?? '',
            '',
            '',
            true
          );
          if (removal.ok) io.to(roomCode).emit('room:player_left', { userId });
        } catch (cleanupError) {
          console.error(`[game-recovery] Could not remove stale waiting player ${userId} from ${roomCode}:`, cleanupError);
        }
      }
      try {
        room = await roomService.getRoomState(roomCode);
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
    }

    if (room.status === 'in_progress') {
      const hostPlayer = room.players?.[room.hostId];
      const hostInGrace = hostPlayer && hostPlayer.isConnected !== true &&
        await scheduleDisconnectedPlayerRecovery(roomCode, room.hostId, hostPlayer, io);
      if ((!hostPlayer || hostPlayer.isConnected !== true) && !hostInGrace) {
        try {
          const transfer = await roomService.transferRoomHost(
            roomCode,
            room.hostId,
            hostPlayer?.socketId ?? '',
            Boolean(hostPlayer)
          );

          if (!transfer.ok && transfer.reason === 'no_connected_players') {
            if (hostPlayer) {
              const removal = await roomService.removeRoomPlayer(
                roomCode,
                room.hostId,
                hostPlayer.socketId ?? '',
                '',
                '',
                true
              );
              if (!removal.ok) {
                room = await roomService.getRoomState(roomCode);
              } else {
                await roomService.closeRoom(roomCode, room.hostId, []);
                io.to(roomCode).emit('room:closed', {
                  message: 'The game was closed because no connected players remained.',
                });
                continue;
              }
            } else {
              await roomService.closeRoom(roomCode, room.hostId, []);
              io.to(roomCode).emit('room:closed', {
                message: 'The game was closed because no connected players remained.',
              });
              continue;
            }
          } else if (transfer.reason === 'socket_changed') {
            room = await roomService.getRoomState(roomCode);
          } else if (transfer.ok) {
            if (hostPlayer) {
              const hostForfeiture = await roomService.forfeitRoomPlayer(
                roomCode,
                room.hostId,
                hostPlayer.socketId ?? '',
                true
              );
              if (hostForfeiture.ok) {
                io.to(roomCode).emit('room:player_left', {
                  userId: room.hostId,
                  forfeited: hostForfeiture.player?.isForfeited === true,
                });
              }
            }
            io.to(roomCode).emit('room:host_changed', { newHostId: transfer.newHostId });
            room = await roomService.getRoomState(roomCode);
          }
        } catch (cleanupError) {
          console.error(`[game-recovery] Could not recover disconnected host in ${roomCode}:`, cleanupError);
        }
        try {
          room = await roomService.getRoomState(roomCode);
        } catch (error) {
          if (error.status === 404) continue;
          throw error;
        }
      }

      for (const [userId, player] of Object.entries(room.players ?? {})) {
        if (userId === room.hostId || player.isConnected === true || player.isForfeited === true || player.leftAt != null) continue;
        if (await scheduleDisconnectedPlayerRecovery(roomCode, userId, player, io)) continue;
        try {
          const forfeiture = await roomService.forfeitRoomPlayer(
            roomCode,
            userId,
            player.socketId ?? '',
            true
          );
          if (forfeiture.ok) {
            io.to(roomCode).emit('room:player_left', {
              userId,
              forfeited: forfeiture.player?.isForfeited === true,
            });
          }
        } catch (cleanupError) {
          console.error(`[game-recovery] Could not forfeit disconnected player ${userId} in ${roomCode}:`, cleanupError);
        }
      }
      try {
        room = await roomService.getRoomState(roomCode);
      } catch (error) {
        if (error.status === 404) continue;
        throw error;
      }
    }

    if (room.status === 'in_progress' && session.status === 'waiting') {
      try {
        await roomService.markSessionStarted(roomCode, room.startedAt ?? Date.now());
      } catch (error) {
        console.error(`[game-recovery] Could not sync started session ${roomCode}:`, error);
        continue;
      }
    }

    if (room.status === 'finishing') {
      endGame(roomCode, io).catch(error => {
        console.error(`[game-recovery] Failed to finalize ${roomCode}:`, error);
      });
      continue;
    }

    if (room.status !== 'in_progress') continue;

    if (room.mode === 'normal') {
      const normalPlayers = Object.values(room.players ?? {});
      if (normalPlayers.length && normalPlayers.every(player => player.finishedAt != null)) {
        endGame(roomCode, io).catch(error => {
          console.error(`[game-recovery] Normal finalization failed for ${roomCode}:`, error);
        });
        continue;
      }

      for (const [userId, player] of Object.entries(room.players ?? {})) {
        if (player.finishedAt != null) continue;

        if (player.currentQuestionId && player.startTime != null && player.durationMs != null) {
          const remaining = Math.max(
            0,
            Number(player.startTime) + Number(player.durationMs) - Date.now()
          );
          const questionId = player.currentQuestionId;
          const startTime = player.startTime;
          scheduleOwnedRecoveryTimer(
            `normal:${roomCode}:${userId}:${questionId}:${startTime}`,
            remaining,
            () => expireNormalQuestion(roomCode, userId, questionId, startTime, io),
            { roomCode, userId, questionIndex: player.currentIndex ?? 0 }
          );
          continue;
        }

        let questionIds = player.questionIds;
        if (!Array.isArray(questionIds) || questionIds.length === 0) {
          questionIds = [...room.questionIds];
          for (let index = questionIds.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [questionIds[index], questionIds[randomIndex]] = [questionIds[randomIndex], questionIds[index]];
          }
          await roomService.updateRoomPlayer(roomCode, userId, {
            questionIds,
            currentIndex: 0,
          });
        }

        const nextIndex = Math.min(
          (player.answeredQuestions ?? []).length,
          questionIds.length
        );
        sendNormalQuestion(roomCode, userId, nextIndex, io).catch(error => {
          logGameFailure('normal_recovery_question_start', error, {
            roomCode,
            userId,
            questionIndex: nextIndex,
            attempt: 0,
          });
          scheduleNormalQuestionStart(roomCode, userId, nextIndex, io);
        });
      }
      continue;
    }

    const questionIndex = room.currentIndex ?? 0;
    if (questionIndex >= room.questionIds.length) {
      endGame(roomCode, io).catch(error => {
        console.error(`[game-recovery] Rush finalization failed for ${roomCode}:`, error);
      });
      continue;
    }

    if (room.startTime != null && room.durationMs != null) {
      const remaining = Math.max(
        0,
        Number(room.startTime) + Number(room.durationMs) - Date.now()
      );
      const startTime = room.startTime;
      scheduleOwnedRecoveryTimer(
        `rush:${roomCode}:${questionIndex}:${startTime}`,
        remaining,
        () => endQuestion(roomCode, questionIndex, startTime, io),
        { roomCode, questionIndex }
      );
    } else {
      startQuestion(roomCode, questionIndex, io).catch(error => {
        logGameFailure('rush_recovery_question_start', error, { roomCode, questionIndex });
        scheduleRushQuestionStart(roomCode, questionIndex, io);
      });
    }
  }
}

export async function startGame(roomCode, hostId, socketId, io) {
  const initialRoom = await roomService.getRoomState(roomCode);
  if (initialRoom.status !== 'waiting') throw new AppError('Game has already started.', 409);
  const claimedUsers = [];
  const playerSockets = [];

  try {
    for (const [userId, player] of Object.entries(initialRoom.players ?? {})) {
      const playerSocket = io.sockets.sockets.get(player.socketId);
      if (!playerSocket?.deviceId) {
        throw new AppError('A player connection could not be verified. Ask everyone to reconnect before starting.', 409);
      }
      const claimed = await claimGameplayLock(userId, playerSocket.deviceId, roomCode);
      if (!claimed) {
        throw new AppError('This account is already playing on another device. Return to the device currently holding the game session.', 409);
      }
      claimedUsers.push(userId);
      playerSockets.push(playerSocket);
    }
  } catch (error) {
    await Promise.allSettled(claimedUsers.map(userId => releaseGameplayLock(userId, roomCode)));
    throw error;
  }

  const startedAt = getStartTime();
  const startResult = await roomService.startRoomGame(roomCode, hostId, startedAt, socketId);

  if (!startResult.ok) {
    if (startResult.reason !== 'already_started') {
      await Promise.allSettled(claimedUsers.map(userId => releaseGameplayLock(userId, roomCode)));
    }
    if (startResult.reason === 'not_host') {
      throw new AppError('Only the host can start the game.', 403);
    }
    if (startResult.reason === 'insufficient_players') {
      throw new AppError('At least 2 connected players are required to start the game.', 422);
    }
    if (startResult.reason === 'no_players') {
      throw new AppError('Cannot start a game with no players.', 422);
    }
    if (startResult.reason === 'socket_changed') {
      throw new AppError('This room connection is no longer active.', 403);
    }
    throw new AppError('Game has already started.', 409);
  }

  const room = startResult.room;
  for (const playerSocket of playerSockets) playerSocket.gameplayRoomCode = roomCode;
  await roomService.markSessionStarted(roomCode, startedAt);
  io.to(roomCode).emit('game:starting', { roomCode });

  if (room.mode === 'normal') {
    await startNormalMode(roomCode, io);
    return;
  }

  await startQuestion(roomCode, 0, io);
}

export async function startNormalMode(roomCode, io) {
  const room = await roomService.getRoomState(roomCode);
  const userIds = Object.keys(room.players);

  for (const userId of userIds) {
    const current = await roomService.getRoomState(roomCode);
    const player = current.players[userId];
    if (!player) continue;

    const questionIds = [...current.questionIds];
    for (let index = questionIds.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [questionIds[index], questionIds[randomIndex]] = [questionIds[randomIndex], questionIds[index]];
    }

    await roomService.updateRoomPlayer(roomCode, userId, {
      questionIds,
      currentIndex: 0,
      currentQuestionId: null,
      startTime: null,
      durationMs: null,
    });

    await sendNormalQuestion(roomCode, userId, 0, io);
  }
}

export async function sendNormalQuestion(roomCode, userId, questionIndex, io) {
  const room = await roomService.getRoomState(roomCode);
  const player = room.players[userId];
  if (
    !player ||
    player.isForfeited ||
    player.finishedAt != null ||
    room.status !== 'in_progress'
  ) return;

  const questionIds = player.questionIds ?? room.questionIds;
  if (questionIndex >= questionIds.length) {
    await finishNormalPlayer(roomCode, userId, io);
    return;
  }

  const questionId = questionIds[questionIndex];
  if (player.answeredQuestions?.includes(questionId)) return;

  const { data: question, error } = await supabase
    .from('questions')
    .select('id, text, difficulty, answer_choices ( id, text, position )')
    .eq('id', questionId)
    .single();

  if (error) throw error;

  const startTime = getStartTime();
  const durationMs = 30_000;
  const updatedPlayer = {
    ...player,
    currentIndex: questionIndex,
    currentQuestionId: questionId,
    startTime,
    durationMs,
  };

  const questionUpdate = await roomService.updateRoomPlayer(roomCode, userId, {
    currentIndex: updatedPlayer.currentIndex,
    currentQuestionId: updatedPlayer.currentQuestionId,
    startTime: updatedPlayer.startTime,
    durationMs: updatedPlayer.durationMs,
  }, {
    rejectIfForfeited: true,
    rejectIfQuestionActive: true,
    rejectIfFinished: true,
  });
  if (!questionUpdate.ok) return;

  const sockets = await io.in(roomCode).fetchSockets();
  const playerSocket = sockets.find(candidate => candidate.userId === userId);
  playerSocket?.emit('normal:next_question', {
    question: {
      ...question,
      choices: question.answer_choices ?? [],
    },
    questionIndex,
    totalQuestions: questionIds.length,
    startTime,
    duration: durationMs / 1000,
  });

  setTimeout(() => expireNormalQuestion(roomCode, userId, questionId, startTime, io), durationMs);
}

async function expireNormalQuestion(roomCode, userId, questionId, startTime, io) {
  const room = await roomService.getRoomState(roomCode);
  const player = room.players[userId];

  if (
    room.status !== 'in_progress' ||
    !player ||
    player.isForfeited ||
    player.currentQuestionId !== questionId ||
    player.startTime !== startTime ||
    player.answeredQuestions?.includes(questionId)
  ) return;

  const nextIndex = (player.currentIndex ?? 0) + 1;
  const isLastQuestion = nextIndex >= (player.questionIds ?? room.questionIds).length;
  const updatedPlayer = {
    ...player,
    incorrectCount: (player.incorrectCount ?? 0) + 1,
    answeredQuestions: [...(player.answeredQuestions ?? []), questionId],
    currentQuestionId: null,
    finishedAt: isLastQuestion ? Date.now() : null,
  };

  const updateResult = await roomService.updateRoomPlayer(
    roomCode,
    userId,
    {
      incorrectCount: updatedPlayer.incorrectCount,
      answeredQuestions: updatedPlayer.answeredQuestions,
      answerResults: {
        ...(player.answerResults ?? {}),
        [questionId]: {
          isCorrect: false,
          points: 0,
          score: player.score ?? 0,
          timedOut: true,
        },
      },
      currentQuestionId: null,
      finishedAt: updatedPlayer.finishedAt,
    },
    {
      expectedQuestionId: questionId,
      expectedStartTime: startTime,
      rejectIfAnswered: true,
      rejectIfForfeited: true,
      rejectIfFinished: true,
    }
  );

  if (!updateResult.ok) return;
  const updatedRoom = updateResult.room;

  const sockets = await io.in(roomCode).fetchSockets();
  const playerSocket = sockets.find(candidate => candidate.userId === userId);
  playerSocket?.emit('normal:answer_result', {
    questionId,
    isCorrect: false,
    points: 0,
    score: updatedPlayer.score ?? 0,
    timedOut: true,
  });

  if (isLastQuestion) {
    const allFinished = Object.values(updatedRoom.players).every(candidate => candidate.finishedAt != null);
    if (allFinished) {
      setTimeout(() => endGame(roomCode, io).catch(() => {}), 1400);
    } else {
      setTimeout(() => {
        emitToRoomPlayer(
          roomCode,
          userId,
          'normal:player_finished',
          { waitingForOthers: true },
          io
        ).catch(error => {
          logGameFailure('normal_player_finished_notification', error, { roomCode, userId });
        });
      }, 1400);
    }
  } else {
    setTimeout(() => {
      sendNormalQuestion(roomCode, userId, nextIndex, io).catch(error => {
        logGameFailure('normal_next_question_start', error, {
          roomCode,
          userId,
          questionIndex: nextIndex,
          attempt: 0,
        });
        scheduleNormalQuestionStart(roomCode, userId, nextIndex, io);
      });
    }, 1400);
  }
}

async function finishNormalPlayer(roomCode, userId, io, knownRoom = null) {
  const room = knownRoom ?? await roomService.getRoomState(roomCode);
  const player = room.players[userId];
  if (!player) return;

  const updatedPlayer = player.finishedAt ? player : {
    ...player,
    currentQuestionId: null,
    finishedAt: Date.now(),
  };
  const updateResult = player.finishedAt
    ? { ok: true, room }
    : await roomService.updateRoomPlayer(roomCode, userId, {
        currentQuestionId: null,
        finishedAt: updatedPlayer.finishedAt,
      }, {
        rejectIfForfeited: true,
        rejectIfFinished: true,
      });
  if (!updateResult.ok) return;
  const updatedRoom = updateResult.room;

  const allFinished = Object.values(updatedRoom.players).every(candidate => candidate.finishedAt != null);
  if (allFinished) await endGame(roomCode, io);
}

export async function startQuestion(roomCode, questionIndex, io) {
  const room = await roomService.getRoomState(roomCode);
  if (room.status !== 'in_progress') return;

  if (questionIndex >= room.questionIds.length) {
    await endGame(roomCode, io);
    return;
  }

  const questionId = room.questionIds[questionIndex];

  const { data: question, error } = await supabase
    .from('questions')
    .select(`
      id,
      text,
      difficulty,
      answer_choices ( id, text, position )
    `)
    .eq('id', questionId)
    .single();

  if (error) throw error;

  const startTime    = getStartTime();
  const durationMs   = 30_000;

  const activation = await roomService.setActiveQuestion(roomCode, {
    currentIndex: questionIndex,
    startTime,
    durationMs,
  });
  if (!activation.ok) return;

  // is_correct is stripped before sending — clients never see the answer.
  io.to(roomCode).emit('game:question_start', {
    question: {
      ...question,
      choices: question.answer_choices ?? [],
    },
    questionIndex,
    totalQuestions: room.questionIds.length,
    startTime,
    duration: durationMs / 1000,
  });

  setTimeout(() => endQuestion(roomCode, questionIndex, startTime, io), durationMs);
}

export async function endQuestion(roomCode, questionIndex, expectedStartTime, io) {
  const room = await roomService.getRoomState(roomCode);

  // The question index alone is insufficient: a duplicate activation can
  // reuse the same index with a newer timer. Only the timer that activated
  // this exact question instance may end it.
  if (
    room.status !== 'in_progress' ||
    room.currentIndex !== questionIndex ||
    Number(room.startTime) !== Number(expectedStartTime)
  ) return;

  const questionId = room.questionIds[questionIndex];

  const { data: correct, error } = await supabase
    .from('answer_choices')
    .select('id')
    .eq('question_id', questionId)
    .eq('is_correct', true)
    .single();

  if (error) throw error;

  const transition = await roomService.claimRushQuestionEnd(
    roomCode,
    questionIndex,
    expectedStartTime
  );
  if (!transition.ok) {
    if (transition.reason === 'transition_in_progress') {
      setTimeout(() => {
        endQuestion(roomCode, questionIndex, expectedStartTime, io).catch(error => {
          console.error(`[game-transition] Rush retry failed for ${roomCode}:`, error);
        });
      }, 31_000);
    }
    return;
  }

  io.to(roomCode).emit('game:question_ended', {
    result: { questionIndex, correctChoiceId: correct.id },
    rankings: scoringService.buildPublicRankings(room.players),
  });

  setTimeout(() => {
    startQuestion(roomCode, questionIndex + 1, io).catch(error => {
      logGameFailure('rush_next_question_start', error, {
        roomCode,
        questionIndex: questionIndex + 1,
        attempt: 0,
      });
      scheduleRushQuestionStart(roomCode, questionIndex + 1, io);
    });
  }, 1400);
}

export async function submitAnswer(roomCode, userId, socketId, questionId, choiceId, io) {
  const room = await roomService.getRoomState(roomCode);

  if (room.mode !== 'rush') {
    throw new AppError('Rush Mode answers are not accepted in this game mode.', 409);
  }

  if (room.status !== 'in_progress') {
    throw new AppError('No active game in this room.', 409);
  }

  const player = room.players[userId];

  if (!player) {
    throw new AppError('Player not found in this room.', 404);
  }

  if (room.questionIds?.[room.currentIndex] !== questionId) {
    throw new AppError('This question is not currently active.', 409);
  }

  if (isExpired(room.startTime, room.durationMs)) {
    throw new AppError('The time for this question has expired.', 409);
  }

  // Ignore duplicate submissions for the same question.
  if (player.answeredQuestions?.includes(questionId)) return;

  const { data: choice, error } = await supabase
    .from('answer_choices')
    .select('is_correct, question_id')
    .eq('id', choiceId)
    .single();

  if (error || !choice) throw new AppError('Invalid answer choice.', 422);
  if (choice.question_id !== questionId) throw new AppError('Choice does not belong to this question.', 422);

  const points = choice.is_correct
    ? await scoringService.calcRushPoints(room, questionId)
    : 0;

  const updatedPlayer = {
    ...player,
    score:            (player.score ?? 0) + points,
    correctCount: choice.is_correct ? (player.correctCount ?? 0) + 1 : (player.correctCount ?? 0),
    incorrectCount: choice.is_correct ? (player.incorrectCount ?? 0) : (player.incorrectCount ?? 0) + 1,
    answeredQuestions: [...(player.answeredQuestions ?? []), questionId],
    correctQuestions: choice.is_correct ? [...(player.correctQuestions ?? []), questionId] : (player.correctQuestions ?? []),
    submittedAnswers: { ...(player.submittedAnswers ?? {}), [questionId]: choiceId },
  };

  const updateResult = await roomService.updateRoomPlayer(
    roomCode,
    userId,
    {
      score: updatedPlayer.score,
      correctCount: updatedPlayer.correctCount,
      incorrectCount: updatedPlayer.incorrectCount,
      answeredQuestions: updatedPlayer.answeredQuestions,
      correctQuestions: updatedPlayer.correctQuestions,
      submittedAnswers: updatedPlayer.submittedAnswers,
      answerResults: {
        ...(player.answerResults ?? {}),
        [questionId]: {
          isCorrect: choice.is_correct,
          points,
          score: updatedPlayer.score,
          timedOut: false,
        },
      },
    },
    {
      expectedQuestionId: questionId,
      expectedStartTime: room.startTime,
      expectedSocketId: socketId,
      rejectIfAnswered: true,
      rejectIfForfeited: true,
    }
  );

  if (!updateResult.ok) {
    if (updateResult.reason === 'time_expired') {
      throw new AppError('The time for this question has expired.', 409);
    }
    if (updateResult.reason === 'already_answered') return;
    throw new AppError('This question is no longer active.', 409);
  }

  const rankings = scoringService.buildPublicRankings(updateResult.room.players);

  io.to(roomCode).emit('game:leaderboard_update', { rankings });

  return {
    score: updatedPlayer.score,
    isCorrect: choice.is_correct,
    points,
  };
}

export async function endGame(roomCode, io) {
  const completion = await roomService.markRoomFinishing(roomCode);
  if (!completion.ok) {
    if (
      completion.reason === 'finalization_in_progress' ||
      completion.reason === 'transition_in_progress'
    ) {
      setTimeout(() => {
        endGame(roomCode, io).catch(() => {});
      }, 31_000);
    }
    return;
  }

  const room = completion.room;
  const lockToken = completion.lockToken;
  const lockTtlMs = 10 * 60 * 1000;
  let renewalInFlight = null;
  const renewalTimer = setInterval(() => {
    if (renewalInFlight) return;
    renewalInFlight = roomService.renewRoomFinalizationLock(roomCode, lockToken, lockTtlMs)
      .then(renewed => {
        if (Number(renewed) !== 1) {
          logGameFailure('finalization_lock_renewal_lost', null, { roomCode });
        }
      })
      .catch(error => {
        logGameFailure('finalization_lock_renewal', error, { roomCode });
      })
      .finally(() => {
        renewalInFlight = null;
      });
  }, 60_000);

  // Every database write is keyed by the stable session ID and is safe to retry.
  // The Redis lease is renewed while persistence and cleanup are in progress.
  try {
    await retryWrite(async () => {
      await resultService.saveGameResults(roomCode, room);
      await roomService.releaseRoomCapacity(roomCode, room);
      await roomService.deleteRoomState(roomCode);
    });
  } catch (error) {
    // Keep retrying a finishing room after an extended database or Redis outage.
    setTimeout(() => {
      endGame(roomCode, io).catch(() => {});
    }, 30_000);
    throw error;
  } finally {
    clearInterval(renewalTimer);
    if (renewalInFlight) await renewalInFlight;
    try {
      await roomService.releaseRoomFinalizationLock(roomCode, lockToken);
    } catch (lockError) {
      logGameFailure('finalization_lock_release', lockError, { roomCode });
    }
  }

  io.to(roomCode).emit('game:finished', {
    finalRankings: scoringService.buildPublicRankings(room.players),
  });

  const roomSockets = await io.in(roomCode).fetchSockets();
  await Promise.allSettled(Object.keys(room.players ?? {}).map(userId => releaseGameplayLock(userId, roomCode)));
  for (const roomSocket of roomSockets) {
    roomSocket.leave(roomCode);
    roomSocket.roomCode = null;
    roomSocket.gameplayRoomCode = null;
  }
}