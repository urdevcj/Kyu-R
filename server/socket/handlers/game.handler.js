import * as gameService from '../../services/game.service.js';

export function gameHandler(socket, io) {
  socket.on('game:start', async () => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      await gameService.startGame(roomCode, socket.userId, io);
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to start game.',
      });
    }
  });
}