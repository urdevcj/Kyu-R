import * as roomService from '../../services/room.service.js';
import * as roleRepository from '../../repositories/role.repository.js';

export function leaveHandler(socket, io) {
  socket.on('room:leave', async () => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const room = await roomService.getRoomState(roomCode);

      if (room.players?.[socket.userId]?.socketId !== socket.id) {
        socket.leave(roomCode);
        socket.roomCode = null;
        return socket.emit('room:left');
      }

      if (room.status === 'finishing') {
        socket.leave(roomCode);
        socket.roomCode = null;
        return socket.emit('room:left');
      }

      const isHost = room.hostId === socket.userId;

      if (isHost && room.status === 'waiting') {
        const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
        await roomService.closeRoom(roomCode, socket.userId, userRoles);

        io.to(roomCode).emit('room:closed', {
          message: 'The host has closed the room.',
        });

        const roomSockets = await io.in(roomCode).fetchSockets();
        for (const roomSocket of roomSockets) {
          roomSocket.leave(roomCode);
          roomSocket.roomCode = null;
        }
        return;
      }

      const removal = await roomService.removeRoomPlayer(roomCode, socket.userId);
      if (!removal.ok) {
        socket.leave(roomCode);
        socket.roomCode = null;
        return socket.emit('room:left');
      }
      if (isHost && room.status === 'in_progress') {
        const transfer = await roomService.transferRoomHost(roomCode, socket.userId);

        if (!transfer.ok && transfer.reason === 'no_connected_players') {
          const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
          await roomService.closeRoom(roomCode, socket.userId, userRoles);
          io.to(roomCode).emit('room:closed', {
            message: 'The host left and no connected players remain.',
          });
          const roomSockets = await io.in(roomCode).fetchSockets();
          for (const roomSocket of roomSockets) {
            roomSocket.leave(roomCode);
            roomSocket.roomCode = null;
          }
          return;
        }

        socket.leave(roomCode);
        socket.roomCode = null;
        socket.emit('room:left');

        if (transfer.ok) {
          io.to(roomCode).emit('room:host_changed', { newHostId: transfer.newHostId });
        }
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