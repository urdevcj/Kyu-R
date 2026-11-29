import * as gameService  from '../../services/game.service.js';
import { submitAnswerSchema } from '../../validators/answer.schema.js';

function rejectAnswer(socket, data, message, retryable = false) {
  socket.emit('game:answer_rejected', {
    questionId: typeof data?.questionId === 'string' ? data.questionId : null,
    message,
    retryable,
  });
}

export function answerHandler(socket, io) {
  socket.on('game:submit_answer', async (data) => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return rejectAnswer(socket, data, 'You are no longer connected to this room.');

      const validation = submitAnswerSchema.safeParse(data);

      if (!validation.success) {
        return rejectAnswer(socket, data, validation.error.issues[0]?.message ?? 'Invalid answer submission.', true);
      }

      const { questionId, choiceId } = validation.data;

      const answerResult = await gameService.submitAnswer(
        roomCode,
        socket.userId,
        socket.id,
        questionId,
        choiceId,
        io
      );

      if (answerResult) {
        socket.emit('game:answer_received', {
          questionId,
          ...answerResult,
        });
      }
    } catch (error) {
      const retryable = !Number.isInteger(error.status) || error.status >= 500;
      rejectAnswer(socket, data, error.message ?? 'Failed to submit answer.', retryable);
    }
  });
}