import { randomInt, randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { calculateNormalScore, calculateRushScore } from './scoring.js';

const ROOM_CODE_LENGTH = 6;
const RECONNECT_GRACE_MS = 30_000;
const MAX_QUESTION_DURATION_MS = 300_000;

function makeRoomCode(existing) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const code = String(randomInt(0, 10 ** ROOM_CODE_LENGTH)).padStart(ROOM_CODE_LENGTH, '0');
    if (!existing.has(code)) return code;
  }
  throw new Error('Could not allocate a unique room code.');
}

function publicPlayer(player) {
  return {
    userId: player.userId,
    displayName: player.displayName,
    picture: player.picture,
    connected: player.connected,
    score: player.score,
    correctCount: player.correctCount,
    joinedAt: player.joinedAt,
  };
}

function publicRoom(room) {
  return {
    code: room.code,
    grantId: room.grantId,
    playerLimit: room.playerLimit,
    ownerId: room.ownerId,
    status: room.status,
    mode: room.mode,
    quizId: room.quiz.quizId,
    quizTitle: room.quiz.title ?? 'Quiz',
    questionCount: room.quiz.questions.length,
    currentIndex: room.currentIndex,
    players: [...room.players.values()].map(publicPlayer),
    createdAt: room.createdAt,
  };
}

