import * as gameService from '../../services/game.service.js';
import * as multiplayerAccessService from '../../services/multiplayerAccess.service.js';

export function gameHandler(socket, io) {
  socket.on('game:start', async () => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      await multiplayerAccessService.assertCanJoinMultiplayer(socket.userId);
      await gameService.startGame(roomCode, socket.userId, socket.id, io);
    } catch (error) {
      socket.emit('room:error', {
        message: Number.isInteger(error?.status)
          ? error.message
          : 'Failed to start game.',
      });
    }
  });
}