import { createHash, randomUUID } from 'node:crypto';
import redis                   from '../config/redis.js';
import supabase                from '../config/supabase.js';
import * as adminRepository    from '../repositories/admin.repository.js';
import * as roleRepository     from '../repositories/role.repository.js';
import { generateRoomCode }    from '../utils/roomCode.js';
import { resolveHighestRole }  from '../utils/roles.js';
import { Roles }               from '../utils/roles.js';
import { AppError }            from '../middleware/errorHandler.js';
import { retryWrite }          from '../utils/retryWrite.js';
import {
  SMART_RANDOM_MIN_QUESTIONS,
  DEFAULT_PLAYER_LIMIT,
  RECONNECT_WINDOW_MS,
} from '../utils/constants.js';







const CLAIM_RECOVERY_TIMER_SCRIPT = `
if redis.call('EXISTS', KEYS[2]) == 1 then return -1 end
local claimed = redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', tonumber(ARGV[2]))
if claimed then return 1 end
return 0
`;

const COMPLETE_RECOVERY_TIMER_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  redis.call('SET', KEYS[2], '1', 'PX', tonumber(ARGV[2]))
  return redis.call('DEL', KEYS[1])
end
return 0
`;

const RELEASE_RECOVERY_TIMER_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
`;

const ROOM_JOIN_RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
end
return count
`;

const RESERVE_ROOM_CAPACITY_SCRIPT = `
if redis.call('EXISTS', KEYS[3]) == 1 then
  return cjson.encode({ ok = false, reason = 'room_code_taken' })
end
if redis.call('EXISTS', KEYS[1]) == 1 then
  return cjson.encode({ ok = false, reason = 'active_room' })
end
if redis.call('EXISTS', KEYS[4]) == 1 then
  return cjson.encode({ ok = false, reason = 'account_in_room' })
end
local role = ARGV[1]
if role == 'Student' or role == 'Teacher' then
  local count = tonumber(redis.call('GET', KEYS[2]) or '0')
  local cap = tonumber(ARGV[3]) or 0
  if count >= cap then
    return cjson.encode({ ok = false, reason = 'capacity_reached' })
  end
  redis.call('INCR', KEYS[2])
end
redis.call('SET', KEYS[1], ARGV[2])
redis.call('SET', KEYS[3], ARGV[4])
redis.call('SET', KEYS[4], ARGV[2], 'EX', 600)
return cjson.encode({ ok = true })
`;


const TRANSFER_ROOM_HOST_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.hostId ~= ARGV[1] then
  return cjson.encode({ ok = false, reason = 'host_changed' })
end
if ARGV[2] ~= '' or ARGV[3] == '1' then
  local hostPlayer = room.players and room.players[ARGV[1]]
  if not hostPlayer
    or (ARGV[2] ~= '' and hostPlayer.socketId ~= ARGV[2])
    or (ARGV[3] == '1' and hostPlayer.isConnected == true) then
    return cjson.encode({ ok = false, reason = 'socket_changed' })
  end
end
local nextHostId = nil
local nextJoinedAt = math.huge
for userId, player in pairs(room.players or {}) do
  if userId ~= ARGV[1] and player.isConnected == true then
    local joinedAt = tonumber(player.joinedAt) or math.huge
    if not nextHostId
      or joinedAt < nextJoinedAt
      or (joinedAt == nextJoinedAt and userId < nextHostId) then
      nextHostId = userId
      nextJoinedAt = joinedAt
    end
  end
end
if not nextHostId then
  return cjson.encode({ ok = false, reason = 'no_connected_players' })
end
room.hostId = nextHostId
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room, newHostId = nextHostId })
`;

const START_ROOM_GAME_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.hostId ~= ARGV[1] then
  return cjson.encode({ ok = false, reason = 'not_host' })
end
local hostPlayer = room.players and room.players[ARGV[1]]
if not hostPlayer or hostPlayer.socketId ~= ARGV[3] then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
if room.status ~= 'waiting' then
  return cjson.encode({ ok = false, reason = 'already_started' })
end
local count = 0
for _, player in pairs(room.players or {}) do
  if player.isConnected == true and player.isForfeited ~= true then
    count = count + 1
  end
end
if count < 2 then
  return cjson.encode({ ok = false, reason = 'insufficient_players', playerCount = count, minPlayers = 2 })
