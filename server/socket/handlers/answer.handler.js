import * as gameService  from '../../services/game.service.js';
import { submitAnswerSchema } from '../../validators/answer.schema.js';

export function answerHandler(socket, io) {
  socket.on('game:submit_answer', async (data) => {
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

      const answerResult = await gameService.submitAnswer(
        roomCode,
        socket.userId,
        socket.id,
        questionId,
        choiceId,
        io
      );

      if (answerResult) socket.emit('game:answer_received', answerResult);
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to submit answer.',
      });
    }
  });
}