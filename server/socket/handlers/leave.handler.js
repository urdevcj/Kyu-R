import * as roomService from '../../services/room.service.js';
import * as roleRepository from '../../repositories/role.repository.js';
import * as gameService from '../../services/game.service.js';
import { releaseGameplayLock } from '../../utils/distributedRateLimit.js';

async function finalizeNormalRoomIfComplete(roomCode, room, io) {
  if (room?.mode !== 'normal') return;
  const players = Object.values(room.players ?? {});
  if (players.length && players.every(player => player.finishedAt != null)) {
    await gameService.endGame(roomCode, io);
  }
}

async function closeEmptyRoom(roomCode, io) {
  const closedRoom = await roomService.closeRoomIfEmpty(roomCode);
  if (!closedRoom) return false;

  io.to(roomCode).emit('room:closed', {
    message: 'The room was closed because all players left or disconnected.',
  });

  const roomSockets = await io.in(roomCode).fetchSockets();
  for (const roomSocket of roomSockets) {
    roomSocket.leave(roomCode);
    roomSocket.roomCode = null;
  }
  return true;
}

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
        await roomService.releaseRoomMembership(socket.userId, roomCode);
        socket.leave(roomCode);
        socket.roomCode = null;
        return socket.emit('room:left');
      }

      const isHost = room.hostId === socket.userId;

      if (isHost && room.status === 'waiting') {
        const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
        await roomService.closeRoom(roomCode, socket.userId, userRoles, socket.id);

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

      if (isHost && room.status === 'in_progress') {
        const transfer = await roomService.transferRoomHost(roomCode, socket.userId, socket.id);

        if (!transfer.ok && transfer.reason === 'no_connected_players') {
          const removal = await roomService.removeRoomPlayer(roomCode, socket.userId, socket.id);
          if (!removal.ok) {
            socket.leave(roomCode);
            socket.roomCode = null;
            return socket.emit('room:left');
          }

          const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
          await roomService.closeRoom(roomCode, socket.userId, userRoles);
          await Promise.allSettled(Object.keys(room.players ?? {}).map(userId => releaseGameplayLock(userId, roomCode)));
          io.to(roomCode).emit('room:closed', {
            message: 'The host left and no connected players remain.',
          });
          const roomSockets = await io.in(roomCode).fetchSockets();
          for (const roomSocket of roomSockets) {
            roomSocket.leave(roomCode);
            roomSocket.roomCode = null;
            roomSocket.gameplayRoomCode = null;
          }
          return;
        }

        if (transfer.reason === 'socket_changed') {
          socket.leave(roomCode);
          socket.roomCode = null;
          return socket.emit('room:left');
        }

        const forfeiture = await roomService.forfeitRoomPlayer(roomCode, socket.userId, socket.id);
        if (forfeiture.ok) await releaseGameplayLock(socket.userId, roomCode).catch(() => {});
        socket.gameplayRoomCode = null;
        socket.leave(roomCode);
        socket.roomCode = null;
        socket.emit('room:left');

        if (!forfeiture.ok) return;
        if (transfer.ok) {
          io.to(roomCode).emit('room:host_changed', { newHostId: transfer.newHostId });
        }
        io.to(roomCode).emit('room:player_left', {
          userId: socket.userId,
          forfeited: forfeiture.player?.isForfeited === true,
        });
        await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
        return;
      }

      if (room.status === 'in_progress') {
        const forfeiture = await roomService.forfeitRoomPlayer(roomCode, socket.userId, socket.id);
        if (forfeiture.ok) await releaseGameplayLock(socket.userId, roomCode).catch(() => {});
        socket.gameplayRoomCode = null;
        socket.leave(roomCode);
        socket.roomCode = null;
        socket.emit('room:left');

        if (forfeiture.ok) {
          io.to(roomCode).emit('room:player_left', {
            userId: socket.userId,
            forfeited: forfeiture.player?.isForfeited === true,
          });
          await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
          await closeEmptyRoom(roomCode, io);
        }
        return;
      }

      const removal = await roomService.removeRoomPlayer(roomCode, socket.userId, socket.id);
      socket.leave(roomCode);
      socket.roomCode = null;
      socket.emit('room:left');

      if (removal.ok) {
        if (await closeEmptyRoom(roomCode, io)) return;
        io.to(roomCode).emit('room:player_left', { userId: socket.userId });
      }
    } catch {
      socket.emit('room:error', { message: 'Failed to leave room.' });
    }
  });
}