end
room.status = 'in_progress'
room.startedAt = tonumber(ARGV[2])
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room })
`;

const CLAIM_RUSH_QUESTION_END_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status ~= 'in_progress'
  or tonumber(room.currentIndex) ~= tonumber(ARGV[1])
  or tonumber(room.startTime) ~= tonumber(ARGV[2]) then
  return cjson.encode({ ok = false, reason = 'stale_question' })
end
local acquired = redis.call('SET', KEYS[2], ARGV[3], 'NX', 'PX', ARGV[4])
if not acquired then
  return cjson.encode({ ok = false, reason = 'transition_in_progress' })
end
return cjson.encode({ ok = true, lockToken = ARGV[3] })
`;

const FINISH_ROOM_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status ~= 'in_progress' and room.status ~= 'finishing' then
  return cjson.encode({ ok = false, reason = 'already_finalized' })
end
if room.currentIndex ~= nil and room.startTime ~= nil then
  local transitionKey = KEYS[3] .. tostring(room.currentIndex) .. ':' .. tostring(room.startTime)
  if redis.call('EXISTS', transitionKey) == 1 then
    return cjson.encode({ ok = false, reason = 'transition_in_progress' })
  end
end
local acquired = redis.call('SET', KEYS[2], ARGV[1], 'NX', 'PX', ARGV[2])
if not acquired then
  return cjson.encode({ ok = false, reason = 'finalization_in_progress' })
end
room.status = 'finishing'
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room, lockToken = ARGV[1] })
`;

const RENEW_FINALIZATION_LOCK_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('PEXPIRE', KEYS[1], tonumber(ARGV[2]))
end
return 0
`;

const RELEASE_FINALIZATION_LOCK_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
`;

const CLOSE_ROOM_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if ARGV[7] == '1' then
  for _, player in pairs(room.players or {}) do
    if player.isConnected == true then
      return cjson.encode({ ok = false, reason = 'connected_players_remain' })
    end
    if player.leftAt == nil or player.leftAt == cjson.null then
      local disconnectedAt = tonumber(player.disconnectedAt)
      if not disconnectedAt or tonumber(ARGV[8]) < disconnectedAt + tonumber(ARGV[9]) then
        return cjson.encode({ ok = false, reason = 'reconnect_window_active' })
      end
    end
  end
end
if room.hostId ~= ARGV[1] then
  return cjson.encode({ ok = false, reason = 'host_changed' })
end
if ARGV[5] ~= '' or ARGV[6] == '1' then
  local hostPlayer = room.players and room.players[ARGV[1]]
  if not hostPlayer
    or (ARGV[5] ~= '' and hostPlayer.socketId ~= ARGV[5])
    or (ARGV[6] == '1' and hostPlayer.isConnected == true) then
    return cjson.encode({ ok = false, reason = 'socket_changed' })
  end
end
if room.status ~= 'waiting' then
  if room.status ~= 'in_progress' then
    return cjson.encode({ ok = false, reason = 'room_not_closable' })
  end
  for _, player in pairs(room.players or {}) do
    if player.isConnected == true then
      return cjson.encode({ ok = false, reason = 'connected_players_remain' })
    end
  end
end
local ownerId = room.ownerId or room.hostId
if redis.call('GET', KEYS[2]) == ARGV[2] then
  redis.call('DEL', KEYS[2])
  local role = room.hostRole or ARGV[3]
  if role == 'Student' then
    local count = tonumber(redis.call('GET', KEYS[3]) or '0')
    if count > 0 then redis.call('DECR', KEYS[3]) end
  elseif role == 'Teacher' then
    local count = tonumber(redis.call('GET', KEYS[4]) or '0')
    if count > 0 then redis.call('DECR', KEYS[4]) end
  end
end
redis.call('DEL', KEYS[1])
return cjson.encode({ ok = true, room = room })
`;

const RELEASE_ROOM_CAPACITY_SCRIPT = `
if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('DEL', KEYS[1])
if ARGV[2] == 'Student' then
  local count = tonumber(redis.call('GET', KEYS[2]) or '0')
  if count > 0 then redis.call('DECR', KEYS[2]) end
elseif ARGV[2] == 'Teacher' then
  local count = tonumber(redis.call('GET', KEYS[3]) or '0')
  if count > 0 then redis.call('DECR', KEYS[3]) end
end
return 1
`;

