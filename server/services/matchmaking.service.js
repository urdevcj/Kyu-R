import redis from '../config/redis.js';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

export async function findAvailableRoom(userId, { subjectId } = {}) {
  const rooms = await getPublicRooms(userId, { subjectId });
  return rooms.find((room) => room.status === 'waiting' && !room.isFull) ?? null;
}

export async function listPublicRooms(userId, filters = {}) {
  return getPublicRooms(userId, filters);
}

export async function quickJoin(userId, filters = {}) {
  const room = await findAvailableRoom(userId, filters);
  if (!room) {
    throw new AppError('No available rooms at the moment. Try creating one instead.', 404);
  }
  return room;
}

async function getPublicRooms(userId, { subjectId } = {}) {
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
      .in('status', ['waiting', 'in_progress'])
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;
    const page = data ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
    offset += pageSize;
  }

  const filteredRows = Number.isSafeInteger(subjectId) && subjectId > 0
    ? rows.filter((row) => row.quizzes?.subject_id === subjectId
      || (row.game_session_questions ?? []).some(
        (item) => item.questions?.quizzes?.subject_id === subjectId
      ))
    : rows;

  const results = [];
  const stateByRoomCode = new Map();
  const redisBatchSize = 100;

  for (let offset = 0; offset < filteredRows.length; offset += redisBatchSize) {
    const batch = filteredRows.slice(offset, offset + redisBatchSize);
    const states = await redis.mget(...batch.map(candidate => `room:${candidate.room_code}`));
    batch.forEach((candidate, index) => {
      const raw = states?.[index];
      if (!raw) return;
      try {
        stateByRoomCode.set(
          candidate.room_code,
          typeof raw === 'string' ? JSON.parse(raw) : raw
        );
      } catch {
        stateByRoomCode.set(candidate.room_code, null);
      }
    });
  }

  for (const candidate of filteredRows) {
    const state = stateByRoomCode.get(candidate.room_code);
    if (!state || !['waiting', 'in_progress'].includes(state.status)) continue;
    if (isPlayerInRoom(state, userId)) continue;

    const playerCount = Object.keys(state.players ?? {}).length;
    const playerLimit = Number(state.playerLimit ?? 0);
    const isFull = playerLimit > 0 && playerCount >= playerLimit;
    const titles = new Set();
    if (candidate.quizzes?.title) titles.add(candidate.quizzes.title);
    for (const item of candidate.game_session_questions ?? []) {
      const title = item.questions?.quizzes?.title;
      if (title) titles.add(title);
    }

    results.push({
      id: candidate.room_code,
      roomCode: candidate.room_code,
      quizTitle: titles.size === 1 ? [...titles][0]
        : titles.size > 1 ? 'Mixed Quiz' : 'Quiz session',
      status: state.status,
      playerCount,
      playerLimit,
      isFull,
      gameMode: state.mode,
    });
  }

  return results;
}


function isPlayerInRoom(state, userId) {
  return Object.hasOwn(state.players ?? {}, userId);
}
