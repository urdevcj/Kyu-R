export async function removeRoomSockets(io, roomCode, { userId = null, clearGameplay = false } = {}) {
  const targetRoom = userId ? `user:${userId}` : roomCode;

  // The local socket map contains real Socket instances, so custom properties
  // can be cleared safely without fetching RemoteSocket objects across nodes.
  for (const socket of io.sockets.sockets.values()) {
    if (userId && socket.userId !== userId) continue;
    if (socket.roomCode === roomCode) socket.roomCode = null;
    if (clearGameplay && socket.gameplayRoomCode === roomCode) {
      socket.gameplayRoomCode = null;
    }
  }

  // socketsLeave is adapter-aware: the Redis adapter applies this to sockets
  // on every server instance, not only the process running this cleanup.
  await io.in(targetRoom).socketsLeave(roomCode);
}
