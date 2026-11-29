import supabase from '../../config/supabase.js';
import * as roomService from '../../services/room.service.js';
import * as scoringService from '../../services/scoring.service.js';
import * as gameService from '../../services/game.service.js';
import { submitAnswerSchema } from '../../validators/answer.schema.js';
import { isExpired } from '../../utils/timer.js';

export function normalModeHandler(socket, io) {
  socket.on('normal:submit_answer', async (data) => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const validation = submitAnswerSchema.safeParse(data);
      if (!validation.success) {
        return socket.emit('room:error', {
          message: validation.error.issues[0]?.message ?? 'Invalid answer submission.',
        });
      }

      const { questionId, choiceId } = validation.data;
      const room = await roomService.getRoomState(roomCode);

      if (room.mode !== 'normal' || room.status !== 'in_progress') {
        return socket.emit('room:error', { message: 'No active Normal Mode game in this room.' });
      }

      const player = room.players[socket.userId];
      if (!player) {
        return socket.emit('room:error', { message: 'Player not found in this room.' });
      }

      if (player.currentQuestionId !== questionId) {
        return socket.emit('room:error', { message: 'This question is not currently active for you.' });
      }

      if (isExpired(player.startTime, player.durationMs)) {
        return socket.emit('room:error', { message: 'The time for this question has expired.' });
      }

      if (player.answeredQuestions?.includes(questionId)) return;

      const { data: choice, error } = await supabase
        .from('answer_choices')
        .select('id, is_correct, question_id')
        .eq('id', choiceId)
        .single();

      if (error || !choice) {
        return socket.emit('room:error', { message: 'Invalid answer choice.' });
      }

      if (choice.question_id !== questionId) {
        return socket.emit('room:error', { message: 'Choice does not belong to this question.' });
      }

      const points = choice.is_correct
        ? await scoringService.calcNormalPoints(room, questionId, socket.userId)
        : 0;

      const nextIndex = (player.currentIndex ?? 0) + 1;
      const questionIds = player.questionIds ?? room.questionIds;
      const isLastQuestion = nextIndex >= questionIds.length;

      const updatedPlayer = {
        ...player,
        score: (player.score ?? 0) + points,
        correctCount: choice.is_correct
          ? (player.correctCount ?? 0) + 1
          : (player.correctCount ?? 0),
        incorrectCount: choice.is_correct
          ? (player.incorrectCount ?? 0)
          : (player.incorrectCount ?? 0) + 1,
        answeredQuestions: [...(player.answeredQuestions ?? []), questionId],
        submittedAnswers: { ...(player.submittedAnswers ?? {}), [questionId]: choice.id },
        correctQuestions: choice.is_correct
          ? [...(player.correctQuestions ?? []), questionId]
          : (player.correctQuestions ?? []),
        currentQuestionId: null,
        finishedAt: isLastQuestion ? Date.now() : null,
      };

      const updateResult = await roomService.updateRoomPlayer(
        roomCode,
        socket.userId,
        {
          score: updatedPlayer.score,
          correctCount: updatedPlayer.correctCount,
          incorrectCount: updatedPlayer.incorrectCount,
          answeredQuestions: updatedPlayer.answeredQuestions,
          submittedAnswers: updatedPlayer.submittedAnswers,
          correctQuestions: updatedPlayer.correctQuestions,
          currentQuestionId: null,
          finishedAt: updatedPlayer.finishedAt,
        },
        {
          expectedQuestionId: questionId,
          expectedStartTime: player.startTime,
          expectedSocketId: socket.id,
          rejectIfAnswered: true,
        }
      );

      if (!updateResult.ok) {
        return socket.emit('room:error', {
          message: updateResult.reason === 'time_expired'
            ? 'The time for this question has expired.'
            : 'This answer has already been submitted or the question has changed.',
        });
      }

      const updatedRoom = updateResult.room;

      io.to(roomCode).emit('game:leaderboard_update', {
        rankings: scoringService.buildPublicRankings(updatedRoom.players),
      });

      socket.emit('normal:answer_result', {
        questionId,
        isCorrect: choice.is_correct,
        points,
        score: updatedPlayer.score,
      });

      if (isLastQuestion) {
        const allFinished = Object.values(updatedRoom.players).every(
          candidate => candidate.finishedAt != null
        );
        if (allFinished) {
          setTimeout(() => gameService.endGame(roomCode, io).catch(() => {}), 1400);
        } else {
          setTimeout(() => {
            socket.emit('normal:player_finished', { waitingForOthers: true });
          }, 1400);
        }
      } else {
        setTimeout(() => {
          gameService.sendNormalQuestion(roomCode, socket.userId, nextIndex, io).catch(() => {
            socket.emit('room:error', { message: 'Unable to load your next question.' });
          });
        }, 1400);
      }
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to submit answer.',
      });
    }
  });
}
