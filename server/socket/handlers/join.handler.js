import * as roomService from '../../services/room.service.js';

export function joinHandler(socket, io) {
  socket.on('room:join', async (data) => {
    try {
      const { roomCode } = data;

      const room = await roomService.getRoomState(roomCode);

      if (room.status !== 'waiting') {
        return socket.emit('room:error', {
          message: 'This room has already started. You cannot join mid-game.',
        });
      }

      const playerCount = Object.keys(room.players).length;

      if (playerCount >= room.playerLimit) {
        return socket.emit('room:error', {
          message: 'This room is full.',
        });
      }

      if (room.players[socket.userId]) {
        return socket.emit('room:error', {
          message: 'You are already in this room.',
        });
      }

      const updatedPlayers = {
        ...room.players,
        [socket.userId]: {
          userId:            socket.userId,
          score:             0,
          correctCount:      0,
          incorrectCount:    0,
          answeredQuestions: [],
          correctQuestions:  [],
          isConnected:       true,
          finishedAt:        null,
        },
      };

      await roomService.updateRoomState(roomCode, { players: updatedPlayers });

      socket.join(roomCode);
      socket.roomCode = roomCode;

      socket.emit('room:joined', {
        roomCode,
        players: updatedPlayers,
        mode:    room.mode,
        status:  room.status,
      });

      socket.to(roomCode).emit('room:player_joined', {
        userId: socket.userId,
      });
    } catch {
      socket.emit('room:error', { message: 'Failed to join room.' });
    }
  });
}