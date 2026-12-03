import * as roomService from '../../services/room.service.js';
import * as userRepository from '../../repositories/user.repository.js';
import * as multiplayerAccessService from '../../services/multiplayerAccess.service.js';
import { resolveAvatarFallbacks } from '../../services/avatarFallback.service.js';

async function buildRoomJoinedPayload(room, roomCode, userId) {
  const updatedPlayers = room.players ?? {};
  const playerProfiles = await userRepository.findUsersByIds(Object.keys(updatedPlayers));
  const profileById = new Map(playerProfiles.map((item) => [String(item.id), item]));
  const fallbacks = await resolveAvatarFallbacks(playerProfiles);
  const players = Object.entries(updatedPlayers).map(([playerUserId, player]) => {
    const currentProfile = profileById.get(String(playerUserId));
    const fallback = fallbacks.get(String(playerUserId));
    return {
      ...player,
      ...(currentProfile ? {
        username: currentProfile.username,
        displayName: currentProfile.display_name,
        avatarUrl: currentProfile.avatar_url,
      } : {}),
      ...(fallback ?? {}),
      userId: playerUserId,
    };
  });

  return {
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
    isHost: room.hostId === userId,
  };
}

export function joinHandler(socket, io) {
  socket.on('room:join', async (data) => {
    let membershipClaimed = false;
    try {
      const roomCode = data?.roomCode ?? data?.roomId;
      if (typeof roomCode !== 'string' || !/^\d{6}$/.test(roomCode)) {
        return socket.emit('room:error', { message: 'A valid six-digit room code is required.' });
      }

      const withinRateLimit = await roomService.consumeRoomJoinAttempt(socket.userId);
      if (!withinRateLimit) {
        return socket.emit('room:error', {
          message: 'Too many room join attempts. Please wait a minute before trying again.',
        });
      }

      if (socket.roomCode && socket.roomCode !== roomCode) {
        return socket.emit('room:error', {
          message: 'Leave your current room before joining another one.',
        });
      }

      await multiplayerAccessService.assertCanJoinMultiplayer(socket.userId);

      const room = await roomService.getRoomState(roomCode);

      if (room.status !== 'waiting') {
        return socket.emit('room:error', {
          message: 'This room has already started. You cannot join mid-game.',
        });
      }

      const existingPlayer = room.players?.[socket.userId];
      if (existingPlayer) {
        if (existingPlayer.socketId !== socket.id) {
          return socket.emit('room:error', {
            message: 'You are already in this room on another active session.',
          });
        }

        socket.join(roomCode);
        socket.roomCode = roomCode;
        socket.emit('room:joined', await buildRoomJoinedPayload(room, roomCode, socket.userId));
        return;
      }

      membershipClaimed = await roomService.claimRoomMembership(socket.userId, roomCode);
      if (!membershipClaimed) {
        return socket.emit('room:error', {
          message: 'This account is already in another multiplayer room on a different session. Leave that room first.',
          code: 'ACCOUNT_ALREADY_IN_ROOM',
        });
      }

      const profile = await userRepository.findUserById(socket.userId);
      if (!profile) {
        await roomService.releaseRoomMembership(socket.userId, roomCode);
        membershipClaimed = false;
        return socket.emit('room:error', { message: 'Your user profile could not be loaded.' });
      }

      const newPlayer = {
          userId:            socket.userId,
          socketId:          socket.id,
          username:          profile.username,
          displayName:       profile.display_name,
          avatarUrl:         profile.avatar_url,
          score:             0,
          correctCount:      0,
          incorrectCount:    0,
          answeredQuestions: [],
          correctQuestions:  [],
          isConnected:       true,
          joinedAt:          Date.now(),
          finishedAt:        null,
      };

      const joinResult = await roomService.addRoomPlayer(roomCode, socket.userId, newPlayer);
      if (!joinResult.ok) {
        await roomService.releaseRoomMembership(socket.userId, roomCode);
        membershipClaimed = false;
        const messages = {
          room_full: 'This room is full.',
          game_started: 'This room has already started.',
          already_joined: 'You are already in this room.',
        };
        return socket.emit('room:error', {
          message: messages[joinResult.reason] ?? 'Unable to join this room.',
        });
      }
      membershipClaimed = false;
      socket.join(roomCode);
      socket.roomCode = roomCode;

      const joinedPayload = await buildRoomJoinedPayload(joinResult.room, roomCode, socket.userId);
      socket.emit('room:joined', joinedPayload);

      const joinedPlayer = joinedPayload.players.find((player) => player.userId === socket.userId);
      socket.to(roomCode).emit('room:player_joined', joinedPlayer);
    } catch (error) {
      if (membershipClaimed) {
        const roomCode = data?.roomCode ?? data?.roomId;
        if (typeof roomCode === 'string') {
          await roomService.releaseRoomMembership(socket.userId, roomCode).catch(() => {});
        }
      }
      socket.emit('room:error', {
        message: Number.isInteger(error?.status)
          ? error.message
          : 'Failed to join room.',
      });
    }
  });
}