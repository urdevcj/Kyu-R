import redis from '../config/redis.js';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

export async function findAvailableRoom(userId, { subjectId } = {}) {
  const rooms = await getPublicWaitingRooms(subjectId);

  for (const candidate of rooms) {
    const state = await getRoomState(candidate.room_code);

    if (!state || state.status !== 'waiting') continue;
    if (isRoomFull(state)) continue;
    if (isPlayerInRoom(state, userId)) continue;

    const titles = new Set();
    if (candidate.quizzes?.title) titles.add(candidate.quizzes.title);
    for (const item of candidate.game_session_questions ?? []) {
      const title = item.questions?.quizzes?.title;
      if (title) titles.add(title);
    }

    return {
      roomCode: candidate.room_code,
      quizTitle: titles.size === 1 ? [...titles][0]
        : titles.size > 1 ? 'Mixed Quiz' : 'Quiz session',
      ...state,
    };
  }

  return null;
}

export async function quickJoin(userId, filters = {}) {
  const room = await findAvailableRoom(userId, filters);

  if (!room) {
    throw new AppError('No available rooms at the moment. Try creating one instead.', 404);
  }

  return room;
}

async function getPublicWaitingRooms(subjectId) {
  const pageSize = 100;
  const rows = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from('game_sessions')
      .select(`
        room_code,
        quizzes ( title, subject_id ),
        game_session_questions (
          questions (
            quizzes ( title, subject_id )
          )
        )
      `)
      .eq('status', 'waiting')
      .eq('is_public', true)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;
    const page = data ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
    offset += pageSize;
  }

  if (!Number.isSafeInteger(subjectId) || subjectId <= 0) return rows;

  return rows.filter((row) => {
    if (row.quizzes?.subject_id === subjectId) return true;
    return (row.game_session_questions ?? []).some(
      (item) => item.questions?.quizzes?.subject_id === subjectId
    );
  });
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
  return Object.keys(state.players ?? {}).length >= state.playerLimit;
}

function isPlayerInRoom(state, userId) {
  return Object.hasOwn(state.players ?? {}, userId);
}
