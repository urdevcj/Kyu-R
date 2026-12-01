import { useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/router";
import { useSocket } from "./useSocket";
import { useRoomStore, useUiStore, useAuthStore } from "../store";
import { SocketEvents } from "../services/socketEvents";
import { connectSocket } from "../services/socket.service";

export function useRoom(roomId) {
  const router = useRouter();
  const { subscribe, send } = useSocket();
  const {
    setRoom,
    setPlayers,
    addPlayer,
    removePlayer,
    markPlayerDisconnected,
    markPlayerReconnected,
    setIsHost,
    setHost,
    updateRoomSettings,
    clear,
  } = useRoomStore();
  const { toast } = useUiStore();
  const { user } = useAuthStore();
  const hasJoinedRef = useRef(false);

  useEffect(() => {
    if (!roomId) return;

    hasJoinedRef.current = false;

    const cleanups = [
      subscribe(SocketEvents.CONNECT, () => {
        if (hasJoinedRef.current) {
          send(SocketEvents.JOIN_ROOM, { roomCode: roomId });
        }
      }),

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
        if (!useRoomStore.getState().roomCode) {
          router.replace("/dashboard");
        }
      }),
    ];

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [roomId, subscribe, send, setRoom, setPlayers, setIsHost, updateRoomSettings, setHost, user?.uid, addPlayer, removePlayer, markPlayerDisconnected, markPlayerReconnected, toast, router]);

  const joinRoom = useCallback(async () => {
    if (!roomId) return false;
    try {
      await connectSocket();
      hasJoinedRef.current = true;
      return send(SocketEvents.JOIN_ROOM, { roomCode: roomId });
    } catch (error) {
      hasJoinedRef.current = false;
      toast.error(error?.message ?? "Unable to connect to the room. Please try again.");
      return false;
    }
  }, [roomId, send, toast]);

  const leaveRoom = useCallback(() => {
    hasJoinedRef.current = false;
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