import { useEffect, useCallback } from "react";
import { useSocket } from "./useSocket";
import { useRoomStore, useUiStore, useAuthStore } from "../store";
import { SocketEvents } from "../services/socketEvents";

export function useRoom(roomId) {
  const { subscribe, send } = useSocket();
  const {
    setRoom,
    setPlayers,
    addPlayer,
    removePlayer,
    markPlayerDisconnected,
    markPlayerReconnected,
    setLocked,
    setIsHost,
    setHost,
    updateRoomSettings,
    clear,
  } = useRoomStore();
  const { toast } = useUiStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!roomId) return;

    const cleanups = [
      subscribe(SocketEvents.ROOM_JOINED, (data) => {
        setRoom(data.room);
        setPlayers(data.players);
        setIsHost(data.isHost);
      }),

      subscribe(SocketEvents.LOBBY_STATE, (data) => {
        setRoom(data.room);
        setPlayers(data.players);
        setIsHost(data.isHost);
      }),

      subscribe(SocketEvents.LOBBY_SETTINGS_UPDATED, updateRoomSettings),

      subscribe(SocketEvents.HOST_CHANGED, ({ newHostId }) => {
        setHost({ userId: newHostId });
        setIsHost(newHostId === user?.uid);
      }),

      subscribe(SocketEvents.PLAYER_JOINED, (player) => {
        addPlayer(player);
      }),

      subscribe(SocketEvents.PLAYER_LEFT, ({ userId, playerId }) => {
        removePlayer(userId ?? playerId);
      }),

      subscribe(SocketEvents.PLAYER_KICKED, ({ userId, playerId }) => {
        removePlayer(userId ?? playerId);
      }),

      subscribe(SocketEvents.PLAYER_DISCONNECTED, ({ userId, playerId, displayName }) => {
        markPlayerDisconnected(userId ?? playerId);
        toast.warning(`${displayName ?? "A player"} disconnected.`);
      }),

      subscribe(SocketEvents.PLAYER_RECONNECTED, ({ userId, playerId }) => {
        markPlayerReconnected(userId ?? playerId);
      }),

      subscribe(SocketEvents.ROOM_UPDATED, (data) => {
        setRoom(data.room);
      }),

      subscribe(SocketEvents.ROOM_ERROR, ({ message }) => {
        toast.error(message);
      }),
    ];

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [roomId]);

  const joinRoom = useCallback(() => {
    send(SocketEvents.JOIN_ROOM, { roomCode: roomId });
  }, [roomId, send]);

  const leaveRoom = useCallback(() => {
    send(SocketEvents.LEAVE_ROOM, { roomId });
    clear();
  }, [roomId, send, clear]);

  const kickPlayer = useCallback(
    (playerId) => {
      send(SocketEvents.KICK_PLAYER, { roomCode: roomId, userId: playerId });
    },
    [roomId, send]
  );

  return { joinRoom, leaveRoom, kickPlayer };
}