const UPDATE_LOBBY_SETTINGS_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.hostId ~= ARGV[1] then
  return cjson.encode({ ok = false, reason = 'not_host' })
end
local hostPlayer = room.players and room.players[ARGV[1]]
if not hostPlayer or hostPlayer.socketId ~= ARGV[3] then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
if room.status ~= 'waiting' then
  return cjson.encode({ ok = false, reason = 'game_started' })
end
local updates = cjson.decode(ARGV[2])
for key, value in pairs(updates) do
  if key == 'isPublic' or key == 'playerLimit' or key == 'mode' then
    room[key] = value
  end
end
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room })
`;

const SET_ACTIVE_QUESTION_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status ~= 'in_progress' then
  return cjson.encode({ ok = false, reason = 'game_not_active' })
end
local updates = cjson.decode(ARGV[1])
local requestedIndex = tonumber(updates.currentIndex)
local currentIndex = tonumber(room.currentIndex or 0)

if not requestedIndex or requestedIndex < currentIndex or requestedIndex > currentIndex + 1 then
  return cjson.encode({ ok = false, reason = 'stale_question' })
end
if requestedIndex == currentIndex and room.startTime ~= nil then
  return cjson.encode({ ok = false, reason = 'question_already_active' })
end

for key, value in pairs(updates) do
  if key == 'currentIndex' or key == 'startTime' or key == 'durationMs' then
    room[key] = value
  end
end
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room })
`;

const UPDATE_ROOM_STATE_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return nil end
local room = cjson.decode(raw)
local updates = cjson.decode(ARGV[1])
for key, value in pairs(updates) do
  room[key] = value
end
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode(room)
`;

const ADD_ROOM_PLAYER_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status ~= 'waiting' then return cjson.encode({ ok = false, reason = 'game_started' }) end
local userId = ARGV[1]
if room.players and room.players[userId] then
  return cjson.encode({ ok = false, reason = 'already_joined' })
end
local count = 0
for _ in pairs(room.players or {}) do count = count + 1 end
if count >= tonumber(room.playerLimit or 0) then
  return cjson.encode({ ok = false, reason = 'room_full' })
end
room.players = room.players or {}
room.players[userId] = cjson.decode(ARGV[2])
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room })
`;

const REMOVE_ROOM_PLAYER_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status == 'finishing' then
  return cjson.encode({ ok = false, reason = 'game_finishing' })
end
if ARGV[3] ~= '' then
  if room.hostId ~= ARGV[3] then
    return cjson.encode({ ok = false, reason = 'host_changed' })
  end
  local hostPlayer = room.players and room.players[ARGV[3]]
  if not hostPlayer or hostPlayer.socketId ~= ARGV[4] then
    return cjson.encode({ ok = false, reason = 'socket_changed' })
  end
end
local userId = ARGV[1]
local player = room.players and room.players[userId]
local rejectIfFinished = ARGV[6] == '1'
if not player then
  return cjson.encode({ ok = false, reason = 'player_missing' })
end
if rejectIfFinished and player.finishedAt ~= nil and player.finishedAt ~= cjson.null then
  return cjson.encode({ ok = false, reason = 'player_finished' })
end
if ARGV[2] ~= '' and player.socketId ~= ARGV[2] then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
if ARGV[5] == '1' and player.isConnected == true then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
room.players[userId] = nil
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room })
`;

const FORFEIT_ROOM_PLAYER_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end
local room = cjson.decode(raw)
if room.status == 'finishing' then
  return cjson.encode({ ok = false, reason = 'game_finishing' })
end
local userId = ARGV[1]
local expectedSocketId = ARGV[2]
local now = tonumber(ARGV[3])
local player = room.players and room.players[userId]
if not player then
  return cjson.encode({ ok = false, reason = 'player_missing' })
end
if ARGV[4] == '1' and player.isConnected == true then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
if expectedSocketId ~= '' and player.socketId ~= expectedSocketId then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
player.isConnected = false
player.socketId = cjson.null
player.disconnectToken = cjson.null
player.leftAt = now
if player.finishedAt == nil or player.finishedAt == cjson.null then
  player.isForfeited = true
  player.finishedAt = now
end
room.players[userId] = player
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room, player = player })
`;

const UPDATE_ROOM_PLAYER_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return cjson.encode({ ok = false, reason = 'room_missing' }) end

local room = cjson.decode(raw)
if room.status == 'finishing' then
  return cjson.encode({ ok = false, reason = 'game_finishing' })
