import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomManager } from '../src/room-manager.js';

const quiz = {
  quizId: 'quiz-test',
  questions: [
    { id: 'q1', correctChoiceId: 'a', points: 100 },
    { id: 'q2', correctChoiceId: 'b', points: 200 },
  ],
};

const player = userId => ({ userId, displayName: userId, picture: null });

test('creates rooms and prevents one account joining multiple rooms', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  assert.equal(room.players.length, 1);
  assert.throws(() => manager.createRoom(player('host'), quiz), /already in a room/);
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
  assert.equal(answer.score, 100);
  assert.throws(() => manager.submitAnswer(room.code, 'guest', 'q1', 'a'), /already been submitted/);
  manager.closeAll();
});

test('does not expose answer keys in player question payloads', () => {
  const manager = new RoomManager();
  const room = manager.createRoom(player('host'), quiz);
  manager.joinRoom(room.code, player('guest'));
  manager.startRoom(room.code, 'host');
  let emittedQuestion;
  manager.once('question', payload => { emittedQuestion = payload.question; });
  const secondRoom = manager.createRoom(player('other-host'), quiz);
  manager.joinRoom(secondRoom.code, player('other-guest'));
  manager.startRoom(secondRoom.code, 'other-host');
  assert.equal(emittedQuestion.correctChoiceId, undefined);
  manager.closeRoom(room.code);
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
