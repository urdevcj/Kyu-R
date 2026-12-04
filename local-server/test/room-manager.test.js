import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomManager } from '../src/room-manager.js';
import { calculateNormalScore, calculateRushScore } from '../src/scoring.js';

const quiz = {
  quizId: 'quiz-test',
  questions: [
    { id: 'q1', correctChoiceId: 'a', difficulty: 'Easy', explanation: 'Hidden explanation' },
    { id: 'q2', correctChoiceId: 'b', difficulty: 'Medium' },
  ],
};

const player = userId => ({ userId, displayName: userId, picture: null });
const currentQuestion = (manager, code, userId) => manager.getResumeState(code, userId).question?.question ?? null;
const correctChoice = questionId => questionId === 'q1' ? 'a' : 'b';
const answerCurrentQuestion = (manager, code, userId, choiceId) => {
  const question = currentQuestion(manager, code, userId);
  if (!question) return null;
  return manager.submitAnswer(code, userId, question.id, choiceId ?? correctChoice(question.id));
};

test('creates rooms and prevents one account joining multiple rooms', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  assert.equal(room.players.length, 1);
  assert.throws(() => manager.createRoom(player('host'), quiz), /already in a room/);
  manager.closeAll();
});

test('enforces the player limit embedded in the room authorization', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { playerLimit: 2 });
  manager.joinRoom(room.code, player('guest'));
  assert.throws(() => manager.joinRoom(room.code, player('third')), /room is full/);
  manager.closeAll();
});

test('reconnect snapshots never expose correct answers or explanations', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  const snapshot = manager.getResumeState(room.code, 'host');
  assert.equal(snapshot.question.question.correctChoiceId, undefined);
  assert.equal(snapshot.question.question.explanation, undefined);
  manager.closeAll();
});

test('only owner starts and server calculates score', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  assert.throws(() => manager.startRoom(room.code, 'guest'), /Only the room owner/);
  manager.startRoom(room.code, 'host');
  const answer = manager.submitAnswer(room.code, 'guest', 'q1', 'a');
  assert.equal(answer.correct, true);
  assert.ok(answer.score > 0 && answer.score <= 500);
  assert.throws(() => manager.submitAnswer(room.code, 'guest', 'q1', 'a'), /already been submitted/);
  manager.closeAll();
});

test('does not emit answer keys with player questions', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  let emittedQuestion;
  manager.once('question', payload => { emittedQuestion = payload.question; });
  manager.startRoom(room.code, 'host');
  assert.ok(emittedQuestion);
  assert.equal(emittedQuestion.correctChoiceId, undefined);
  assert.equal(emittedQuestion.explanation, undefined);
  manager.closeAll();
});

test('answer count resets for each question', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  manager.submitAnswer(room.code, 'host', 'q1', 'a');
  manager.submitAnswer(room.code, 'guest', 'q1', 'a');
  const nextAnswer = manager.submitAnswer(room.code, 'host', 'q2', 'b');
  assert.equal(nextAnswer.answeredCount, 1);
  manager.closeAll();
});


test('requires two connected players before starting', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  manager.disconnectUser('guest');
  assert.throws(() => manager.startRoom(room.code, 'host'), /two connected players/);
  manager.closeAll();
});

test('emits answer count before advancing to the next question', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  const events = [];
  manager.on('answer-count', payload => events.push(`count:${payload.questionId}`));
  manager.on('question', payload => events.push(`question:${payload.question.id}`));
  manager.submitAnswer(room.code, 'host', 'q1', 'a');
  manager.submitAnswer(room.code, 'guest', 'q1', 'a');
  assert.deepEqual(events, ['count:q1', 'count:q1', 'question:q2']);
  manager.closeAll();
});


test('matches Kyu-R Normal Mode finish-position scoring', () => {
  assert.equal(calculateNormalScore('Easy', 1, 2), 500);
  assert.equal(calculateNormalScore('Easy', 2, 2), 350);
  assert.equal(calculateNormalScore('Expert', 1, 1), 2000);
});

test('uses Kyu-R Rush Mode speed-based scoring', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush', questionDurationMs: 20_000 });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  const answer = manager.submitAnswer(room.code, 'host', 'q1', 'a');
  assert.ok(answer.points >= 350 && answer.points <= 500);
  manager.closeAll();
});

test('rejects unsupported game modes', () => {
  const manager = new RoomManager();
  assert.throws(() => manager.createRoom(player('host'), quiz, { mode: 'classic' }), /Unsupported game mode/);
  manager.closeAll();
});


test('Normal Mode progresses each player independently', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'normal' });
  manager.joinRoom(room.code, player('guest'));
  const questions = [];
  manager.on('question', payload => questions.push({ userId: payload.userId, id: payload.question.id }));
  manager.startRoom(room.code, 'host');
  const hostFirst = currentQuestion(manager, room.code, 'host');
  const guestFirst = currentQuestion(manager, room.code, 'guest');
  answerCurrentQuestion(manager, room.code, 'host');
  const hostNext = currentQuestion(manager, room.code, 'host');
  assert.deepEqual(questions, [
    { userId: 'host', id: hostFirst.id },
    { userId: 'guest', id: guestFirst.id },
    { userId: 'host', id: hostNext.id },
  ]);
  manager.closeAll();
});