end
local userId = ARGV[1]
local updates = cjson.decode(ARGV[2])
local expectedQuestionId = ARGV[3]
local expectedStartTime = ARGV[4]
local rejectAnswered = ARGV[5] == '1'
local now = tonumber(ARGV[6])
local player = room.players and room.players[userId]
local rejectIfQuestionActive = ARGV[9] == '1'
local rejectIfFinished = ARGV[10] == '1'

if not player then
  return cjson.encode({ ok = false, reason = 'player_missing' })
end
if rejectIfQuestionActive
  and player.currentQuestionId ~= nil
  and player.currentQuestionId ~= cjson.null
  and player.currentQuestionId ~= '' then
  return cjson.encode({ ok = false, reason = 'question_already_active' })
end
if ARGV[7] ~= '' and player.socketId ~= ARGV[7] then
  return cjson.encode({ ok = false, reason = 'socket_changed' })
end
if ARGV[8] == '1' and player.isForfeited == true then
  return cjson.encode({ ok = false, reason = 'player_forfeited' })
end

if expectedQuestionId ~= '' then
  if room.status ~= 'in_progress' then
    return cjson.encode({ ok = false, reason = 'game_not_active' })
  end
  local activeQuestionId = player.currentQuestionId
  if activeQuestionId == nil and room.questionIds then
    activeQuestionId = room.questionIds[(room.currentIndex or 0) + 1]
  end
  if activeQuestionId ~= expectedQuestionId then
    return cjson.encode({ ok = false, reason = 'question_changed' })
  end
end

local activeStartTime = player.startTime or room.startTime
local activeDurationMs = player.durationMs or room.durationMs
if expectedStartTime ~= '' and tonumber(activeStartTime) ~= tonumber(expectedStartTime) then
  return cjson.encode({ ok = false, reason = 'timer_changed' })
end
if expectedQuestionId ~= '' and activeStartTime and activeDurationMs
  and now >= (tonumber(activeStartTime) + tonumber(activeDurationMs)) then
  return cjson.encode({ ok = false, reason = 'time_expired' })
end

if rejectAnswered and player.answeredQuestions then
  for _, answeredId in ipairs(player.answeredQuestions) do
    if answeredId == expectedQuestionId then
      return cjson.encode({ ok = false, reason = 'already_answered' })
    end
  end
end

for key, value in pairs(updates) do
  player[key] = value
end

room.players[userId] = player
redis.call('SET', KEYS[1], cjson.encode(room))
return cjson.encode({ ok = true, room = room, player = player })
`;

const ROOM_MEMBERSHIP_CLAIM_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if current and current ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[1], 'EX', 600)
return 1
`;

const ROOM_MEMBERSHIP_RENEW_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('EXPIRE', KEYS[1], 600) end
return 0
`;

const ROOM_MEMBERSHIP_RELEASE_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
return 0
`;

function roomMembershipKey(userId) {
  return 'security:room-membership:v1:' + createHash('sha256').update(String(userId)).digest('hex');
}

export async function claimRoomMembership(userId, roomCode) {
  const result = await redis.eval(ROOM_MEMBERSHIP_CLAIM_SCRIPT, [roomMembershipKey(userId)], [roomCode]);
  return Number(result) === 1;
}

export async function renewRoomMembership(userId, roomCode) {
  return redis.eval(ROOM_MEMBERSHIP_RENEW_SCRIPT, [roomMembershipKey(userId)], [roomCode]);
}

export async function releaseRoomMembership(userId, roomCode) {
  return redis.eval(ROOM_MEMBERSHIP_RELEASE_SCRIPT, [roomMembershipKey(userId)], [roomCode]);
}

async function getRoomCaps() {
  const setting = await adminRepository.findSettingByKey('room_caps');
  return setting.value;
}

async function getMinimumRoomQuestions() {
  try {
    const setting = await adminRepository.findSettingByKey('room_question_minimum');
    const minimum = Number(setting.value?.minimum);
    return Number.isSafeInteger(minimum) && minimum >= 1 && minimum <= 32767
      ? minimum
      : SMART_RANDOM_MIN_QUESTIONS;
  } catch (error) {
    if (error?.code !== 'PGRST116') throw error;
    return SMART_RANDOM_MIN_QUESTIONS;
  }
}

