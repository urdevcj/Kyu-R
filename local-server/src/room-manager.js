import { randomInt, randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';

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

  constructor() {
    super();
  }

  createRoom(user, quiz, options = {}) {
    if (this.#userRooms.has(user.userId)) throw new Error('You are already in a room.');
    const code = makeRoomCode(this.#rooms);
    const room = {
      id: randomUUID(),
      code,
      ownerId: user.userId,
      status: 'waiting',
      mode: options.mode === 'normal' ? 'normal' : 'rush',
      quiz,
      currentIndex: -1,
      questionStartedAt: null,
      questionDurationMs: Math.min(Math.max(Number(options.questionDurationMs) || 20_000, 5_000), MAX_QUESTION_DURATION_MS),
      players: new Map(),
      createdAt: Date.now(),
      finishedAt: null,
    };
    this.#rooms.set(code, room);
    this.#addPlayer(room, user);
    return publicRoom(room);
  }

  joinRoom(code, user) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'waiting') throw new Error('Room is unavailable.');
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
      answers: new Map(),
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
    if (room.players.size === 0) this.closeRoom(room.code);
    return room.players.size ? publicRoom(room) : null;
  }

  disconnectUser(userId) {
    const code = this.#userRooms.get(userId);
    const room = code && this.#rooms.get(code);
    const player = room?.players.get(userId);
    if (!player) return null;
    player.connected = false;
    player.disconnectedAt = Date.now();
    const timer = setTimeout(() => {
      const current = this.#rooms.get(code)?.players.get(userId);
      if (current && !current.connected && current.disconnectedAt === player.disconnectedAt) {
        this.leaveRoom(code, userId);
      }
    }, RECONNECT_GRACE_MS);
    timer.unref?.();
    this.#timers.set(`${code}:${userId}`, timer);
    return publicRoom(room);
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
    if (room.players.size < 2) throw new Error('At least two players are required.');
    room.status = 'playing';
    room.currentIndex = 0;
    this.#startQuestionTimer(room);
    this.#emitQuestion(room);
    return this.getRoom(code);
  }

  submitAnswer(code, userId, questionId, choiceId) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing') throw new Error('The game is not active.');
    const player = room.players.get(userId);
    const question = room.quiz.questions[room.currentIndex];
    if (!player?.connected || !question || question.id !== questionId) throw new Error('This answer is not valid for the active question.');
    if (player.answers.has(questionId)) throw new Error('An answer has already been submitted.');
    if (typeof choiceId !== 'string' || choiceId.length > 128) throw new Error('Invalid answer choice.');
    const correct = choiceId === question.correctChoiceId;
    player.answers.set(questionId, { choiceId, correct, submittedAt: Date.now() });
    if (correct) {
      player.correctCount += 1;
      player.score += Number.isFinite(question.points) ? Math.max(0, Math.min(question.points, 5000)) : 1000;
    }
    const allAnswered = [...room.players.values()].filter(entry => entry.connected).every(entry => entry.answers.has(questionId));
    const result = {
      userId,
      questionId,
      accepted: true,
      correct,
      score: player.score,
      answeredCount: player.answers.size,
      playerCount: room.players.size,
      allAnswered,
    };
    if (allAnswered) this.advanceQuestion(code);
    return result;
  }

  #emitQuestion(room) {
    const question = room.quiz.questions[room.currentIndex];
    if (!question) return;
    const { correctChoiceId, ...safeQuestion } = question;
    this.emit('question', {
      code: room.code,
      index: room.currentIndex,
      total: room.quiz.questions.length,
      question: { ...safeQuestion, startedAt: room.questionStartedAt, durationMs: room.questionDurationMs },
    });
  }

  #startQuestionTimer(room) {
    const previous = this.#timers.get(room.code);
    clearTimeout(previous);
    room.questionStartedAt = Date.now();
    const timer = setTimeout(() => this.advanceQuestion(room.code), room.questionDurationMs);
    timer.unref?.();
    this.#timers.set(room.code, timer);
  }

  advanceQuestion(code) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing') return null;
    room.currentIndex += 1;
    if (room.currentIndex >= room.quiz.questions.length) {
      room.status = 'finished';
      room.finishedAt = Date.now();
      clearTimeout(this.#timers.get(room.code));
      this.#timers.delete(room.code);
      this.emit('finished', this.getResults(code));
    } else {
      this.#startQuestionTimer(room);
      this.#emitQuestion(room);
    }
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
      .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);
  }

  getRoom(code) {
    const room = this.#rooms.get(String(code));
    return room ? publicRoom(room) : null;
  }

  getCurrentQuestionForPlayer(code, userId) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'playing' || !room.players.has(userId)) return null;
    const question = room.quiz.questions[room.currentIndex];
    if (!question) return null;
    const { correctChoiceId, ...safeQuestion } = question;
    return { ...safeQuestion, startedAt: room.questionStartedAt, durationMs: room.questionDurationMs };
  }

  getResults(code) {
    const room = this.#rooms.get(String(code));
    if (!room || room.status !== 'finished') return null;
    return {
      code: room.code,
      quizId: room.quiz.quizId,
      rankings: [...room.players.values()]
        .map(player => ({ userId: player.userId, displayName: player.displayName, score: player.score, correctCount: player.correctCount }))
        .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount),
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
      this.#userRooms.delete(player.userId);
    }
    this.#rooms.delete(room.code);
    return true;
  }

  closeAll() {
    for (const code of this.#rooms.keys()) this.closeRoom(code);
  }
}