test('Normal Mode waits for every remaining player to finish or forfeit', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'normal' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  while (currentQuestion(manager, room.code, 'host')) answerCurrentQuestion(manager, room.code, 'host');
  assert.equal(manager.getRoom(room.code).status, 'playing');
  while (currentQuestion(manager, room.code, 'guest')) answerCurrentQuestion(manager, room.code, 'guest');
  assert.equal(manager.getRoom(room.code).status, 'finished');
  manager.closeAll();
});


test('a disconnected unfinished Normal Mode player cannot produce an incomplete final result', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'normal' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  while (currentQuestion(manager, room.code, 'host')) answerCurrentQuestion(manager, room.code, 'host');
  manager.disconnectUser('guest');
  assert.equal(manager.getRoom(room.code).status, 'playing');
  manager.leaveRoom(room.code, 'guest');
  assert.equal(manager.getRoom(room.code).status, 'finished');
  const result = manager.getResults(room.code);
  assert.equal(result.rankings.length, 1);
  assert.equal(result.rankings[0].userId, 'host');
  assert.equal(result.rankings[0].answerResults.q1.isCorrect, true);
  assert.equal(result.rankings[0].answerResults.q2.isCorrect, true);
  manager.closeAll();
});

test('restores a persisted active room without resetting player progress or question timers', () => {
  const original = new RoomManager();
  const room = original.createRoom(player('host'), quiz, { mode: 'normal', questionDurationMs: 20_000 });
  original.joinRoom(room.code, player('guest'));
  original.startRoom(room.code, 'host');
  const firstQuestion = currentQuestion(original, room.code, 'host');
  answerCurrentQuestion(original, room.code, 'host');
  const nextQuestion = currentQuestion(original, room.code, 'host');
  const snapshot = original.exportSnapshot();

  const restored = new RoomManager();
  assert.equal(restored.restoreSnapshot(snapshot), 1);
  const state = restored.getResumeState(room.code, 'host');
  assert.equal(state.player.currentIndex, 1);
  assert.ok(state.player.score > 0);
  assert.equal(state.question.question.id, nextQuestion.id);
  assert.notEqual(state.question.question.id, firstQuestion.id);
  assert.equal(state.room.players.find(entry => entry.userId === 'host').connected, false);
  assert.ok(state.question.remainingMs > 0);
  original.closeAll();
  restored.closeAll();
});

test('Rush timeout outcomes are retained in the final result envelope', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  manager.expireQuestion(room.code, 0, 'q1');
  manager.expireQuestion(room.code, 1, 'q2');
  const result = manager.getResults(room.code);
  assert.ok(result);
  for (const entry of result.rankings) {
    assert.equal(entry.incorrectCount, 2);
    assert.equal(entry.answerResults.q1.timedOut, true);
    assert.equal(entry.answerResults.q2.timedOut, true);
    assert.equal(entry.answerResults.q1.timeLimitMs, 30_000);
    assert.equal(entry.answerResults.q2.timeLimitMs, 30_000);
    assert.deepEqual(entry.submittedAnswers, {});
  }
  manager.closeAll();
});

test('reconnect restores a private, answer-key-free snapshot with remaining time', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'normal', questionDurationMs: 20_000 });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  const firstQuestion = currentQuestion(manager, room.code, 'guest');
  answerCurrentQuestion(manager, room.code, 'guest');
  const nextQuestion = currentQuestion(manager, room.code, 'guest');
  manager.disconnectUser('guest');
  manager.reconnectUser(room.code, player('guest'));
  const snapshot = manager.getResumeState(room.code, 'guest');
  assert.equal(snapshot.status, 'playing');
  assert.equal(snapshot.mode, 'normal');
  assert.equal(snapshot.player.currentIndex, 1);
  assert.equal(snapshot.question.question.id, nextQuestion.id);
  assert.notEqual(snapshot.question.question.id, firstQuestion.id);
  assert.equal(snapshot.question.question.correctChoiceId, undefined);
  assert.equal(snapshot.question.answered, false);
  assert.ok(snapshot.question.remainingMs > 0);
  assert.ok(snapshot.question.remainingMs <= 20_000);
  manager.closeAll();
});

test('reconnect reports an already-answered Rush question without exposing its answer key', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  manager.submitAnswer(room.code, 'guest', 'q1', 'a');
  manager.disconnectUser('guest');
  manager.reconnectUser(room.code, player('guest'));
  const snapshot = manager.getResumeState(room.code, 'guest');
  assert.equal(snapshot.question.question.id, 'q1');
  assert.equal(snapshot.question.answered, true);
  assert.equal(snapshot.question.question.correctChoiceId, undefined);
  manager.closeAll();
});