export class RoomManager extends EventEmitter {
  #rooms = new Map();
  #userRooms = new Map();
  #timers = new Map();
  #config = {
    maxRooms: 2,
    maxPlayersPerRoom: 20,
    maxPlayersPerServer: 40,
    allowNewRooms: true,
    allowNewPlayers: true,
  };

  setConfig(config = {}) {
    const next = {
      maxRooms: Number(config.maxRooms),
      maxPlayersPerRoom: Number(config.maxPlayersPerRoom),
      maxPlayersPerServer: Number(config.maxPlayersPerServer),
      allowNewRooms: config.allowNewRooms,
      allowNewPlayers: config.allowNewPlayers,
    };
    if (!Number.isInteger(next.maxRooms) || next.maxRooms < 1 || next.maxRooms > 10
      || !Number.isInteger(next.maxPlayersPerRoom) || next.maxPlayersPerRoom < 2 || next.maxPlayersPerRoom > 20
      || !Number.isInteger(next.maxPlayersPerServer) || next.maxPlayersPerServer < 2 || next.maxPlayersPerServer > 200
      || next.maxPlayersPerServer > next.maxRooms * next.maxPlayersPerRoom
      || typeof next.allowNewRooms !== 'boolean' || typeof next.allowNewPlayers !== 'boolean') {
      throw new Error('The cloud returned an invalid LAN server configuration.');
    }
    this.#config = next;
    return { ...this.#config };
  }

  getConfig() {
    return { ...this.#config };
  }

  getActiveRoomCount() {
    return [...this.#rooms.values()].filter(room => ['waiting', 'playing'].includes(room.status)).length;
  }

  getActivePlayerCount() {
    return [...this.#rooms.values()]
      .filter(room => ['waiting', 'playing'].includes(room.status))
      .reduce((total, room) => total + room.players.size, 0);
  }

  createRoom(user, quiz, options = {}) {
    const mode = quiz.mode ?? options.mode ?? 'rush';
    if (!['normal', 'rush'].includes(mode) || (quiz.mode && options.mode && options.mode !== quiz.mode)) throw new Error('Unsupported game mode or signed package mismatch.');
    if (!this.#config.allowNewRooms) throw new Error('New LAN rooms are currently disabled by a Developer.');
    if (this.getActiveRoomCount() >= this.#config.maxRooms) throw new Error('This LAN server has reached its room limit.');
    if (this.getActivePlayerCount() >= this.#config.maxPlayersPerServer) throw new Error('This LAN server has reached its player limit.');
    if (this.#userRooms.has(user.userId)) throw new Error('You are already in a room.');
    const requestedPlayerLimit = Number(quiz.playerLimit ?? options.playerLimit ?? this.#config.maxPlayersPerRoom);
    if (!Number.isInteger(requestedPlayerLimit) || requestedPlayerLimit < 2 || requestedPlayerLimit > this.#config.maxPlayersPerRoom) {
      throw new Error('The authorized room player limit exceeds the current Developer settings.');
    }
    const code = makeRoomCode(this.#rooms);
    const room = {
      code,
      resultId: randomUUID(),
      grantId: quiz.grantId,
      playerLimit: requestedPlayerLimit,
      hostId: user.userId,
      ownerId: user.userId,
      status: 'waiting',
      mode,
      quiz,
      currentIndex: -1,
      questionStartedAt: null,
      startedAt: null,
      finishedAt: null,
      questionDurationMs: Math.min(Math.max(Number(options.questionDurationMs) || 30_000, 20_000), MAX_QUESTION_DURATION_MS),
      players: new Map(),
      createdAt: Date.now(),
    };
    this.#rooms.set(code, room);
    this.#addPlayer(room, user);
    return publicRoom(room);
  }

  joinRoom(code, user) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'waiting') throw new Error('Room is unavailable.');
    if (!this.#config.allowNewPlayers) throw new Error('New players are currently disabled by a Developer.');
    if (room.players.size >= room.playerLimit) throw new Error('This room is full.');
    if (this.getActivePlayerCount() >= this.#config.maxPlayersPerServer) throw new Error('This LAN server has reached its player limit.');
    if (this.#userRooms.has(user.userId)) throw new Error('You are already in a room.');
    this.#addPlayer(room, user);
    return publicRoom(room);
  }

  #addPlayer(room, user) {
    room.players.set(user.userId, {
      userId: user.userId,
      displayName: user.displayName,
      picture: user.picture,
      connected: true,
      joinedAt: Date.now(),
      disconnectedAt: null,
      score: 0,
      correctCount: 0,
      incorrectCount: 0,
      answeredQuestions: new Set(),
      submittedAnswers: {},
      answerResults: {},
      correctQuestions: [],
      finishedAt: null,
      currentIndex: 0,
      currentQuestionId: null,
      questionStartedAt: null,
    });
    this.#userRooms.set(user.userId, room.code);
  }

  leaveRoom(code, userId) {
    const room = this.#rooms.get(String(code));
    if (!room || !room.players.has(userId)) return null;
    room.players.delete(userId);
    this.#userRooms.delete(userId);
    if (room.ownerId === userId) {
      const nextOwner = [...room.players.values()].filter(p => p.connected).sort((a, b) => a.joinedAt - b.joinedAt)[0];
      room.ownerId = nextOwner?.userId ?? null;
    }
    if (room.players.size === 0) {
      this.closeRoom(room.code);
      return null;
    }
    if (room.status === 'playing' && room.mode === 'normal') {
      this.#finishNormalRoomIfReady(room);
    } else if (room.status === 'playing' && room.mode === 'rush') {
      const activeQuestion = room.quiz.questions[room.currentIndex];
      const remainingPlayers = [...room.players.values()];
      if (activeQuestion && remainingPlayers.every(player => player.answeredQuestions.has(activeQuestion.id))) {
        this.advanceQuestion(code, 'player-left');
      }
    }
    return publicRoom(room);
  }

  disconnectUser(userId) {
    const code = this.#userRooms.get(userId);
    const room = code && this.#rooms.get(code);
    const player = room?.players.get(userId);
    if (!player) return null;
    player.connected = false;
    player.disconnectedAt = Date.now();
    this.#scheduleDisconnectExpiry(room, player);
    return publicRoom(room);
  }

  #scheduleDisconnectExpiry(room, player) {
    const key = `${room.code}:${player.userId}`;
    clearTimeout(this.#timers.get(key));
    const disconnectedAt = player.disconnectedAt ?? Date.now();
    const remaining = Math.max(0, RECONNECT_GRACE_MS - (Date.now() - disconnectedAt));
    const timer = setTimeout(() => {
      const currentRoom = this.#rooms.get(room.code);
      const currentPlayer = currentRoom?.players.get(player.userId);
      if (currentPlayer && !currentPlayer.connected && currentPlayer.disconnectedAt === disconnectedAt) {
        const updatedRoom = this.leaveRoom(room.code, player.userId);
        this.emit('player-left', { code: room.code, userId: player.userId, room: updatedRoom });
      }
    }, remaining);
    timer.unref?.();
    this.#timers.set(key, timer);
  }

  reconnectUser(code, user) {
    const room = this.#rooms.get(String(code));
    const player = room?.players.get(user.userId);
    if (!player || player.connected || Date.now() - player.disconnectedAt > RECONNECT_GRACE_MS) {
      throw new Error('The reconnect window has expired.');
    }
    const timerKey = `${code}:${user.userId}`;
    clearTimeout(this.#timers.get(timerKey));
    this.#timers.delete(timerKey);
    player.connected = true;
    player.disconnectedAt = null;
    return publicRoom(room);
  }

  startRoom(code, userId) {
    const room = this.#rooms.get(String(code));
    if (!room || room.ownerId !== userId) throw new Error('Only the room owner can start the game.');
    if (room.status !== 'waiting') throw new Error('The game has already started.');
    const connectedPlayers = [...room.players.values()].filter(player => player.connected);
    if (connectedPlayers.length < 2) throw new Error('At least two connected players are required.');
    room.status = 'playing';
    room.startedAt = Date.now();
    room.currentIndex = 0;
    if (room.mode === 'rush') {
      this.#startQuestionTimer(room);
      this.#emitQuestion(room);
    } else {
      for (const player of room.players.values()) {
        player.questionOrder = room.quiz.questions.map((_, index) => index);
        for (let index = player.questionOrder.length - 1; index > 0; index--) {
          const randomIndex = randomInt(0, index + 1);
          [player.questionOrder[index], player.questionOrder[randomIndex]] = [player.questionOrder[randomIndex], player.questionOrder[index]];
        }
        player.currentIndex = 0;
        this.#startNormalPlayerQuestion(room, player);
      }
    }
    return this.getRoom(code);
  }

  submitAnswer(code, userId, questionId, choiceId) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing') throw new Error('The game is not active.');
    const player = room.players.get(userId);
    const questionPosition = room.mode === 'normal' ? player?.currentIndex : room.currentIndex;
    const questionIndex = room.mode === 'normal'
      ? (player?.questionOrder?.[questionPosition] ?? questionPosition)
      : questionPosition;
    const question = room.quiz.questions[questionIndex];
    if (!player?.connected || player.finishedAt != null || !question || question.id !== questionId
      || (room.mode === 'normal' && player.currentQuestionId !== questionId)) throw new Error('This answer is not valid for the active question.');
    const startedAt = room.mode === 'normal' ? player.questionStartedAt : room.questionStartedAt;
    if (!Number.isFinite(startedAt) || Date.now() >= startedAt + room.questionDurationMs) {
      throw new Error('The time for this question has expired.');
    }
    if (player.answeredQuestions.has(questionId)) throw new Error('An answer has already been submitted.');
    if (typeof choiceId !== 'string' || choiceId.length > 128) throw new Error('Invalid answer choice.');
    const correct = choiceId === question.correctChoiceId;
    player.answeredQuestions.add(questionId);
    player.submittedAnswers[questionId] = choiceId;
    if (!correct) player.incorrectCount += 1;
    let points = 0;
    let scoringContext = {};
    if (correct) {
      if (room.mode === 'rush') {
        const elapsed = Date.now() - room.questionStartedAt;
        const remainingMs = Math.max(0, room.questionDurationMs - elapsed);
        scoringContext = { remainingMs, timeLimitMs: room.questionDurationMs };
        points = calculateRushScore(question.difficulty, remainingMs, room.questionDurationMs);
      } else {
        const eligiblePlayers = [...room.players.values()];
        const finishPosition = eligiblePlayers.filter(entry => entry.finishedAt != null).length + 1;
        scoringContext = { finishPosition, totalPlayers: eligiblePlayers.length };
        points = calculateNormalScore(question.difficulty, finishPosition, eligiblePlayers.length);
      }
      player.correctCount += 1;
      player.correctQuestions.push(questionId);
      player.score += points;
    }
    player.answerResults[questionId] = { isCorrect: correct, points, score: player.score, timedOut: false, ...scoringContext };
    const allPlayers = [...room.players.values()];
    const allAnswered = room.mode === 'rush' && allPlayers.length > 0
      && allPlayers.every(entry => entry.answeredQuestions.has(questionId));
    const result = {
      userId,
      questionId,
      accepted: true,
      correct,
      points,
      score: player.score,
      answeredCount: allPlayers.filter(entry => entry.answeredQuestions.has(questionId)).length,
      playerCount: allPlayers.length,
      allAnswered,
    };
    if (room.mode === 'rush') {
      this.emit('answer-count', {
        code,
        questionId,
        answeredCount: result.answeredCount,
        playerCount: result.playerCount,
      });
    }
    if (room.mode === 'normal') this.#advanceNormalPlayer(room, player);
    else if (allAnswered) this.advanceQuestion(code, 'all-answered');
    return result;
  }

  #emitQuestion(room, player = null) {
    const questionPosition = player ? player.currentIndex : room.currentIndex;
    const questionIndex = player
      ? (player.questionOrder?.[questionPosition] ?? questionPosition)
      : questionPosition;
    const question = room.quiz.questions[questionIndex];
    if (!question) return;
    const { correctChoiceId, explanation, ...safeQuestion } = question;
    this.emit('question', {
      code: room.code,
      userId: player?.userId ?? null,
      index: questionPosition,
      total: room.quiz.questions.length,
      question: { ...safeQuestion, startedAt: player?.questionStartedAt ?? room.questionStartedAt, durationMs: room.questionDurationMs },
    });
  }

  #startNormalPlayerQuestion(room, player) {
    const questionIndex = player.questionOrder?.[player.currentIndex] ?? player.currentIndex;
    const question = room.quiz.questions[questionIndex];
    if (!question) {
      player.currentQuestionId = null;
      player.finishedAt = Date.now();
      const key = `normal:${room.code}:${player.userId}`;
      clearTimeout(this.#timers.get(key));
      this.#timers.delete(key);
      this.emit('player-finished', { code: room.code, userId: player.userId });
      this.#finishNormalRoomIfReady(room);
      return;
    }
    const key = `normal:${room.code}:${player.userId}`;
    clearTimeout(this.#timers.get(key));
    player.currentQuestionId = question.id;
    player.questionStartedAt = Date.now();
    this.#scheduleNormalTimeout(room, player, question, room.questionDurationMs);
    this.#emitQuestion(room, player);
  }

  #advanceNormalPlayer(room, player) {
    const key = `normal:${room.code}:${player.userId}`;
    clearTimeout(this.#timers.get(key));
    this.#timers.delete(key);
    player.currentIndex += 1;
    this.#startNormalPlayerQuestion(room, player);
  }

  #finishNormalRoomIfReady(room) {
    const eligible = [...room.players.values()];
    if (eligible.length && eligible.every(player => player.finishedAt != null)) {
      room.status = 'finished';
      room.finishedAt = Date.now();
      for (const player of room.players.values()) if (player.finishedAt == null) player.finishedAt = room.finishedAt;
      this.emit('finished', this.getResults(room.code));
    }
  }

  #startQuestionTimer(room) {
    const previous = this.#timers.get(room.code);
    clearTimeout(previous);
    room.questionStartedAt = Date.now();
    const expectedIndex = room.currentIndex;
    const expectedQuestionId = room.quiz.questions[expectedIndex]?.id;
    this.#scheduleRushTimeout(room, room.questionDurationMs, expectedIndex, expectedQuestionId);
  }

  #scheduleRushTimeout(room, delay, expectedIndex = room.currentIndex, expectedQuestionId = room.quiz.questions[expectedIndex]?.id) {
    const timer = setTimeout(() => this.expireQuestion(room.code, expectedIndex, expectedQuestionId), Math.max(0, delay));
    timer.unref?.();
    this.#timers.set(room.code, timer);
  }

  #scheduleNormalTimeout(room, player, question, delay) {
    const key = `normal:${room.code}:${player.userId}`;
    clearTimeout(this.#timers.get(key));
    const timer = setTimeout(() => {
      const activeRoom = this.#rooms.get(room.code);
      const activePlayer = activeRoom?.players.get(player.userId);
      if (!activePlayer || activePlayer.finishedAt != null || activePlayer.currentQuestionId !== question.id) return;
      activePlayer.answeredQuestions.add(question.id);
      activePlayer.incorrectCount += 1;
      activePlayer.answerResults[question.id] = { isCorrect: false, points: 0, score: activePlayer.score, timedOut: true, timeLimitMs: room.questionDurationMs };
      this.#advanceNormalPlayer(activeRoom, activePlayer);
    }, Math.max(0, delay));
    timer.unref?.();
    this.#timers.set(key, timer);
  }

  expireQuestion(code, expectedIndex, expectedQuestionId) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing' || room.mode !== 'rush'
      || room.currentIndex !== expectedIndex || room.quiz.questions[expectedIndex]?.id !== expectedQuestionId) return null;
    const unansweredUserIds = [...room.players.values()]
      .filter(player => !player.answeredQuestions.has(expectedQuestionId))
      .map(player => player.userId);
    this.emit('question-expired', {
      code: room.code,
      questionId: expectedQuestionId,
      index: expectedIndex,
      unansweredUserIds,
    });
    for (const player of room.players.values()) {
      if (!player.answeredQuestions.has(expectedQuestionId)) {
        player.answeredQuestions.add(expectedQuestionId);
        player.incorrectCount += 1;
        player.answerResults[expectedQuestionId] = { isCorrect: false, points: 0, score: player.score, timedOut: true, timeLimitMs: room.questionDurationMs };
      }
    }
    return this.advanceQuestion(code, 'timeout');
  }

  advanceQuestion(code, reason = 'manual') {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing' || room.mode !== 'rush') return null;
    clearTimeout(this.#timers.get(room.code));
    this.#timers.delete(room.code);
    const previousQuestion = room.quiz.questions[room.currentIndex];
    room.currentIndex += 1;
    if (room.currentIndex >= room.quiz.questions.length) {
      room.status = 'finished';
      room.finishedAt = Date.now();
      for (const player of room.players.values()) if (player.finishedAt == null) player.finishedAt = room.finishedAt;
      clearTimeout(this.#timers.get(room.code));
      this.#timers.delete(room.code);
      this.emit('finished', this.getResults(code));
    } else {
      this.#startQuestionTimer(room);
      this.#emitQuestion(room);
    }
    this.emit('question-advanced', {
      code: room.code,
      previousQuestionId: previousQuestion?.id ?? null,
      reason,
      currentIndex: room.currentIndex,
      status: room.status,
    });
    return this.getRoom(code);
  }

  getUserRoom(userId) {
    return this.#userRooms.get(userId) ?? null;
  }

  getLeaderboard(code) {
    const room = this.#rooms.get(String(code));
    if (!room) return [];
    return [...room.players.values()]
      .map(player => ({ userId: player.userId, displayName: player.displayName, score: player.score, correctCount: player.correctCount }))
      .sort((a, b) => b.score - a.score);
  }

  getResumeState(code, userId) {
    const room = this.#rooms.get(String(code));
    const player = room?.players.get(userId);
    if (!room || !player) throw new Error('Room membership was not found.');

    const state = {
      room: publicRoom(room),
      mode: room.mode,
      status: room.status,
      player: { userId, score: player.score, correctCount: player.correctCount, currentIndex: player.currentIndex, finished: player.finishedAt != null },
      question: null,
    };
    if (room.status !== 'playing' || player.finishedAt != null) return state;

    const index = room.mode === 'normal' ? player.currentIndex : room.currentIndex;
    const questionIndex = room.mode === 'normal'
      ? (player.questionOrder?.[index] ?? index)
      : index;
    const question = room.quiz.questions[questionIndex];
    if (!question) return state;
    const startedAt = room.mode === 'normal' ? player.questionStartedAt : room.questionStartedAt;
    const { correctChoiceId, explanation, ...safeQuestion } = question;
    state.question = {
      index,
      total: room.quiz.questions.length,
      answered: player.answeredQuestions.has(question.id),
      remainingMs: Math.max(0, startedAt + room.questionDurationMs - Date.now()),
      question: { ...safeQuestion, startedAt, durationMs: room.questionDurationMs },
    };
    return state;
  }

  exportSnapshot() {
    return {
      version: 1,
      savedAt: Date.now(),
      rooms: [...this.#rooms.values()].map(room => ({
        ...room,
        players: [...room.players.values()].map(player => ({
          ...player,
          answeredQuestions: [...player.answeredQuestions],
        })),
      })),
    };
  }

  restoreSnapshot(snapshot) {
    if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.rooms)) {
      throw new Error('The persisted LAN room snapshot is invalid.');
    }
    const now = Date.now();
    for (const savedRoom of snapshot.rooms) {
      if (!savedRoom || !/^\d{6}$/.test(savedRoom.code)
        || !['waiting', 'playing', 'finished'].includes(savedRoom.status)
        || !['normal', 'rush'].includes(savedRoom.mode)
        || !savedRoom.quiz || !Array.isArray(savedRoom.quiz.questions)
        || !Array.isArray(savedRoom.players)) continue;
      const room = { ...savedRoom, players: new Map() };
      for (const savedPlayer of savedRoom.players) {
        if (!savedPlayer || typeof savedPlayer.userId !== 'string' || this.#userRooms.has(savedPlayer.userId)) continue;
        const player = {
          ...savedPlayer,
          connected: false,
          disconnectedAt: now,
          answeredQuestions: new Set(Array.isArray(savedPlayer.answeredQuestions) ? savedPlayer.answeredQuestions : []),
        };
        if (room.mode === 'normal' && room.status === 'playing') {
          const order = player.questionOrder;
          const validOrder = Array.isArray(order) && order.length === room.quiz.questions.length
            && new Set(order).size === order.length
            && order.every(index => Number.isInteger(index) && index >= 0 && index < room.quiz.questions.length);
          if (!validOrder) player.questionOrder = room.quiz.questions.map((_, index) => index);
        }
        room.players.set(player.userId, player);
        this.#userRooms.set(player.userId, room.code);
      }
      if (room.players.size === 0) continue;
      this.#rooms.set(room.code, room);
      for (const player of room.players.values()) this.#scheduleDisconnectExpiry(room, player);

      if (room.status === 'finished') {
        this.emit('finished', this.getResults(room.code));
        continue;
      }
      if (room.status !== 'playing') continue;
      if (room.mode === 'rush') {
        const startedAt = Number(room.questionStartedAt);
        const remaining = Number.isFinite(startedAt)
          ? Math.max(0, startedAt + room.questionDurationMs - now)
          : 0;
        this.#scheduleRushTimeout(room, remaining);
      } else {
        for (const player of room.players.values()) {
          if (player.finishedAt != null) continue;
          const questionIndex = player.questionOrder?.[player.currentIndex] ?? player.currentIndex;
          const question = room.quiz.questions[questionIndex];
          if (!question) {
            player.currentQuestionId = null;
            player.finishedAt = now;
            continue;
          }
          player.currentQuestionId = question.id;
          const startedAt = Number(player.questionStartedAt);
          const remaining = Number.isFinite(startedAt)
            ? Math.max(0, startedAt + room.questionDurationMs - now)
            : 0;
          this.#scheduleNormalTimeout(room, player, question, remaining);
        }
        this.#finishNormalRoomIfReady(room);
      }
    }
    return this.#rooms.size;
  }

  getRoom(code) {
    const room = this.#rooms.get(String(code));
    return room ? publicRoom(room) : null;
  }


  getResults(code) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'finished') return null;
    const rankings = [...room.players.values()]
      .map(player => ({
        userId: player.userId,
        displayName: player.displayName,
        score: player.score,
        correctCount: player.correctCount,
        incorrectCount: player.incorrectCount,
        finishedAt: player.finishedAt ?? room.finishedAt,
        answeredQuestions: [...player.answeredQuestions],
        correctQuestions: [...player.correctQuestions],
        submittedAnswers: { ...player.submittedAnswers },
        answerResults: { ...player.answerResults },
        questionIds: player.questionOrder?.map(index => room.quiz.questions[index]?.id).filter(Boolean)
          ?? room.quiz.questions.map(question => question.id),
      }))
      .sort((a, b) => b.score - a.score
        || (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity)
        || String(a.userId).localeCompare(String(b.userId)))
      .map((player, index) => ({ ...player, rank: index + 1 }));

    return {
      resultId: room.resultId,
      code: room.code,
      hostId: room.hostId,
      quizId: room.quiz.quizId,
      grantId: room.grantId,
      playerLimit: room.playerLimit,
      questionIds: room.quiz.questions.map(question => question.id),
      mode: room.mode,
      questionCount: room.quiz.questions.length,
      startedAt: room.startedAt,
      finishedAt: room.finishedAt,
      rankings,
    };
  }

  closeRoom(code) {
    const room = this.#rooms.get(String(code));
    if (!room) return false;
    clearTimeout(this.#timers.get(room.code));
    this.#timers.delete(room.code);
    for (const player of room.players.values()) {
      const timerKey = `${code}:${player.userId}`;
      clearTimeout(this.#timers.get(timerKey));
      this.#timers.delete(timerKey);
      const normalTimerKey = `normal:${code}:${player.userId}`;
      clearTimeout(this.#timers.get(normalTimerKey));
      this.#timers.delete(normalTimerKey);
      this.#userRooms.delete(player.userId);
    }
    this.#rooms.delete(room.code);
    return true;
  }

  closeAll() {
    for (const code of this.#rooms.keys()) this.closeRoom(code);
  }
}
