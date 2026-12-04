import { createPrivateKey, createPublicKey, randomUUID, sign, verify, timingSafeEqual } from 'node:crypto';
import supabase from '../config/supabase.js';
import * as questionRepository from '../repositories/question.repository.js';
import { assertCanJoinMultiplayer } from './multiplayerAccess.service.js';
import * as resultService from './result.service.js';
import { AppError } from '../middleware/errorHandler.js';

const PACKAGE_TTL_MS = 10 * 60_000;
const JOIN_TICKET_TTL_MS = 60_000;
const MAX_RESULT_PLAYERS = 50;
const MAX_RESULT_QUESTIONS = 500;
const ALLOWED_MODES = new Set(['normal', 'rush']);

function signingKey() {
  const value = process.env.KYU_R_LAN_SIGNING_PRIVATE_KEY;
  if (!value) throw new AppError('LAN signing is not configured on the cloud server.', 503, 'LAN_SIGNING_UNAVAILABLE');
  const key = createPrivateKey(value.replace(/\\n/g, '\n'));
  if (key.asymmetricKeyType !== 'ed25519') throw new AppError('LAN signing key must be Ed25519.', 503, 'LAN_SIGNING_INVALID');
  return key;
}

function signedEnvelope(payload) {
  const bytes = Buffer.from(JSON.stringify(payload));
  if (bytes.length > 1_500_000) throw new AppError('This quiz package is too large for a LAN room. Reduce its question count or content size.', 413, 'LAN_PACKAGE_TOO_LARGE');
  return {
    payload: bytes.toString('base64'),
    signature: sign(null, bytes, signingKey()).toString('base64'),
  };
}

function validateMode(mode) {
  if (!ALLOWED_MODES.has(mode)) throw new AppError('Mode must be normal or rush.', 422);
  return mode;
}

export function assertLanServerKey(value) {
  const expected = process.env.KYU_R_LAN_SERVER_SECRET;
  if (!expected || !/^[a-f0-9]{64}$/i.test(expected)) throw new AppError('LAN server authentication must be configured with a 32-byte hexadecimal secret on the cloud API.', 503, 'LAN_SERVER_AUTH_UNAVAILABLE');
  if (typeof value !== 'string') throw new AppError('A registered LAN server is required to request quiz packages.', 403, 'LAN_SERVER_AUTH_REQUIRED');
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(value);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    throw new AppError('The LAN server credential is invalid.', 403, 'LAN_SERVER_AUTH_INVALID');
  }
}

const DEFAULT_LAN_SERVER_CONFIG = Object.freeze({
  maxRooms: 2,
  maxPlayersPerRoom: 20,
  maxPlayersPerServer: 40,
  allowNewRooms: true,
  allowNewPlayers: true,
});

function normalizeLanServerConfig(row = {}) {
  const config = {
    maxRooms: Number(row.max_rooms ?? DEFAULT_LAN_SERVER_CONFIG.maxRooms),
    maxPlayersPerRoom: Number(row.max_players_per_room ?? DEFAULT_LAN_SERVER_CONFIG.maxPlayersPerRoom),
    maxPlayersPerServer: Number(row.max_players_per_server ?? DEFAULT_LAN_SERVER_CONFIG.maxPlayersPerServer),
    allowNewRooms: row.allow_new_rooms ?? DEFAULT_LAN_SERVER_CONFIG.allowNewRooms,
    allowNewPlayers: row.allow_new_players ?? DEFAULT_LAN_SERVER_CONFIG.allowNewPlayers,
  };
  if (!Number.isInteger(config.maxRooms) || config.maxRooms < 1 || config.maxRooms > 10
    || !Number.isInteger(config.maxPlayersPerRoom) || config.maxPlayersPerRoom < 2 || config.maxPlayersPerRoom > 20
    || !Number.isInteger(config.maxPlayersPerServer) || config.maxPlayersPerServer < 2 || config.maxPlayersPerServer > 200
    || config.maxPlayersPerServer > config.maxRooms * config.maxPlayersPerRoom
    || typeof config.allowNewRooms !== 'boolean' || typeof config.allowNewPlayers !== 'boolean') {
    throw new AppError('The stored LAN server configuration is invalid.', 503, 'LAN_CONFIG_INVALID');
  }
  return config;
}

