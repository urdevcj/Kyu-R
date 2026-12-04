import { createPublicKey, verify } from 'node:crypto';

const encodedPublicKey = process.env.KYU_R_QUIZ_PACKAGE_PUBLIC_KEY;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function decodeSignedEnvelope(envelope) {
  if (!encodedPublicKey) throw new Error('KYU_R_QUIZ_PACKAGE_PUBLIC_KEY is not configured.');
  if (!envelope || typeof envelope.payload !== 'string' || typeof envelope.signature !== 'string'
    || envelope.payload.length > 2_000_000 || envelope.signature.length > 1024) {
    throw new Error('A valid signed authorization envelope is required.');
  }
  const bytes = Buffer.from(envelope.payload, 'base64');
  const signature = Buffer.from(envelope.signature, 'base64');
  const publicKey = createPublicKey(encodedPublicKey.replace(/\\n/g, '\n'));
  if (publicKey.asymmetricKeyType !== 'ed25519' || !verify(null, bytes, publicKey, signature)) {
    throw new Error('The authorization signature is invalid.');
  }
  return JSON.parse(bytes.toString('utf8'));
}

export function verifyQuizPackage(envelope, userId) {
  const quiz = decodeSignedEnvelope(envelope);
  const now = Date.now();
  if (quiz.type !== 'kyur_lan_quiz' || !uuidPattern.test(quiz.grantId)
    || quiz.hostId !== userId || typeof quiz.quizId !== 'string'
    || !['normal', 'rush'].includes(quiz.mode)
    || !Number.isSafeInteger(quiz.playerLimit) || quiz.playerLimit < 2 || quiz.playerLimit > 50
    || !Number.isFinite(quiz.issuedAt) || !Number.isFinite(quiz.expiresAt)
    || quiz.expiresAt <= now || quiz.issuedAt > now + 30_000 || quiz.expiresAt - quiz.issuedAt > 605_000
    || !Array.isArray(quiz.questions) || quiz.questions.length < 1 || quiz.questions.length > 500) {
    throw new Error('The signed quiz package is invalid or expired.');
  }
  const questionIds = new Set();
  const allowedDifficulties = new Set(['Easy', 'Medium', 'Hard', 'Expert']);
  for (const question of quiz.questions) {
    if (!question || typeof question.id !== 'string' || questionIds.has(question.id)
      || typeof question.text !== 'string' || typeof question.correctChoiceId !== 'string'
      || !allowedDifficulties.has(question.difficulty)
      || !Array.isArray(question.choices) || question.choices.length < 2
      || question.choices.length > 8
      || !question.choices.some(choice => choice.id === question.correctChoiceId)
      || question.choices.some(choice => typeof choice.id !== 'string' || typeof choice.text !== 'string')
      || new Set(question.choices.map(choice => choice.id)).size !== question.choices.length) {
      throw new Error('The signed quiz package contains invalid question or answer data.');
    }
    questionIds.add(question.id);
  }
  return Object.freeze(quiz);
}

export function verifyLanJoinTicket(envelope, userId, roomCode, grantId) {
  const ticket = decodeSignedEnvelope(envelope);
  const now = Date.now();
  if (ticket.type !== 'kyur_lan_join' || ticket.userId !== userId
    || ticket.roomCode !== String(roomCode) || ticket.grantId !== grantId
    || !Number.isFinite(ticket.issuedAt) || !Number.isFinite(ticket.expiresAt)
    || ticket.expiresAt <= now || ticket.issuedAt > now + 10_000 || ticket.expiresAt - ticket.issuedAt > 65_000) {
    throw new Error('The room join authorization is invalid or expired.');
  }
  return true;
}
