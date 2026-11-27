import redis    from '../config/redis.js';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

export async function findAvailableRoom(userId) {
  const rooms = await getPublicWaitingRooms();

  if (rooms.length === 0) {
    return null;
  }

  for (const room of rooms) {
    const state = await getRoomState(room.room_code);

    if (!state) continue;
    if (state.status !== 'waiting') continue;
    if (isRoomFull(state)) continue;
    if (isPlayerInRoom(state, userId)) continue;

    return { roomCode: room.room_code, ...state };
  }

  return null;
}

export async function quickJoin(userId) {
  const room = await findAvailableRoom(userId);

  if (!room) {
    throw new AppError('No available rooms at the moment. Try creating one instead.', 404);
  }

  return room;
}

async function getPublicWaitingRooms() {
  const { data, error } = await supabase
    .from('game_sessions')
    .select('room_code')
    .eq('status', 'waiting')
    .eq('is_public', true)
    .order('created_at', { ascending: true })
    .limit(20);

  if (error) throw error;
  return data;
}

async function getRoomState(roomCode) {
  const raw = await redis.get(`room:${roomCode}`);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isRoomFull(state) {
  return Object.keys(state.players).length >= state.playerLimit;
}

function isPlayerInRoom(state, userId) {
  return userId in state.players;
}