async function generateUniqueRoomCode() {
  let code;
  let attempts = 0;

  do {
    code = generateRoomCode();
    attempts++;

    if (attempts > 10) {
      throw new AppError('Failed to generate a unique room code. Please try again.', 500);
    }

    if (await redis.exists(`room:${code}`)) continue;

    const { data: existingSession, error } = await supabase
      .from('game_sessions')
      .select('id')
      .eq('room_code', code)
      .maybeSingle();

    if (error) throw error;
    if (existingSession) continue;

    return code;
  } while (true);
}

const QUESTION_QUERY_PAGE_SIZE = 500;

async function fetchAllQuestionPoolRows(queryFactory) {
  const rows = [];
  let offset = 0;

  while (true) {
    const { data, error } = await queryFactory()
      .range(offset, offset + QUESTION_QUERY_PAGE_SIZE - 1);

    if (error) throw error;

    const page = data ?? [];
    rows.push(...page);
    if (page.length < QUESTION_QUERY_PAGE_SIZE) break;
    offset += QUESTION_QUERY_PAGE_SIZE;
  }

  return rows;
}

async function buildSmartRandomPool(subjectIds, questionCount, minimumQuestions) {
  const publishedQuizzes = await fetchAllQuestionPoolRows(() =>
    supabase
      .from('quizzes')
      .select('id')
      .eq('status', 'published')
      .in('subject_id', subjectIds)
      .order('id', { ascending: true })
  );

  const quizIds = publishedQuizzes.map(quiz => quiz.id);
  if (quizIds.length === 0) {
    throw new AppError('No published quizzes are available for the selected subjects.', 422);
  }

  const questions = await fetchAllQuestionPoolRows(() =>
    supabase
      .from('questions')
      .select('id, difficulty, quiz_id')
      .in('quiz_id', quizIds)
      .order('id', { ascending: true })
  );

  const requiredQuestions = Math.max(minimumQuestions, questionCount);
  if (questions.length < requiredQuestions) {
    throw new AppError(
      `Not enough questions available for the selected subjects. Required: ${requiredQuestions}.`,
      422
    );
  }

  // Reservoir sampling avoids bias toward the first PostgREST page while
  // keeping the selected set bounded by the requested question count.
  const selected = [];
  let seen = 0;

  for (const question of questions) {
    seen += 1;
    if (selected.length < questionCount) {
      selected.push(question);
      continue;
    }

    const index = Math.floor(Math.random() * seen);
    if (index < questionCount) selected[index] = question;
  }

  for (let index = selected.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [selected[index], selected[randomIndex]] = [selected[randomIndex], selected[index]];
  }

  return selected.map(question => question.id);
}

async function buildManualPool(quizIds, minimumQuestions) {
  const availableQuizzes = await fetchAllQuestionPoolRows(() =>
    supabase
      .from('quizzes')
      .select('id')
      .in('id', quizIds)
      .eq('status', 'published')
      .order('id', { ascending: true })
  );

  if (availableQuizzes.length !== quizIds.length) {
    throw new AppError('One or more selected quizzes are unavailable or unpublished.', 422);
  }

  const questions = await fetchAllQuestionPoolRows(() =>
    supabase
      .from('questions')
      .select('id')
      .in('quiz_id', quizIds)
      .order('id', { ascending: true })
  );

  if (questions.length < minimumQuestions) {
    throw new AppError(
      `Selected quizzes do not have enough questions. Minimum required: ${minimumQuestions}.`,
      422
    );
  }

  if (questions.length > 32767) {
    throw new AppError('The selected quizzes contain more questions than a single game session supports.', 422);
  }

  return questions.map(question => question.id);
}

