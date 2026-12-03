const ROOM_SOCKET_CLEANUP_EVENT = 'kyu-r:clear-room-socket-state';

async function clearLocalRoomSocketState(io, payload) {
  const sockets = io.of('/').sockets.values();

  for (const socket of sockets) {
    const belongsToRoom =
      socket.roomCode === payload.roomCode ||
      socket.rooms.has(payload.roomCode);

    if (!belongsToRoom) continue;

    const socketUserId = socket.data?.userId ?? socket.userId;
    if (payload.userId && socketUserId !== payload.userId) continue;

    if (payload.errorMessage) {
      socket.emit('room:error', { message: payload.errorMessage });
    }

    if (socket.roomCode === payload.roomCode) {
      socket.roomCode = null;
    }

    if (payload.clearGameplay && socket.gameplayRoomCode === payload.roomCode) {
      socket.gameplayRoomCode = null;
    }

    await socket.leave(payload.roomCode);
  }
}

export function registerRoomSocketCleanup(io) {
  io.on(ROOM_SOCKET_CLEANUP_EVENT, (payload, acknowledge) => {
    Promise.resolve()
      .then(() => clearLocalRoomSocketState(io, payload))
      .then(() => acknowledge?.({ ok: true }))
      .catch((error) => {
        console.error('[socket-cluster] Room socket cleanup failed on this instance:', error?.message ?? error);
        acknowledge?.({ ok: false });
      });
  });
}

export async function clearRoomSocketState(
  io,
  roomCode,
  { userId = null, clearGameplay = true, errorMessage = null } = {}
) {
  if (typeof roomCode !== 'string' || !/^\d{6}$/.test(roomCode)) {
    throw new Error('A valid room code is required for socket cleanup.');
  }

  const payload = {
    roomCode,
    userId: typeof userId === 'string' ? userId : null,
    clearGameplay: clearGameplay === true,
    errorMessage: typeof errorMessage === 'string' ? errorMessage : null,
  };

  if (io.clusterRedisAdapterEnabled) {
    try {
      const responses = await io.serverSideEmitWithAck(ROOM_SOCKET_CLEANUP_EVENT, payload);
      if (responses.some((response) => response?.ok !== true)) {
        throw new Error('One or more Socket.IO instances could not clear their local room socket state.');
      }
    } catch (error) {
      await clearLocalRoomSocketState(io, payload);
      console.error('[socket-cluster] Cluster room cleanup was incomplete; local sockets were cleared:', error?.message ?? error);
      throw error;
    }
  }

  await clearLocalRoomSocketState(io, payload);
}
