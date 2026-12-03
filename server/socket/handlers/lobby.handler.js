import * as roomService from '../../services/room.service.js';
import { updateLobbySchema } from '../../validators/room.schema.js';

export function lobbyHandler(socket, io) {
  socket.on('lobby:update_settings', async (data) => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const room = await roomService.getRoomState(roomCode);

      if (room.hostId !== socket.userId || room.players?.[socket.userId]?.socketId !== socket.id) {
        return socket.emit('room:error', {
          message: 'Only the active host connection can update room settings.',
        });
      }

      if (room.status !== 'waiting') {
        return socket.emit('room:error', {
          message: 'Room settings cannot be changed after the game has started.',
        });
      }

      const result = updateLobbySchema.safeParse(data);

      if (!result.success) {
        return socket.emit('room:error', {
          message: result.error.issues[0]?.message ?? 'Invalid settings.',
        });
      }

      const updateResult = await roomService.updateLobbySettings(
        roomCode,
        socket.userId,
        result.data,
        socket.id
      );

      if (!updateResult.ok) {
        const messages = {
          not_host: 'Only the host can update room settings.',
          game_started: 'Room settings cannot be changed after the game has started.',
        };
        return socket.emit('room:error', {
          message: messages[updateResult.reason] ?? 'Unable to update room settings.',
        });
      }

      const updated = updateResult.room;
      io.to(roomCode).emit('lobby:settings_updated', {
        isPublic:    updated.isPublic,
        playerLimit: updated.playerLimit,
        mode:        updated.mode,
      });
    } catch {
      socket.emit('room:error', { message: 'Failed to update lobby settings.' });
    }
  });

  socket.on('lobby:kick_player', async (data) => {
    try {
      const roomCode = socket.roomCode;
      if (!roomCode) return;

      const room = await roomService.getRoomState(roomCode);

      if (room.hostId !== socket.userId || room.players?.[socket.userId]?.socketId !== socket.id) {
        return socket.emit('room:error', {
          message: 'Only the active host connection can kick players.',
        });
      }

      if (room.status !== 'waiting') {
        return socket.emit('room:error', { message: 'Players can only be removed before the game starts.' });
      }

      const { userId } = data ?? {};

      if (!userId || userId === socket.userId) {
        return socket.emit('room:error', { message: 'You cannot remove yourself from the host controls.' });
      }

      if (!room.players[userId]) {
        return socket.emit('room:error', { message: 'Player not found in this room.' });
      }

      const removal = await roomService.removeRoomPlayer(roomCode, userId, '', socket.userId, socket.id);
      if (!removal.ok) {
        return socket.emit('room:error', { message: 'Player is no longer in this room.' });
      }

      const roomSockets = await io.in(roomCode).fetchSockets();
      for (const roomSocket of roomSockets) {
        if (roomSocket.userId !== userId) continue;

        roomSocket.leave(roomCode);
        roomSocket.roomCode = null;
        roomSocket.emit('room:error', {
          message: 'You were removed from this room by the host.',
        });
      }

      io.to(roomCode).emit('room:player_kicked', { userId, playerId: userId });
    } catch {
      socket.emit('room:error', { message: 'Failed to kick player.' });
    }
  });
}