export async function createRoom(hostId, hostRoles, payload) {
  const { mode, isPublic, playerLimit, quizSource } = payload;

  const highestRole = resolveHighestRole(hostRoles);
  const caps        = await getRoomCaps();
  const minimumQuestions = await getMinimumRoomQuestions();

  const questionIds = quizSource.type === 'smart_random'
    ? await buildSmartRandomPool(quizSource.subjectIds, quizSource.questionCount, minimumQuestions)
    : await buildManualPool(quizSource.quizIds, minimumQuestions);

  const roomCode = await generateUniqueRoomCode();

  const roomState = {
    hostId,
    ownerId: hostId,
    hostRole: highestRole,
    mode,
    isPublic,
    quizId: quizSource.type === 'manual' && quizSource.quizIds.length === 1
      ? quizSource.quizIds[0]
      : null,
    quizIds: quizSource.type === 'manual' ? quizSource.quizIds : [],
    playerLimit:  playerLimit ?? DEFAULT_PLAYER_LIMIT,
    status:       'waiting',
    players:      {},
    questionIds,
    currentIndex: 0,
    startTime:    null,
  };

  const countKey = highestRole === Roles.STUDENT
    ? 'rooms:count:student'
    : highestRole === Roles.TEACHER
      ? 'rooms:count:teacher'
      : 'rooms:count:unlimited';
  const cap = highestRole === Roles.STUDENT
    ? caps.student
    : highestRole === Roles.TEACHER
      ? caps.teacher
      : 0;

  const reservation = await redis.eval(
    RESERVE_ROOM_CAPACITY_SCRIPT,
    [`rooms:hosting:${hostId}`, countKey, `room:${roomCode}`, roomMembershipKey(hostId)],
    [highestRole, roomCode, String(cap), JSON.stringify(roomState)]
  );
  const reservationResult = typeof reservation === 'string'
    ? JSON.parse(reservation)
    : reservation;

  if (!reservationResult.ok) {
    if (reservationResult.reason === 'room_code_taken') {
      throw new AppError('The generated room code was just taken. Please try creating the room again.', 409);
    }
    if (reservationResult.reason === 'active_room') {
      throw new AppError('You already have an active room. End your current session before creating a new one.', 409);
    }
    if (reservationResult.reason === 'account_in_room') {
      throw new AppError('This account is already in another multiplayer room. Leave that room before creating a new one.', 409);
    }
    throw new AppError('The room limit has been reached. Please try again later.', 429);
  }

  try {
    const { error } = await supabase.rpc('create_game_session_with_questions', {
      p_room_code: roomCode,
      p_host_id: hostId,
      p_quiz_id: roomState.quizId,
      p_mode: roomState.mode,
      p_is_public: roomState.isPublic,
      p_player_limit: roomState.playerLimit,
      p_question_ids: roomState.questionIds,
    });

    if (error) throw error;
  } catch (error) {
    await releaseRoomCapacity(roomCode, roomState);
    await redis.del(`room:${roomCode}`);
    await releaseRoomMembership(hostId, roomCode);
    throw error;
  }

  return { id: roomCode, code: roomCode, roomCode, ...roomState };
}

export async function closeRoom(roomCode, hostId, hostRoles, expectedSocketId = '', requireDisconnected = false, requireEmpty = false) {
  const raw = await redis.get(`room:${roomCode}`);
  if (!raw) {
    throw new AppError('Room not found or has already expired.', 404);
  }

  const room = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const ownerId = room.ownerId ?? room.hostId;
  const fallbackRole = room.hostRole ?? resolveHighestRole(hostRoles);
  const result = await redis.eval(
    CLOSE_ROOM_SCRIPT,
    [
      `room:${roomCode}`,
      `rooms:hosting:${ownerId}`,
      'rooms:count:student',
      'rooms:count:teacher',
    ],
    [hostId, roomCode, fallbackRole, '', expectedSocketId, requireDisconnected ? '1' : '0', requireEmpty ? '1' : '0', String(Date.now()), String(RECONNECT_WINDOW_MS)]
  );

  const parsed = typeof result === 'string' ? JSON.parse(result) : result;
  if (!parsed.ok && parsed.reason === 'host_changed') {
    throw new AppError('Only the current room host can close this room.', 403);
  }
  if (!parsed.ok && parsed.reason === 'socket_changed') {
    throw new AppError('This room connection is no longer active.', 409);
  }
  if (!parsed.ok && parsed.reason === 'connected_players_remain') {
    throw new AppError('The room still has connected players and cannot be closed.', 409);
  }
  if (!parsed.ok && parsed.reason === 'room_not_closable') {
    throw new AppError('The room is already being finalized or has ended.', 409);
  }
  if (parsed.ok) {
    await Promise.allSettled([
      releaseRoomMembership(ownerId, roomCode),
      ...Object.keys(parsed.room?.players ?? room.players ?? {}).map(userId => releaseRoomMembership(userId, roomCode)),
    ]);
    await markSessionAbandoned(roomCode);
  }
  return parsed;
}

