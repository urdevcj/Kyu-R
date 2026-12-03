import { randomUUID } from 'node:crypto';
import * as roomService from '../../services/room.service.js';
import * as roleRepository from '../../repositories/role.repository.js';
import { RECONNECT_WINDOW_MS } from '../../utils/constants.js';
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

export async function disconnectHandler(socket, io) {
  try {
    const roomCode = socket.roomCode;
    if (!roomCode) return;

    const room = await roomService.getRoomState(roomCode);
    if (!room || room.status === 'finishing') return;

    const isHost = room.hostId === socket.userId;
    const disconnectToken = randomUUID();

    const disconnectUpdate = await roomService.updateRoomPlayer(
      roomCode,
      socket.userId,
      { isConnected: false, disconnectToken, disconnectedAt: Date.now() },
      { expectedSocketId: socket.id }
    );
    if (!disconnectUpdate.ok) return;

    socket.to(roomCode).emit('room:player_disconnected', {
      userId: socket.userId,
      displayName: room.players[socket.userId]?.displayName,
    });

    setTimeout(async () => {
      try {
        const current = await roomService.getRoomState(roomCode);
        if (!current || current.status === 'finishing') return;

        const player = current.players[socket.userId];
        if (!player || player.isConnected || player.disconnectToken !== disconnectToken) return;

        if (isHost && current.status === 'waiting') {
          const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
          await roomService.closeRoom(roomCode, socket.userId, userRoles, socket.id, true);

          io.to(roomCode).emit('room:closed', {
            message: 'The host disconnected and the room has been closed.',
          });

          const roomSockets = await io.in(roomCode).fetchSockets();
          for (const roomSocket of roomSockets) {
            roomSocket.leave(roomCode);
            roomSocket.roomCode = null;
          }
          return;
        }

        if (isHost && current.status === 'in_progress') {
          const transfer = await roomService.transferRoomHost(roomCode, socket.userId, socket.id, true);

          if (!transfer.ok && transfer.reason === 'no_connected_players') {
            const removal = await roomService.removeRoomPlayer(roomCode, socket.userId, socket.id, '', '', true);
            if (!removal.ok) return;
            const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
            await roomService.closeRoom(roomCode, socket.userId, userRoles);
            await Promise.allSettled(Object.keys(current.players ?? {}).map(userId => releaseGameplayLock(userId, roomCode)));
            io.to(roomCode).emit('room:closed', {
              message: 'The host disconnected and no connected players remain.',
            });
            const roomSockets = await io.in(roomCode).fetchSockets();
            for (const roomSocket of roomSockets) {
              roomSocket.leave(roomCode);
              roomSocket.roomCode = null;
            }
            return;
          }

          if (transfer.reason === 'socket_changed') return;

          const forfeiture = await roomService.forfeitRoomPlayer(roomCode, socket.userId, socket.id, true);
          if (!forfeiture.ok) return;
          await releaseGameplayLock(socket.userId, roomCode).catch(() => {});
          await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);

          if (transfer.ok) {
            io.to(roomCode).emit('room:host_changed', { newHostId: transfer.newHostId });
          }
          socket.to(roomCode).emit('room:player_left', {
            userId: socket.userId,
            forfeited: forfeiture.player?.isForfeited === true,
          });
          return;
        }

        if (current.status === 'waiting') {
          const removal = await roomService.removeRoomPlayer(roomCode, socket.userId, socket.id);
          if (!removal.ok) return;
          if (await closeEmptyRoom(roomCode, io)) return;
          socket.to(roomCode).emit('room:player_left', { userId: socket.userId });
          return;
        }

        const forfeiture = await roomService.forfeitRoomPlayer(roomCode, socket.userId, socket.id);
        if (!forfeiture.ok) return;
        await releaseGameplayLock(socket.userId, roomCode).catch(() => {});
        await finalizeNormalRoomIfComplete(roomCode, forfeiture.room, io);
        if (await closeEmptyRoom(roomCode, io)) return;

        socket.to(roomCode).emit('room:player_left', {
          userId: socket.userId,
          forfeited: forfeiture.player?.isForfeited === true,
        });
      } catch {
        // Reconnect-window cleanup errors are non-fatal.
      }
    }, RECONNECT_WINDOW_MS);
  } catch {
    // Disconnect errors must never propagate — a failed cleanup should not
    // affect other players in the room.
  }
}
