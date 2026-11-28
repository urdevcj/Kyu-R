import * as roomService from '../../services/room.service.js';
import * as userRepository from '../../repositories/user.repository.js';

export function joinHandler(socket, io) {
  socket.on('room:join', async (data) => {
    try {
      const roomCode = data?.roomCode ?? data?.roomId;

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

      const profile = await userRepository.findUserById(socket.userId);
      if (!profile) {
        return socket.emit('room:error', { message: 'Your user profile could not be loaded.' });
      }

      const updatedPlayers = {
        ...room.players,
        [socket.userId]: {
          userId:            socket.userId,
          username:          profile.username,
          displayName:       profile.display_name,
          avatarUrl:         profile.avatar_url,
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

      const players = Object.entries(updatedPlayers).map(([userId, player]) => ({
        ...player,
        userId,
      }));
      const isHost = room.hostId === socket.userId;

      socket.emit('room:joined', {
        room: {
          id: roomCode,
          code: roomCode,
          visibility: room.isPublic ? 'public' : 'private',
          mode: room.mode,
          playerLimit: room.playerLimit,
          host: { userId: room.hostId },
          locked: room.locked ?? false,
        },
        players,
        isHost,
      });

      socket.to(roomCode).emit('room:player_joined', {
        ...updatedPlayers[socket.userId],
        userId: socket.userId,
      });
    } catch {
      socket.emit('room:error', { message: 'Failed to join room.' });
    }
  });
}