export async function closeRoomIfEmpty(roomCode) {
  let room;
  try {
    room = await getRoomState(roomCode);
  } catch (error) {
    if (error?.status === 404) return null;
    throw error;
  }

  if (room.status !== 'waiting' && room.status !== 'in_progress') return null;

  const result = await closeRoom(roomCode, room.hostId, [], '', false, true);
  return result?.ok === true ? room : null;
}

export async function abandonMissingRoom(roomCode, ownerId) {
  const hostRoles = await roleRepository.findRoleNamesByUserId(ownerId);
  await releaseRoomCapacity(roomCode, { ownerId, hostId: ownerId, hostRole: resolveHighestRole(hostRoles) });
  await markSessionAbandoned(roomCode);
}

async function markSessionAbandoned(roomCode) {
  await retryWrite(async () => {
    const { error } = await supabase
      .from('game_sessions')
      .update({ status: 'abandoned', ended_at: new Date().toISOString() })
      .eq('room_code', roomCode)
      .in('status', ['waiting', 'in_progress', 'finishing']);

    if (error) throw error;
  });
}

export async function releaseRoomCapacity(roomCode, room) {
  const ownerId = room.ownerId ?? room.hostId;
  const hostRoles = room.hostRole
    ? [room.hostRole]
    : await roleRepository.findRoleNamesByUserId(ownerId);
  const highestRole = room.hostRole ?? resolveHighestRole(hostRoles);

  const released = await redis.eval(
    RELEASE_ROOM_CAPACITY_SCRIPT,
    [
      `rooms:hosting:${ownerId}`,
      'rooms:count:student',
      'rooms:count:teacher',
    ],
    [roomCode, highestRole]
  );
  await releaseRoomMembership(ownerId, roomCode);
  return released;
}

export async function consumeRoomJoinAttempt(userId) {
  const count = await redis.eval(
    ROOM_JOIN_RATE_LIMIT_SCRIPT,
    [`room:join-attempts:${userId}`],
    ['60']
  );
  return Number(count) <= 10;
}

export async function getRoomState(roomCode) {
  const raw = await redis.get(`room:${roomCode}`);
  if (!raw) throw new AppError('Room not found.', 404);
  return typeof raw === 'string' ? JSON.parse(raw) : raw;
}