test('finished results include a stable idempotency key and complete answer records', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'normal' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  while (currentQuestion(manager, room.code, 'host')) answerCurrentQuestion(manager, room.code, 'host');
  while (currentQuestion(manager, room.code, 'guest')) {
    const question = currentQuestion(manager, room.code, 'guest');
    answerCurrentQuestion(manager, room.code, 'guest', question.id === 'q1' ? 'wrong' : correctChoice(question.id));
  }

  const first = manager.getResults(room.code);
  const second = manager.getResults(room.code);
  assert.ok(first.resultId);
  assert.equal(first.resultId, second.resultId);
  assert.equal(first.code, room.code);
  assert.equal(first.questionCount, 2);
  assert.ok(first.startedAt);
  assert.ok(first.finishedAt);
  const host = first.rankings.find(entry => entry.userId === 'host');
  const guest = first.rankings.find(entry => entry.userId === 'guest');
  assert.equal(host.rank, 1);
  assert.equal(host.correctCount, 2);
  assert.equal(host.incorrectCount, 0);
  assert.deepEqual(host.submittedAnswers, { q1: 'a', q2: 'b' });
  assert.deepEqual(new Set(host.correctQuestions), new Set(['q1', 'q2']));
  assert.deepEqual(new Set(host.questionIds), new Set(['q1', 'q2']));
  assert.equal(guest.correctCount, 1);
  assert.equal(guest.incorrectCount, 1);
  assert.equal(guest.answerResults.q1.isCorrect, false);
  assert.equal(guest.answerResults.q2.isCorrect, true);
  manager.closeAll();
});

test('Rush timeout expires only the expected active question and advances once', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  const events = [];
  manager.on('question-expired', payload => events.push(`expired:${payload.questionId}:${payload.unansweredUserIds.join(',')}`));
  manager.on('question', payload => events.push(`question:${payload.question.id}`));
  manager.submitAnswer(room.code, 'host', 'q1', 'a');
  const next = manager.expireQuestion(room.code, 0, 'q1');
  assert.equal(next.currentIndex, 1);
  assert.deepEqual(events, ['expired:q1:guest', 'question:q2']);
  assert.equal(manager.expireQuestion(room.code, 0, 'q1'), null);
  assert.equal(manager.getRoom(room.code).currentIndex, 1);
  manager.closeAll();
});

test('Rush Mode refuses to expire a stale timer after the question has advanced', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz, { mode: 'rush' });
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  manager.submitAnswer(room.code, 'host', 'q1', 'a');
  manager.submitAnswer(room.code, 'guest', 'q1', 'a');
  assert.equal(manager.getRoom(room.code).currentIndex, 1);
  assert.equal(manager.expireQuestion(room.code, 0, 'q1'), null);
  assert.equal(manager.getRoom(room.code).currentIndex, 1);
  manager.closeAll();
});


test('enforces the Developer-configured maximum of two active rooms per LAN server', () => {
  const manager = new RoomManager();
  manager.setConfig({
    maxRooms: 2,
    maxPlayersPerRoom: 20,
    maxPlayersPerServer: 40,
    allowNewRooms: true,
    allowNewPlayers: true,
  });
  manager.createRoom(player('host-1'), quiz);
  manager.createRoom(player('host-2'), quiz);
  assert.equal(manager.getActiveRoomCount(), 2);
  assert.throws(() => manager.createRoom(player('host-3'), quiz), /room limit/);
  manager.closeAll();
});

test('enforces the total simultaneous player limit across all LAN rooms', () => {
  const manager = new RoomManager();
  manager.setConfig({
    maxRooms: 2,
    maxPlayersPerRoom: 20,
    maxPlayersPerServer: 3,
    allowNewRooms: true,
    allowNewPlayers: true,
  });
  const first = manager.createRoom(player('host-1'), quiz);
  manager.joinRoom(first.code, player('guest-1'));
  manager.createRoom(player('host-2'), quiz);
  assert.equal(manager.getActivePlayerCount(), 3);
  assert.throws(() => manager.joinRoom(first.code, player('guest-2')), /server has reached its player limit/);
  manager.closeAll();
});

test('disabling new rooms and players does not prevent existing players from reconnecting', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  manager.setConfig({
    maxRooms: 2,
    maxPlayersPerRoom: 20,
    maxPlayersPerServer: 40,
    allowNewRooms: false,
    allowNewPlayers: false,
  });
  assert.throws(() => manager.createRoom(player('other-host'), quiz), /new LAN rooms are currently disabled/i);
  assert.throws(() => manager.joinRoom(room.code, player('new-guest')), /new players are currently disabled/i);
  manager.disconnectUser('guest');
  assert.ok(manager.reconnectUser(room.code, player('guest')));
  manager.closeAll();
});

test('rejects invalid LAN server capacity configuration', () => {
  const manager = new RoomManager();
  assert.throws(() => manager.setConfig({
    maxRooms: 2,
    maxPlayersPerRoom: 20,
    maxPlayersPerServer: 41,
    allowNewRooms: true,
    allowNewPlayers: true,
  }), /invalid LAN server configuration/);
  manager.closeAll();
});
