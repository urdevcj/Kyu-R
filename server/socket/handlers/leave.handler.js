import * as roomService from '../../services/room.service.js';
import * as roleRepository from '../../repositories/role.repository.js';

export function leaveHandler(socket, io) {
  socket.on('room:leave', async () => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const room = await roomService.getRoomState(roomCode);

      const isHost = room.hostId === socket.userId;

      if (isHost && room.status === 'waiting') {
        const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
        await roomService.closeRoom(roomCode, socket.userId, userRoles);

        io.to(roomCode).emit('room:closed', {
          message: 'The host has closed the room.',
        });

        io.socketsLeave(roomCode);
        return;
      }

      const updatedPlayers = { ...room.players };
      delete updatedPlayers[socket.userId];

      await roomService.updateRoomState(roomCode, { players: updatedPlayers });

      socket.leave(roomCode);
      socket.roomCode = null;

      socket.emit('room:left');

      socket.to(roomCode).emit('room:player_left', {
        userId: socket.userId,
      });
    } catch {
      socket.emit('room:error', { message: 'Failed to leave room.' });
    }
  });
}