import * as roomService    from '../../services/room.service.js';
import * as scoringService from '../../services/scoring.service.js';
import * as gameService    from '../../services/game.service.js';
import { submitAnswerSchema } from '../../validators/answer.schema.js';
import { isExpired } from '../../utils/timer.js';

export function normalModeHandler(socket, io) {
  socket.on('normal:submit_answer', async (data) => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const result = submitAnswerSchema.safeParse(data);

      if (!result.success) {
        return socket.emit('room:error', {
          message: result.error.issues[0]?.message ?? 'Invalid answer submission.',
        });
      }

      const { questionId, choiceId } = result.data;

      const room = await roomService.getRoomState(roomCode);

      if (room.status !== 'in_progress') {
        return socket.emit('room:error', { message: 'No active game in this room.' });
      }

      const player = room.players[socket.userId];

      if (!player) {
        return socket.emit('room:error', { message: 'Player not found in this room.' });
      }

      if (room.questionIds?.[room.currentIndex] !== questionId) {
        return socket.emit('room:error', { message: 'This question is not currently active.' });
      }

      if (isExpired(room.startTime, room.durationMs)) {
        return socket.emit('room:error', { message: 'The time for this question has expired.' });
      }

      // Ignore duplicate submissions for the same question.
      if (player.answeredQuestions?.includes(questionId)) return;

      const { data: choice, error } = await import('../../config/supabase.js').then(m =>
        m.default
          .from('answer_choices')
          .select('is_correct, question_id')
          .eq('id', choiceId)
          .single()
      );

      if (error || !choice) {
        return socket.emit('room:error', { message: 'Invalid answer choice.' });
      }

      if (choice.question_id !== questionId) {
        return socket.emit('room:error', { message: 'Choice does not belong to this question.' });
      }

      const finishedPlayers = Object.values(room.players).filter(
        p => p.finishedAt !== null
      ).length;

      const finishPosition = finishedPlayers + 1;

      const points = choice.is_correct
        ? await scoringService.calcNormalPoints(room, questionId, socket.userId)
        : 0;

      const remainingQuestions = player.answeredQuestions
        ? room.questionIds.filter(id => !player.answeredQuestions.includes(id))
        : room.questionIds;

      const isLastQuestion = remainingQuestions.length === 1;

      const updatedPlayer = {
        ...player,
        score:             (player.score ?? 0) + points,
        correctCount:      choice.is_correct ? (player.correctCount  ?? 0) + 1 : (player.correctCount  ?? 0),
        incorrectCount:    choice.is_correct ? (player.incorrectCount ?? 0)     : (player.incorrectCount ?? 0) + 1,
        answeredQuestions: [...(player.answeredQuestions ?? []), questionId],
        submittedAnswers: { ...(player.submittedAnswers ?? {}), [questionId]: choice.id },
        correctQuestions:  choice.is_correct
          ? [...(player.correctQuestions ?? []), questionId]
          : (player.correctQuestions ?? []),
        finishedAt: isLastQuestion ? Date.now() : null,
      };

      const updatedRoom = await roomService.updateRoomState(roomCode, {
        players: { ...room.players, [socket.userId]: updatedPlayer },
      });

      io.to(roomCode).emit('game:leaderboard_update', {
        rankings: scoringService.buildFinalRankings(updatedRoom.players),
      });

      socket.emit('normal:answer_result', {
        questionId,
        isCorrect: choice.is_correct,
        points,
        score:     updatedPlayer.score,
      });

      const allFinished = Object.values(updatedRoom.players).every(
        p => p.finishedAt !== null
      );

      if (allFinished) {
        await gameService.endGame(roomCode, io);
      }
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to submit answer.',
      });
    }
  });
}