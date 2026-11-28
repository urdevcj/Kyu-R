import * as gameService  from '../../services/game.service.js';
import { submitAnswerSchema } from '../../validators/answer.schema.js';

export function answerHandler(socket, io) {
  socket.on('game:submit_answer', async (data) => {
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

      const result = await gameService.submitAnswer(
        roomCode,
        socket.userId,
        questionId,
        choiceId,
        io
      );

      if (result) socket.emit('game:answer_received', result);
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to submit answer.',
      });
    }
  });
}