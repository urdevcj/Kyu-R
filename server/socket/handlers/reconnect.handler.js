import supabase from '../../config/supabase.js';
import * as roomService from '../../services/room.service.js';
import { buildPublicRankings } from '../../services/scoring.service.js';
import { isExpired } from '../../utils/timer.js';
import * as gameService from '../../services/game.service.js';
import * as userRepository from '../../repositories/user.repository.js';
import { resolveAvatarFallbacks } from '../../services/avatarFallback.service.js';
import * as multiplayerAccessService from '../../services/multiplayerAccess.service.js';
import { claimGameplayLock } from '../../utils/distributedRateLimit.js';

export function reconnectHandler(socket, io) {
  socket.on('room:reconnect', async (data = {}) => {
    try {
      const roomCode = data.roomCode ?? data.roomId;
      if (typeof roomCode !== 'string' || !/^\d{6}$/.test(roomCode)) {
        return socket.emit('room:error', { message: 'A valid six-digit room code is required.' });
      }

      if (socket.roomCode && socket.roomCode !== roomCode) {
        return socket.emit('room:error', {
          message: 'Leave your current room before reconnecting to another one.',
        });
      }

      await multiplayerAccessService.assertCanJoinMultiplayer(socket.userId);

      const room = await roomService.getRoomState(roomCode);
      const player = room.players?.[socket.userId];

      if (!player) {
        return socket.emit('room:error', {
          message: 'You were not part of this session.',
        });
      }

      if (player.isForfeited) {
        return socket.emit('room:error', {
          message: 'You forfeited this game and can no longer reconnect to it.',
        });
      }

      if (room.status === 'completed' || room.status === 'finishing') {
        return socket.emit('room:error', { message: 'This session has already ended.' });
      }

      if (room.status === 'in_progress') {
        const claimed = await claimGameplayLock(socket.userId, socket.deviceId, roomCode);
        if (!claimed) {
          return socket.emit('room:error', {
            message: 'This account is already playing on another device. Reconnect using the device currently holding this game session.',
            code: 'GAMEPLAY_DEVICE_LOCKED',
          });
        }
      }

      const membershipClaimed = await roomService.claimRoomMembership(socket.userId, roomCode);
      if (!membershipClaimed) {
        return socket.emit('room:error', {
          message: 'This account is already in another multiplayer room on a different session. Leave that room first.',
          code: 'ACCOUNT_ALREADY_IN_ROOM',
        });
      }

      const reconnectUpdate = await roomService.updateRoomPlayer(
        roomCode,
        socket.userId,
        { isConnected: true, disconnectToken: null, disconnectedAt: null, socketId: socket.id },
        { rejectIfForfeited: true }
      );
      if (!reconnectUpdate.ok) {
        await roomService.releaseRoomMembership(socket.userId, roomCode);
        return socket.emit('room:error', { message: 'Your room membership has expired.' });
      }
      if (room.status === 'in_progress') socket.gameplayRoomCode = roomCode;
      const updatedPlayers = reconnectUpdate.room.players;
      const reconnectedPlayer = updatedPlayers[socket.userId] ?? player;

      socket.join(roomCode);
      socket.roomCode = roomCode;

      // A reconnect takes over the account's room presence. Disconnect older
      // sockets only after Redis records this socket as the active connection,
      // so their disconnect handlers cannot mark the new connection offline.
      const roomSockets = await io.in(roomCode).fetchSockets();
      for (const roomSocket of roomSockets) {
        if (roomSocket.id !== socket.id && roomSocket.userId === socket.userId) {
          roomSocket.disconnect(true);
        }
      }

      const isNormalMode = room.mode === 'normal';
      const currentQuestionId = isNormalMode
        ? reconnectedPlayer.currentQuestionId
        : room.questionIds?.[room.currentIndex];
      const currentQuestionIndex = isNormalMode
        ? (reconnectedPlayer.currentIndex ?? 0)
        : (room.currentIndex ?? 0);
      const currentStartTime = isNormalMode ? reconnectedPlayer.startTime : room.startTime;
      const currentDurationMs = isNormalMode ? reconnectedPlayer.durationMs : room.durationMs;
      const hasAnswered = Boolean(
        currentQuestionId && reconnectedPlayer.answeredQuestions?.includes(currentQuestionId)
      );
      const submittedAnswer = hasAnswered
        ? reconnectedPlayer.submittedAnswers?.[currentQuestionId] ?? null
        : null;

      let question = null;
      if (room.status === 'in_progress') {
        const questionId = currentQuestionId;
        if (questionId) {
          const { data: currentQuestion, error } = await supabase
            .from('questions')
            .select('id, text, difficulty, answer_choices ( id, text, position )')
            .eq('id', questionId)
            .single();

          if (error) throw error;
          question = {
            ...currentQuestion,
            choices: currentQuestion.answer_choices ?? [],
          };
        }
      }

      const resultQuestionId = isNormalMode
        ? (!reconnectedPlayer.currentQuestionId
          ? reconnectedPlayer.questionIds?.[reconnectedPlayer.currentIndex] ?? null
          : null)
        : (hasAnswered ? currentQuestionId : null);
      const myAnswerResult = resultQuestionId
        ? reconnectedPlayer.answerResults?.[resultQuestionId] ?? null
        : null;
      let questionResult = null;

      if (
        !isNormalMode &&
        question &&
        currentStartTime != null &&
        currentDurationMs != null &&
        isExpired(currentStartTime, currentDurationMs)
      ) {
        const { data: correctChoice, error } = await supabase
          .from('answer_choices')
          .select('id')
          .eq('question_id', question.id)
          .eq('is_correct', true)
          .single();

        if (error) throw error;
        questionResult = {
          questionIndex: currentQuestionIndex,
          correctChoiceId: correctChoice.id,
        };
      }

      const playerProfiles = await userRepository.findUsersByIds(Object.keys(updatedPlayers));
      const profileById = new Map(playerProfiles.map((item) => [String(item.id), item]));
      const fallbacks = await resolveAvatarFallbacks(playerProfiles);
      const rankings = buildPublicRankings(updatedPlayers).map((ranking) => ({
        ...ranking,
        ...(fallbacks.get(String(ranking.userId)) ?? {}),
      }));

      socket.emit('reconnect:state', {
        roomCode,
        status: room.status,
        mode: room.mode,
        question,
        questionResult,
        myAnswer: submittedAnswer,
        hasAnswered,
        resultQuestionId,
        myAnswerResult,
        questionIndex: currentQuestionIndex,
        totalQuestions: (isNormalMode ? reconnectedPlayer.questionIds : room.questionIds)?.length ?? 0,
        startTime: currentStartTime,
        duration: currentDurationMs ? currentDurationMs / 1000 : null,
        myScore: reconnectedPlayer.score ?? 0,
        finishedAt: reconnectedPlayer.finishedAt ?? null,
        rankings,
        players: Object.entries(updatedPlayers).map(([userId, currentPlayer]) => {
          const profile = profileById.get(String(userId));
          return {
          id: userId,
          userId,
          username: profile?.username ?? currentPlayer.username ?? null,
          displayName: profile?.display_name ?? currentPlayer.displayName ?? null,
          avatarUrl: profile?.avatar_url ?? currentPlayer.avatarUrl ?? null,
          ...(fallbacks.get(String(userId)) ?? {}),
          score: currentPlayer.score ?? 0,
          correctCount: currentPlayer.correctCount ?? 0,
          incorrectCount: currentPlayer.incorrectCount ?? 0,
          isConnected: currentPlayer.isConnected === true,
          finishedAt: currentPlayer.finishedAt ?? null,
          };
        }),
      });

      socket.to(roomCode).emit('room:player_reconnected', {
        userId: socket.userId,
      });

      if (
        room.status === 'in_progress' &&
        isNormalMode &&
        reconnectedPlayer.finishedAt == null &&
        !reconnectedPlayer.currentQuestionId
      ) {
        const nextIndex = Math.min(
          (reconnectedPlayer.answeredQuestions ?? []).length,
          (reconnectedPlayer.questionIds ?? room.questionIds ?? []).length
        );
        setTimeout(() => {
          gameService.sendNormalQuestion(roomCode, socket.userId, nextIndex, io).catch(() => {
            gameService.scheduleNormalQuestionStart(roomCode, socket.userId, nextIndex, io);
          });
        }, 1400);
      }
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to reconnect.',
      });
    }
  });
}