export async function updateLobbySettings(roomCode, hostId, updates, socketId) {
  const result = await redis.eval(
    UPDATE_LOBBY_SETTINGS_SCRIPT,
    [`room:${roomCode}`],
    [hostId, JSON.stringify(updates), socketId ?? '']
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function setActiveQuestion(roomCode, updates) {
  const result = await redis.eval(
    SET_ACTIVE_QUESTION_SCRIPT,
    [`room:${roomCode}`],
    [JSON.stringify(updates)]
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function updateRoomState(roomCode, updates) {
  const result = await redis.eval(
    UPDATE_ROOM_STATE_SCRIPT,
    [`room:${roomCode}`],
    [JSON.stringify(updates)]
  );

  if (!result) throw new AppError('Room not found.', 404);
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function updateRoomPlayer(roomCode, userId, updates, options = {}) {
  const result = await redis.eval(
    UPDATE_ROOM_PLAYER_SCRIPT,
    [`room:${roomCode}`],
    [
      userId,
      JSON.stringify(updates),
      options.expectedQuestionId ?? '',
      options.expectedStartTime == null ? '' : String(options.expectedStartTime),
      options.rejectIfAnswered ? '1' : '0',
      String(Date.now()),
      options.expectedSocketId ?? '',
      options.rejectIfForfeited ? '1' : '0',
      options.rejectIfQuestionActive ? '1' : '0',
      options.rejectIfFinished ? '1' : '0',
    ]
  );

  const parsed = typeof result === 'string' ? JSON.parse(result) : result;
  return parsed;
}


export async function forfeitRoomPlayer(roomCode, userId, expectedSocketId = '', requireDisconnected = false) {
  const result = parseRedisResult(await redis.eval(
    FORFEIT_ROOM_PLAYER_SCRIPT,
    [`room:${roomCode}`],
    [userId, expectedSocketId, Date.now(), requireDisconnected ? '1' : '0']
  ));
  if (result?.ok) await releaseRoomMembership(userId, roomCode);
  return result;
}

export async function removeRoomPlayer(roomCode, userId, expectedSocketId = '', actorHostId = '', actorSocketId = '', requireDisconnected = false, rejectIfFinished = false) {
  const result = parseRedisResult(await redis.eval(
    REMOVE_ROOM_PLAYER_SCRIPT,
    [`room:${roomCode}`],
    [userId, expectedSocketId, actorHostId, actorSocketId, requireDisconnected ? '1' : '0', rejectIfFinished ? '1' : '0']
  ));
  if (result?.ok) await releaseRoomMembership(userId, roomCode);
  return result;
}


export async function addRoomPlayer(roomCode, userId, player) {
  const result = await redis.eval(
    ADD_ROOM_PLAYER_SCRIPT,
    [`room:${roomCode}`],
    [userId, JSON.stringify(player)]
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}


export async function markSessionStarted(roomCode, startedAt) {
  await retryWrite(async () => {
    const { data, error } = await supabase
      .from('game_sessions')
      .update({
        status: 'in_progress',
        started_at: new Date(startedAt).toISOString(),
        ended_at: null,
      })
      .eq('room_code', roomCode)
      .in('status', ['waiting', 'in_progress'])
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new AppError('The room session record could not be found.', 500);
  });
}

export async function startRoomGame(roomCode, hostId, startedAt, socketId) {
  const result = await redis.eval(
    START_ROOM_GAME_SCRIPT,
    [`room:${roomCode}`],
    [hostId, String(startedAt), socketId ?? '']
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function claimRecoveryTimer(taskKey, lockToken, ttlMs) {
  const result = await redis.eval(
    CLAIM_RECOVERY_TIMER_SCRIPT,
    [
      `room:recovery-timer:${taskKey}`,
      `room:recovery-timer-done:${taskKey}`,
    ],
    [lockToken, String(Math.max(1000, ttlMs))]
  );
  return Number(result);
}

export async function completeRecoveryTimer(taskKey, lockToken, ttlMs = 86_400_000) {
  if (!lockToken) return 0;
  return redis.eval(
    COMPLETE_RECOVERY_TIMER_SCRIPT,
    [
      `room:recovery-timer:${taskKey}`,
      `room:recovery-timer-done:${taskKey}`,
    ],
    [lockToken, String(Math.max(1000, ttlMs))]
  );
}

export async function releaseRecoveryTimer(taskKey, lockToken) {
  if (!lockToken) return 0;
  return redis.eval(
    RELEASE_RECOVERY_TIMER_SCRIPT,
    [`room:recovery-timer:${taskKey}`],
    [lockToken]
  );
}

export async function claimRushQuestionEnd(roomCode, questionIndex, expectedStartTime) {
  const lockToken = randomUUID();
  const result = await redis.eval(
    CLAIM_RUSH_QUESTION_END_SCRIPT,
    [`room:${roomCode}`, `room:question-end-lock:${roomCode}:${questionIndex}:${expectedStartTime}`],
    [String(questionIndex), String(expectedStartTime), lockToken, String(30_000)]
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function markRoomFinishing(roomCode) {
  const lockToken = randomUUID();
  const result = await redis.eval(
    FINISH_ROOM_SCRIPT,
    [
      `room:${roomCode}`,
      `room:finalization-lock:${roomCode}`,
      `room:question-end-lock:${roomCode}:`,
    ],
    [lockToken, String(10 * 60 * 1000)]
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}

export async function renewRoomFinalizationLock(roomCode, lockToken, ttlMs = 600_000) {
  if (!lockToken) return 0;
  return redis.eval(
    RENEW_FINALIZATION_LOCK_SCRIPT,
    [`room:finalization-lock:${roomCode}`],
    [lockToken, String(Math.max(1000, ttlMs))]
  );
}

export async function releaseRoomFinalizationLock(roomCode, lockToken) {
  if (!lockToken) return 0;
  return redis.eval(
    RELEASE_FINALIZATION_LOCK_SCRIPT,
    [`room:finalization-lock:${roomCode}`],
    [lockToken]
  );
}

export async function deleteRoomState(roomCode) {
  return redis.del(`room:${roomCode}`);
}


export async function transferRoomHost(roomCode, currentHostId, expectedSocketId = '', requireDisconnected = false) {
  const result = await redis.eval(
    TRANSFER_ROOM_HOST_SCRIPT,
    [`room:${roomCode}`],
    [currentHostId, expectedSocketId, requireDisconnected ? '1' : '0']
  );
  return typeof result === 'string' ? JSON.parse(result) : result;
}
