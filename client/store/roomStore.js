import { create } from "zustand";
import { ROOM_VISIBILITY, GAME_MODES, PLAYER_STATUS } from "../utils/constants";

const useRoomStore = create((set, get) => ({
  roomId: null,
  roomCode: null,
  visibility: ROOM_VISIBILITY.PUBLIC,
  mode: GAME_MODES.RUSH,
  playerLimit: null,
  quiz: null,
  host: null,
  players: [],
  isHost: false,
  locked: false,

  setRoom: (room) =>
    set({
      roomId: room.id,
      roomCode: room.code,
      visibility: room.visibility,
      mode: room.mode,
      playerLimit: room.playerLimit ?? null,
      quiz: room.quiz ?? null,
      host: room.host,
      locked: room.locked ?? false,
    }),

  setPlayers: (players) => set({ players }),

  setIsHost: (isHost) => set({ isHost }),

  setHost: (host) => set({ host }),

  setQuiz: (quiz) => set({ quiz }),

  setLocked: (locked) => set({ locked }),

  updateRoomSettings: (settings) => set((state) => ({
    mode: settings.mode ?? state.mode,
    visibility: settings.isPublic === undefined
      ? state.visibility
      : settings.isPublic ? ROOM_VISIBILITY.PUBLIC : ROOM_VISIBILITY.PRIVATE,
    playerLimit: settings.playerLimit ?? state.playerLimit,
  })),

  addPlayer: (player) =>
    set((state) => {
      const playerId = player.userId ?? player.id;
      const exists = state.players.some((p) => (p.userId ?? p.id) === playerId);
      if (exists) return state;
      return { players: [...state.players, player] };
    }),

  removePlayer: (playerId) =>
    set((state) => ({
      players: state.players.filter((p) => (p.userId ?? p.id) !== playerId),
    })),

  updatePlayerStatus: (playerId, status) =>
    set((state) => ({
      players: state.players.map((p) =>
        (p.userId ?? p.id) === playerId ? { ...p, status } : p
      ),
    })),

  markPlayerDisconnected: (playerId) =>
    set((state) => ({
      players: state.players.map((p) =>
        (p.userId ?? p.id) === playerId ? { ...p, status: PLAYER_STATUS.DISCONNECTED, isConnected: false } : p
      ),
    })),

  markPlayerReconnected: (playerId) =>
    set((state) => ({
      players: state.players.map((p) =>
        (p.userId ?? p.id) === playerId ? { ...p, status: PLAYER_STATUS.CONNECTED, isConnected: true } : p
      ),
    })),

  getPlayer: (playerId) =>
    get().players.find((p) => (p.userId ?? p.id) === playerId) ?? null,

  getPlayerCount: () => get().players.length,

  clear: () =>
    set({
      roomId: null,
      roomCode: null,
      visibility: ROOM_VISIBILITY.PUBLIC,
      mode: GAME_MODES.RUSH,
      playerLimit: null,
      quiz: null,
      host: null,
      players: [],
      isHost: false,
      locked: false,
    }),
}));

export default useRoomStore;