import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
process.env.KYU_R_QUIZ_PACKAGE_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' }).toString();
const { verifyQuizPackage, verifyLanJoinTicket } = await import('../src/quiz-package.js');

function envelope(payload) {
  const bytes = Buffer.from(JSON.stringify(payload));
  return {
    payload: bytes.toString('base64'),
    signature: sign(null, bytes, privateKey).toString('base64'),
  };
}

const now = Date.now();
const quizPayload = {
  type: 'kyur_lan_quiz',
  grantId: 'c7b4b0d0-4d8c-4b1d-9d9e-17d4a2a16b10',
  hostId: 'host-user',
  quizId: 'quiz-id',
  title: 'Signed quiz',
  mode: 'rush',
  playerLimit: 8,
  issuedAt: now,
  expiresAt: now + 60_000,
  questions: [{
    id: 'question-1',
    difficulty: 'Easy',
    text: 'Question text',
    choices: [{ id: 'choice-1', text: 'A' }, { id: 'choice-2', text: 'B' }],
    correctChoiceId: 'choice-1',
  }],
};

test('accepts a valid cloud-signed quiz package bound to its host', () => {
  const verified = verifyQuizPackage(envelope(quizPayload), 'host-user');
  assert.equal(verified.grantId, quizPayload.grantId);
  assert.equal(verified.questions.length, 1);
});

test('rejects quiz packages for another host or expired packages', () => {
  assert.throws(() => verifyQuizPackage(envelope(quizPayload), 'other-user'), /invalid or expired/);
  assert.throws(() => verifyQuizPackage(envelope({ ...quizPayload, expiresAt: now - 1 }), 'host-user'), /invalid or expired/);
});

test('rejects tampered signed quiz package contents', () => {
  const signed = envelope(quizPayload);
  signed.payload = Buffer.from(JSON.stringify({ ...quizPayload, hostId: 'attacker' })).toString('base64');
  assert.throws(() => verifyQuizPackage(signed, 'host-user'), /signature is invalid/);
});

test('join tickets are bound to the player, room code, and grant', () => {
  const ticket = envelope({
    type: 'kyur_lan_join',
    grantId: quizPayload.grantId,
    roomCode: '123456',
    userId: 'guest-user',
    issuedAt: now,
    expiresAt: now + 30_000,
  });
  assert.equal(verifyLanJoinTicket(ticket, 'guest-user', '123456', quizPayload.grantId), true);
  assert.throws(() => verifyLanJoinTicket(ticket, 'other-user', '123456', quizPayload.grantId), /invalid or expired/);
  assert.throws(() => verifyLanJoinTicket(ticket, 'guest-user', '654321', quizPayload.grantId), /invalid or expired/);
});