export async function getLanServerConfig() {
  const { data, error } = await supabase.from('lan_server_config')
    .select('max_rooms, max_players_per_room, max_players_per_server, allow_new_rooms, allow_new_players')
    .eq('id', 1).maybeSingle();
  if (error) throw error;
  if (!data) return { ...DEFAULT_LAN_SERVER_CONFIG };
  return normalizeLanServerConfig(data);
}

export async function updateLanServerConfig(input = {}, updatedBy) {
  const current = await getLanServerConfig();
  const config = normalizeLanServerConfig({
    max_rooms: input.maxRooms ?? current.maxRooms,
    max_players_per_room: input.maxPlayersPerRoom ?? current.maxPlayersPerRoom,
    max_players_per_server: input.maxPlayersPerServer ?? current.maxPlayersPerServer,
    allow_new_rooms: input.allowNewRooms ?? current.allowNewRooms,
    allow_new_players: input.allowNewPlayers ?? current.allowNewPlayers,
  });
  const row = {
    id: 1,
    max_rooms: config.maxRooms,
    max_players_per_room: config.maxPlayersPerRoom,
    max_players_per_server: config.maxPlayersPerServer,
    allow_new_rooms: config.allowNewRooms,
    allow_new_players: config.allowNewPlayers,
    updated_by: updatedBy,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from('lan_server_config').upsert(row, { onConflict: 'id' })
    .select('max_rooms, max_players_per_room, max_players_per_server, allow_new_rooms, allow_new_players, updated_at')
    .single();
  if (error) throw error;
  return { ...normalizeLanServerConfig(data), updatedAt: data.updated_at };
}

export async function issueQuizPackage(hostId, { quizId, mode = 'rush', playerLimit }, { includeAnswerKey = true } = {}) {
  validateMode(mode);
  if (typeof quizId !== 'string' || quizId.length > 64) throw new AppError('A valid quiz ID is required.', 422);
  const serverConfig = await getLanServerConfig();
  const requestedPlayerLimit = playerLimit == null ? serverConfig.maxPlayersPerRoom : playerLimit;
  if (!Number.isSafeInteger(requestedPlayerLimit) || requestedPlayerLimit < 2 || requestedPlayerLimit > serverConfig.maxPlayersPerRoom) {
    throw new AppError(`Player limit must be between 2 and ${serverConfig.maxPlayersPerRoom} under the current Developer settings.`, 422, 'LAN_PLAYER_LIMIT_INVALID');
  }
  if (!serverConfig.allowNewRooms) throw new AppError('New LAN rooms are currently disabled by a Developer.', 403, 'LAN_ROOMS_DISABLED');
  await assertCanJoinMultiplayer(hostId);

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('id, owner_id, title, status')
    .eq('id', quizId)
    .maybeSingle();
  if (quizError) throw quizError;
  if (!quiz || quiz.status !== 'published') throw new AppError('Only published quizzes can be used for LAN multiplayer.', 404);

  const rows = await questionRepository.findQuestionsByQuizId(quizId);
  if (!rows.length || rows.length > MAX_RESULT_QUESTIONS) {
    throw new AppError('The selected quiz must contain between 1 and 500 questions.', 422);
  }

  const allowedDifficulties = new Set(['Easy', 'Medium', 'Hard', 'Expert']);
  const questions = rows.map((row) => {
    const choices = (row.answer_choices ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((choice) => ({ id: choice.id, text: choice.text }));
    const correct = (row.answer_choices ?? []).filter((choice) => choice.is_correct);
    if (typeof row.text !== 'string' || !allowedDifficulties.has(row.difficulty)
      || choices.length < 2 || choices.length > 8 || correct.length !== 1
      || new Set(choices.map(choice => choice.id)).size !== choices.length) {
      throw new AppError('The quiz contains a question with invalid answer choices.', 422);
    }
    const question = {
      id: row.id,
      type: row.type,
      text: row.text,
      difficulty: row.difficulty,
      choices,
    };
    if (includeAnswerKey) {
      question.explanation = row.explanation ?? null;
      question.correctChoiceId = correct[0].id;
    }
    return question;
  });

  const now = Date.now();
  const grantId = randomUUID();
  const expiresAt = now + PACKAGE_TTL_MS;
  const { error: grantError } = await supabase.rpc('create_lan_room_grant', {
    p_grant_id: grantId,
    p_host_id: hostId,
    p_quiz_id: quizId,
    p_mode: mode,
    p_player_limit: requestedPlayerLimit,
    p_expires_at: new Date(expiresAt).toISOString(),
    p_max_rooms: serverConfig.maxRooms,
  });
  if (grantError?.message?.includes('LAN_ROOM_LIMIT_REACHED')) {
    throw new AppError('This host has reached the current Developer room limit.', 409, 'LAN_ROOM_LIMIT_REACHED');
  }
  if (grantError) throw grantError;

  return {
    grantId,
    mode,
    playerLimit: requestedPlayerLimit,
    quizPackage: signedEnvelope({
      type: 'kyur_lan_quiz',
      grantId,
      hostId,
      quizId,
      title: quiz.title,
      mode,
      playerLimit: requestedPlayerLimit,
      issuedAt: now,
      expiresAt,
      questions,
    }),
  };
}

export async function registerRoom(hostId, { grantId, roomCode }) {
  if (typeof grantId !== 'string' || typeof roomCode !== 'string' || !/^\d{6}$/.test(roomCode)) {
    throw new AppError('A valid grant ID and room code are required.', 422);
  }
  const { data: grant, error } = await supabase.from('lan_room_grants')
    .select('id, host_id, expires_at, room_code, completed_at')
    .eq('id', grantId).maybeSingle();
  if (error) throw error;
  if (!grant || grant.host_id !== hostId || grant.completed_at || new Date(grant.expires_at).getTime() <= Date.now()) {
    throw new AppError('This LAN room grant is invalid or expired.', 403, 'LAN_GRANT_INVALID');
  }
  if (grant.room_code && grant.room_code !== roomCode) {
    throw new AppError('This authorization has already been used for another room.', 409, 'LAN_GRANT_ALREADY_USED');
  }
  if (!grant.room_code) {
    const { data, error: updateError } = await supabase.from('lan_room_grants')
      .update({ room_code: roomCode }).eq('id', grantId).eq('host_id', hostId)
      .is('room_code', null).select('room_code').maybeSingle();
    if (updateError) throw updateError;
    if (!data) {
      const { data: current, error: lookupError } = await supabase.from('lan_room_grants')
        .select('room_code').eq('id', grantId).single();
      if (lookupError) throw lookupError;
      if (current.room_code !== roomCode) throw new AppError('This authorization was claimed by another room.', 409);
    }
  }
  const { error: hostPlayerError } = await supabase.from('lan_room_players').upsert({
    grant_id: grantId,
    user_id: hostId,
    role: 'host',
    status: 'joined',
    joined_at: new Date().toISOString(),
  }, { onConflict: 'grant_id,user_id' });
  if (hostPlayerError) throw hostPlayerError;

  return { registered: true, roomCode };
}

export async function issueJoinTicket(userId, { grantId, roomCode }) {
  if (typeof grantId !== 'string' || typeof roomCode !== 'string' || !/^\d{6}$/.test(roomCode)) {
    throw new AppError('A valid room code and grant ID are required.', 422);
  }
  await assertCanJoinMultiplayer(userId);
  const { data: grant, error } = await supabase
    .from('lan_room_grants')
    .select('id, quiz_id, mode, expires_at, player_limit, completed_at, room_code')
    .eq('id', grantId)
    .maybeSingle();
  if (error) throw error;
  if (!grant || grant.completed_at || grant.room_code !== roomCode || new Date(grant.expires_at).getTime() <= Date.now()) {
    throw new AppError('This LAN room authorization has expired.', 404, 'LAN_GRANT_EXPIRED');
  }

  const { error: participantError } = await supabase.from('lan_room_players').upsert({
    grant_id: grantId,
    user_id: userId,
    role: 'player',
    status: 'pending',
  }, { onConflict: 'grant_id,user_id', ignoreDuplicates: true });
  if (participantError) throw participantError;

  const now = Date.now();
  return {
    joinTicket: signedEnvelope({
      type: 'kyur_lan_join',
      grantId,
      roomCode,
      userId,
      issuedAt: now,
      expiresAt: now + JOIN_TICKET_TTL_MS,
    }),
  };
}

function isUuid(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function ingestResults(uploaderId, result, { trustedServer = false } = {}) {
  if (!result || !isUuid(result.resultId) || !isUuid(result.grantId)
    || !/^\d{6}$/.test(String(result.code ?? ''))
    || !Array.isArray(result.questionIds) || !Array.isArray(result.rankings)
    || result.questionIds.length < 1 || result.questionIds.length > MAX_RESULT_QUESTIONS
    || result.rankings.length < 1 || result.rankings.length > MAX_RESULT_PLAYERS) {
    throw new AppError('The LAN result payload is malformed.', 422);
  }

  const { data: grant, error: grantError } = await supabase
    .from('lan_room_grants')
    .select('id, host_id, quiz_id, mode, player_limit, expires_at, room_code, completed_at, result_id')
    .eq('id', result.grantId)
    .maybeSingle();
  if (grantError) throw grantError;
  if (!grant || grant.host_id !== result.hostId || grant.quiz_id !== result.quizId || grant.mode !== result.mode || grant.room_code !== result.code
    || (grant.result_id && grant.result_id !== result.resultId)
    || (grant.completed_at && grant.result_id !== result.resultId)) {
    throw new AppError('This account is not authorized to upload results for this LAN room.', 403, 'LAN_RESULT_FORBIDDEN');
  }

  const { data: admittedPlayers, error: admittedPlayersError } = await supabase
    .from('lan_room_players')
    .select('user_id')
    .eq('grant_id', result.grantId);
  if (admittedPlayersError) throw admittedPlayersError;
  const admittedUserIds = new Set((admittedPlayers ?? []).map(player => player.user_id));
  if (!admittedUserIds.has(grant.host_id)
    || result.rankings.some(player => !admittedUserIds.has(player?.userId))) {
    throw new AppError('The result contains an account that was not registered for this LAN room.', 403, 'LAN_RESULT_PARTICIPANT_FORBIDDEN');
  }

  if (new Set(result.rankings.map(player => player?.userId)).size !== result.rankings.length) {
    throw new AppError('The LAN result participant list is invalid.', 422);
  }
  if (!trustedServer && !result.rankings.some(player => player?.userId === uploaderId)) {
    throw new AppError('Only a participant in this LAN match can submit its results.', 403, 'LAN_RESULT_FORBIDDEN');
  }
  const uniqueQuestions = [...new Set(result.questionIds)];
  if (uniqueQuestions.length !== result.questionIds.length || result.questionCount !== uniqueQuestions.length) {
    throw new AppError('The result question list is invalid.', 422);
  }
  const { data: expectedQuestions, error: expectedQuestionError } = await supabase
    .from('questions').select('id').eq('quiz_id', grant.quiz_id).order('position', { ascending: true });
  if (expectedQuestionError) throw expectedQuestionError;
  const expectedQuestionIds = (expectedQuestions ?? []).map(question => question.id);
  if (expectedQuestionIds.length !== uniqueQuestions.length
    || expectedQuestionIds.some((questionId, index) => questionId !== uniqueQuestions[index])) {
    throw new AppError('The result must include the complete authorized quiz question set.', 422);
  }
  const { data: questions, error: questionError } = await supabase
    .from('questions')
    .select('id, quiz_id, difficulty, answer_choices ( id, is_correct )')
    .in('id', uniqueQuestions);
  if (questionError) throw questionError;
  if ((questions ?? []).length !== uniqueQuestions.length || questions.some((question) => question.quiz_id !== grant.quiz_id)) {
    throw new AppError('The result contains questions outside the authorized quiz.', 422);
  }

  const questionById = new Map((questions ?? []).map(question => [question.id, question]));
  const questionMap = new Map((questions ?? []).map((question) => [
    question.id,
    new Map((question.answer_choices ?? []).map((choice) => [choice.id, choice.is_correct])),
  ]));
  const seenUsers = new Set();
  if (result.rankings.length > grant.player_limit || result.hostId !== grant.host_id
    || !Number.isFinite(result.startedAt) || !Number.isFinite(result.finishedAt)
    || result.finishedAt < result.startedAt) {
    throw new AppError('The LAN match metadata is invalid.', 422);
  }
  const basePoints = { Easy: 500, Medium: 1000, Hard: 1500, Expert: 2000 };
  const normalizedRankings = result.rankings.map((player) => {
    if (!player || typeof player.userId !== 'string' || player.userId.length > 128 || seenUsers.has(player.userId)
      || !Number.isSafeInteger(player.score) || player.score < 0
      || !Number.isSafeInteger(player.correctCount) || player.correctCount < 0
      || !Number.isSafeInteger(player.incorrectCount) || player.incorrectCount < 0
      || !Array.isArray(player.questionIds) || player.questionIds.length !== uniqueQuestions.length
      || new Set(player.questionIds).size !== uniqueQuestions.length
      || player.questionIds.some(questionId => !uniqueQuestions.includes(questionId))
      || (result.mode === 'rush' && player.questionIds.some((questionId, index) => questionId !== uniqueQuestions[index]))
      || !player.submittedAnswers || typeof player.submittedAnswers !== 'object' || Array.isArray(player.submittedAnswers)
      || !Number.isFinite(player.finishedAt) || player.finishedAt < result.startedAt || player.finishedAt > result.finishedAt
      || !player.answerResults || typeof player.answerResults !== 'object' || Array.isArray(player.answerResults)
      || Object.keys(player.submittedAnswers).some(questionId => !uniqueQuestions.includes(questionId))
      || Object.keys(player.answerResults).some(questionId => !uniqueQuestions.includes(questionId))) {
      throw new AppError('A player result is invalid.', 422);
    }
    seenUsers.add(player.userId);
    let correctCount = 0;
    let incorrectCount = 0;
    let totalScore = 0;
    for (const questionId of uniqueQuestions) {
      const choiceId = player.submittedAnswers[questionId];
      const outcome = player.answerResults[questionId];
      const question = questionById.get(questionId);
      const points = outcome?.points;
      if (!outcome || !Number.isSafeInteger(points) || points < 0) {
        throw new AppError('A per-question result record is missing or invalid.', 422);
      }
      if (choiceId == null) {
        if (outcome.timedOut === true) {
          if (outcome.isCorrect !== false || points !== 0 || !Number.isSafeInteger(outcome.timeLimitMs)
            || outcome.timeLimitMs < 20_000 || outcome.timeLimitMs > 300_000) throw new AppError('Timeout records cannot award points.', 422);
          incorrectCount += 1;
        } else {
          throw new AppError('Every completed-match question must have an answer or a timeout record.', 422);
        }
      } else {
        const correctness = questionMap.get(questionId)?.get(choiceId);
        if (correctness === undefined) throw new AppError('A submitted choice does not belong to its question.', 422);
        if (outcome.isCorrect !== correctness || outcome.timedOut !== false) {
          throw new AppError('The answer outcome does not match the quiz answer key.', 422);
        }
        if (correctness) {
          correctCount += 1;
          const base = basePoints[question.difficulty] ?? 0;
          let expectedPoints;
          if (grant.mode === 'rush') {
            const remainingMs = outcome.remainingMs;
            const timeLimitMs = outcome.timeLimitMs;
            if (!Number.isSafeInteger(remainingMs) || !Number.isSafeInteger(timeLimitMs)
              || timeLimitMs < 20_000 || timeLimitMs > 300_000 || remainingMs < 0 || remainingMs > timeLimitMs) {
              throw new AppError('Rush scoring timing data is invalid.', 422);
            }
            expectedPoints = Math.floor(base * (0.7 + 0.3 * (remainingMs / timeLimitMs)));
          } else {
            const finishPosition = outcome.finishPosition;
            const totalPlayers = outcome.totalPlayers;
            if (!Number.isSafeInteger(finishPosition) || !Number.isSafeInteger(totalPlayers)
              || totalPlayers < 1 || totalPlayers > grant.player_limit
              || finishPosition < 1 || finishPosition > totalPlayers) {
              throw new AppError('Normal scoring position data is invalid.', 422);
            }
            expectedPoints = totalPlayers === 1
              ? base
              : Math.floor(base * (0.7 + 0.3 * ((totalPlayers - finishPosition) / (totalPlayers - 1))));
          }
          if (points !== expectedPoints) throw new AppError('The awarded score does not match the authoritative scoring formula.', 422);
        } else {
          if (points !== 0) throw new AppError('Incorrect answers cannot award points.', 422);
          incorrectCount += 1;
        }
      }
      totalScore += points;
    }
    if (correctCount + incorrectCount !== uniqueQuestions.length
      || correctCount !== player.correctCount || incorrectCount !== player.incorrectCount || totalScore !== player.score) {
      throw new AppError('The submitted score totals do not match the individual answer records.', 422);
    }
    return {
      ...player,
      correctQuestions: uniqueQuestions.filter((questionId) => {
        const choiceId = player.submittedAnswers[questionId];
        return choiceId != null && questionMap.get(questionId)?.get(choiceId) === true;
      }),
      answeredQuestions: uniqueQuestions.filter((questionId) => player.submittedAnswers[questionId] != null
        || player.answerResults?.[questionId]?.timedOut === true),
    };
  });

  const room = {
    resultId: result.resultId,
    grantId: result.grantId,
    hostId: result.hostId,
    quizId: grant.quiz_id,
    mode: grant.mode,
    isPublic: false,
    playerLimit: grant.player_limit,
    questionIds: uniqueQuestions,
    startedAt: result.startedAt,
    players: Object.fromEntries(normalizedRankings.map((player) => [player.userId, {
      ...player,
      questionIds: uniqueQuestions,
    }])),
  };

  await resultService.saveLanGameResults(result.code, room);
  const { error: completionError } = await supabase.from('lan_room_grants')
    .update({ completed_at: new Date().toISOString(), result_id: result.resultId }).eq('id', grant.id).is('completed_at', null);
  if (completionError) throw completionError;
  if (grant.result_id && grant.result_id !== result.resultId) throw new AppError('This LAN grant already has a different completed result.', 409);
  return { resultId: result.resultId, saved: true };
}


export async function getMobileBootstrap(userId) {
  await assertCanJoinMultiplayer(userId);
  const publicKey = createPublicKey(signingKey()).export({ type: 'spki', format: 'pem' });
  return {
    config: await getLanServerConfig(),
    signingPublicKey: publicKey,
  };
}

export async function verifyJoinTicket(hostId, { grantId, roomCode, joinTicket } = {}) {
  await assertCanJoinMultiplayer(hostId);
  if (typeof grantId !== 'string' || typeof roomCode !== 'string'
    || !/^\\d{6}$/.test(roomCode)
    || !joinTicket || typeof joinTicket.payload !== 'string'
    || typeof joinTicket.signature !== 'string'
    || joinTicket.payload.length > 16_384 || joinTicket.signature.length > 1024) {
    throw new AppError('A valid LAN join ticket is required.', 422, 'LAN_JOIN_TICKET_INVALID');
  }

  let ticket;
  try {
    const bytes = Buffer.from(joinTicket.payload, 'base64');
    const signature = Buffer.from(joinTicket.signature, 'base64');
    const publicKey = createPublicKey(signingKey());
    if (!verify(null, bytes, publicKey, signature)) {
      throw new Error('Invalid signature');
    }
    ticket = JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new AppError('The LAN join ticket signature is invalid.', 403, 'LAN_JOIN_TICKET_INVALID');
  }

  const now = Date.now();
  if (ticket?.type !== 'kyur_lan_join'
    || ticket.grantId !== grantId
    || ticket.roomCode !== roomCode
    || typeof ticket.userId !== 'string'
    || !ticket.userId.trim()
    || ticket.userId.length > 128
    || ticket.userId === hostId
    || !Number.isFinite(ticket.issuedAt)
    || !Number.isFinite(ticket.expiresAt)
    || ticket.expiresAt <= now
    || ticket.issuedAt > now + 10_000
    || ticket.expiresAt - ticket.issuedAt > JOIN_TICKET_TTL_MS + 5_000) {
    throw new AppError('The LAN join ticket is invalid or expired.', 403, 'LAN_JOIN_TICKET_INVALID');
  }

  const { data: grant, error: grantError } = await supabase
    .from('lan_room_grants')
    .select('id, host_id, expires_at, room_code, completed_at, player_limit')
    .eq('id', grantId)
    .maybeSingle();
  if (grantError) throw grantError;
  if (!grant || grant.host_id !== hostId || grant.room_code !== roomCode
    || grant.completed_at || new Date(grant.expires_at).getTime() <= now) {
    throw new AppError('The LAN room is no longer accepting players.', 403, 'LAN_GRANT_INVALID');
  }

  const serverConfig = await getLanServerConfig();
  if (!serverConfig.allowNewPlayers) {
    throw new AppError('New LAN players are currently disabled by a Developer.', 403, 'LAN_PLAYERS_DISABLED');
  }
  const { data: activeGrants, error: activeGrantsError } = await supabase
    .from('lan_room_grants')
    .select('id')
    .eq('host_id', hostId)
    .is('completed_at', null)
    .gt('expires_at', new Date(now).toISOString());
  if (activeGrantsError) throw activeGrantsError;
  const activeGrantIds = (activeGrants ?? []).map(item => item.id);
  if (!activeGrantIds.includes(grantId)) {
    throw new AppError('This LAN room is no longer active.', 403, 'LAN_GRANT_INVALID');
  }

  const { data: roomPlayers, error: roomPlayersError } = await supabase
    .from('lan_room_players')
    .select('user_id')
    .eq('grant_id', grantId)
    .eq('status', 'joined');
  if (roomPlayersError) throw roomPlayersError;
  const alreadyJoined = (roomPlayers ?? []).some(player => player.user_id === ticket.userId);

  const { data: allPlayers, error: allPlayersError } = await supabase
    .from('lan_room_players')
    .select('grant_id, user_id')
    .in('grant_id', activeGrantIds)
    .eq('status', 'joined');
  if (allPlayersError) throw allPlayersError;
  if ((allPlayers ?? []).some(player => player.user_id === ticket.userId && player.grant_id !== grantId)) {
    throw new AppError('This account is already participating in another room on this host.', 409, 'LAN_PLAYER_ALREADY_IN_ROOM');
  }
  if (!alreadyJoined && roomPlayers.length >= grant.player_limit) {
    throw new AppError('This LAN room has reached its player limit.', 409, 'LAN_ROOM_FULL');
  }
  if (!alreadyJoined && allPlayers.length >= serverConfig.maxPlayersPerServer) {
    throw new AppError('This LAN host has reached its total player limit.', 409, 'LAN_SERVER_FULL');
  }

  await assertCanJoinMultiplayer(ticket.userId);
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id, username, display_name, email, avatar_url')
    .eq('id', ticket.userId)
    .maybeSingle();
  if (userError) throw userError;
  if (!user || String(user.email ?? '').toLowerCase().endsWith('@deleted.invalid')) {
    throw new AppError('This player account is no longer available.', 403, 'LAN_PLAYER_UNAVAILABLE');
  }

  const { error: participantError } = await supabase.from('lan_room_players').upsert({
    grant_id: grantId,
    user_id: user.id,
    role: 'player',
    status: 'joined',
    joined_at: new Date().toISOString(),
  }, { onConflict: 'grant_id,user_id' });
  if (participantError) throw participantError;

  return {
    valid: true,
    grantId,
    roomCode,
    expiresAt: ticket.expiresAt,
    player: {
      userId: user.id,
      username: user.username ?? null,
      displayName: user.display_name || user.username || 'Kyu-R player',
      avatarUrl: user.avatar_url ?? null,
    },
  };
}


export async function verifyMobileQuizPackage(userId, { grantId, roomCode, quizPackage } = {}) {
  await assertCanJoinMultiplayer(userId);
  if (typeof grantId !== 'string' || typeof roomCode !== 'string'
    || !/^\\d{6}$/.test(roomCode)
    || !quizPackage || typeof quizPackage.payload !== 'string'
    || typeof quizPackage.signature !== 'string'
    || quizPackage.payload.length > 2_000_000 || quizPackage.signature.length > 1024) {
    throw new AppError('A valid signed mobile quiz package is required.', 422, 'LAN_QUIZ_PACKAGE_INVALID');
  }

  let payload;
  try {
    const bytes = Buffer.from(quizPackage.payload, 'base64');
    const signature = Buffer.from(quizPackage.signature, 'base64');
    const publicKey = createPublicKey(signingKey());
    if (!verify(null, bytes, publicKey, signature)) throw new Error('Invalid signature');
    payload = JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new AppError('The mobile quiz package signature is invalid.', 403, 'LAN_QUIZ_PACKAGE_INVALID');
  }

  const now = Date.now();
  if (payload?.type !== 'kyur_lan_quiz'
    || payload.grantId !== grantId
    || typeof payload.hostId !== 'string'
    || typeof payload.quizId !== 'string'
    || !['normal', 'rush'].includes(payload.mode)
    || !Number.isFinite(payload.issuedAt)
    || !Number.isFinite(payload.expiresAt)
    || payload.expiresAt <= now
    || payload.issuedAt > now + 30_000
    || payload.expiresAt - payload.issuedAt > PACKAGE_TTL_MS + 5_000
    || !Number.isSafeInteger(payload.playerLimit)
    || !Array.isArray(payload.questions)
    || payload.questions.length < 1
    || payload.questions.length > MAX_RESULT_QUESTIONS
    || payload.questions.some(question => question?.correctChoiceId !== undefined || question?.explanation !== undefined)) {
    throw new AppError('The mobile quiz package is invalid, expired, or contains protected answer data.', 403, 'LAN_QUIZ_PACKAGE_INVALID');
  }

  const { data: grant, error: grantError } = await supabase
    .from('lan_room_grants')
    .select('id, host_id, quiz_id, mode, player_limit, expires_at, room_code, completed_at')
    .eq('id', grantId)
    .maybeSingle();
  if (grantError) throw grantError;
  if (!grant || grant.host_id !== payload.hostId || grant.quiz_id !== payload.quizId
    || grant.mode !== payload.mode || grant.player_limit !== payload.playerLimit
    || grant.room_code !== roomCode || grant.completed_at
    || new Date(grant.expires_at).getTime() <= now
    || Math.abs(new Date(grant.expires_at).getTime() - payload.expiresAt) > 1_000) {
    throw new AppError('This signed quiz package does not belong to the active room.', 403, 'LAN_QUIZ_PACKAGE_INVALID');
  }

  const { data: participant, error: participantError } = await supabase
    .from('lan_room_players')
    .select('user_id, status')
    .eq('grant_id', grantId)
    .eq('user_id', userId)
    .maybeSingle();
  if (participantError) throw participantError;
  if (!participant || participant.status !== 'joined') {
    throw new AppError('The host has not admitted you to this LAN room.', 403, 'LAN_RESULT_FORBIDDEN');
  }

  return { quizPackage: payload };
}
