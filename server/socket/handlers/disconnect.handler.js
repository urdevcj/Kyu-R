import * as roomService    from '../../services/room.service.js';
import * as roleRepository from '../../repositories/role.repository.js';
import { RECONNECT_WINDOW_MS } from '../../utils/constants.js';

export async function disconnectHandler(socket, io) {
  try {
    const roomCode = socket.roomCode;
    if (!roomCode) return;

    const room = await roomService.getRoomState(roomCode);
    if (!room) return;

    const isHost = room.hostId === socket.userId;

    const updatedPlayers = {
      ...room.players,
      [socket.userId]: {
        ...room.players[socket.userId],
        isConnected: false,
      },
    };

    await roomService.updateRoomState(roomCode, { players: updatedPlayers });

    socket.to(roomCode).emit('room:player_disconnected', {
      userId: socket.userId,
      displayName: room.players[socket.userId]?.displayName,
    });

    // Give the player a window to reconnect before removing them.
    setTimeout(async () => {
      try {
        const current = await roomService.getRoomState(roomCode);
        if (!current) return;

        const player = current.players[socket.userId];
        if (!player || player.isConnected) return;

        if (isHost && current.status === 'waiting') {
          const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
          await roomService.closeRoom(roomCode, socket.userId, userRoles);

          io.to(roomCode).emit('room:closed', {
            message: 'The host disconnected and the room has been closed.',
          });

          io.socketsLeave(roomCode);
          return;
        }

        if (isHost && current.status === 'in_progress') {
          const remainingPlayers = Object.values(current.players).filter(
            p => p.userId !== socket.userId && p.isConnected
          );

          if (remainingPlayers.length === 0) {
            const userRoles = await roleRepository.findRoleNamesByUserId(socket.userId);
            await roomService.closeRoom(roomCode, socket.userId, userRoles);
            return;
          }

          const newHostId = remainingPlayers[0].userId;

          await roomService.updateRoomState(roomCode, { hostId: newHostId });

          io.to(roomCode).emit('room:host_changed', { newHostId });
          return;
        }

        const finalPlayers = { ...current.players };
        delete finalPlayers[socket.userId];

        await roomService.updateRoomState(roomCode, { players: finalPlayers });

        socket.to(roomCode).emit('room:player_removed', {
          userId: socket.userId,
        });
      } catch {
        // Reconnect window cleanup errors are non-fatal.
      }
    }, RECONNECT_WINDOW_MS);
  } catch {
    // Disconnect errors must never propagate — a failed cleanup should not
    // affect other players in the room.
  }
}