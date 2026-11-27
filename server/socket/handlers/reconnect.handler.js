import * as roomService from '../../services/room.service.js';
import { getTimeRemaining } from '../../utils/timer.js';

export function reconnectHandler(socket, io) {
  socket.on('room:reconnect', async (data) => {
    try {
      const { roomCode } = data;

      const room = await roomService.getRoomState(roomCode);

      if (!room) {
        return socket.emit('room:error', {
          message: 'Room no longer exists.',
        });
      }

      const player = room.players[socket.userId];

      if (!player) {
        return socket.emit('room:error', {
          message: 'You were not part of this session.',
        });
      }

      const updatedPlayers = {
        ...room.players,
        [socket.userId]: { ...player, isConnected: true },
      };

      await roomService.updateRoomState(roomCode, { players: updatedPlayers });

      socket.join(roomCode);
      socket.roomCode = roomCode;

      const currentQuestionId = room.questionIds[room.currentIndex] ?? null;

      const timeRemaining = room.startTime && room.durationMs
        ? getTimeRemaining(room.startTime, room.durationMs)
        : null;

      socket.emit('room:reconnected', {
        roomCode,
        status:          room.status,
        mode:            room.mode,
        players:         updatedPlayers,
        currentIndex:    room.currentIndex,
        totalQuestions:  room.questionIds.length,
        currentQuestionId,
        timeRemaining,
        score:           player.score,
      });

      socket.to(roomCode).emit('room:player_reconnected', {
        userId: socket.userId,
      });
    } catch {
      socket.emit('room:error', { message: 'Failed to reconnect.' });
    }
  });
}