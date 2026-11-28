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

      const removal = await roomService.removeRoomPlayer(roomCode, socket.userId);
      if (!removal.ok) {
        socket.leave(roomCode);
        socket.roomCode = null;
        return socket.emit('room:left');
      }
      const updatedPlayers = removal.room.players;

      if (isHost && room.status === 'in_progress') {
        const nextHostId = Object.entries(updatedPlayers)
          .find(([, player]) => player.isConnected)?.[0];

        if (!nextHostId) {
          const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
          await roomService.closeRoom(roomCode, socket.userId, userRoles);
          io.to(roomCode).emit('room:closed', {
            message: 'The host left and no connected players remain.',
          });
          io.socketsLeave(roomCode);
          return;
        }

        await roomService.updateRoomState(roomCode, { hostId: nextHostId });

        socket.leave(roomCode);
        socket.roomCode = null;
        socket.emit('room:left');

        io.to(roomCode).emit('room:host_changed', { newHostId: nextHostId });
        io.to(roomCode).emit('room:player_left', { userId: socket.userId });
        return;
      }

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