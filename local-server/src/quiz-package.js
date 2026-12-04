import { createPublicKey, verify } from 'node:crypto';

const encodedPublicKey = process.env.KYU_R_QUIZ_PACKAGE_PUBLIC_KEY;

export function verifyQuizPackage(envelope) {
  if (!encodedPublicKey) throw new Error('KYU_R_QUIZ_PACKAGE_PUBLIC_KEY is not configured.');
  if (!envelope || typeof envelope.payload !== 'string' || typeof envelope.signature !== 'string') {
    throw new Error('A signed quiz package is required.');
  }
  if (envelope.payload.length > 2_000_000 || envelope.signature.length > 1024) {
    throw new Error('The quiz package exceeds the allowed size.');
  }

  const payloadBytes = Buffer.from(envelope.payload, 'base64');
  const signature = Buffer.from(envelope.signature, 'base64');
  const publicKey = createPublicKey(encodedPublicKey);
  if (publicKey.asymmetricKeyType !== 'ed25519') {
    throw new Error('The quiz package verification key must be Ed25519.');
  }
  if (!verify(null, payloadBytes, publicKey, signature)) {
    throw new Error('The quiz package signature is invalid.');
  }

  const quiz = JSON.parse(payloadBytes.toString('utf8'));
  if (!quiz || typeof quiz.quizId !== 'string' || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    throw new Error('The signed quiz package is malformed.');
  }
  if (!Number.isFinite(quiz.issuedAt) || !Number.isFinite(quiz.expiresAt)
    || quiz.expiresAt <= Date.now() || quiz.issuedAt > Date.now() + 30_000) {
    throw new Error('The signed quiz package is expired or not yet valid.');
  }
  const questionIds = new Set();
  const allowedDifficulties = new Set(['Easy', 'Medium', 'Hard', 'Expert']);
  for (const question of quiz.questions) {
    if (!question || typeof question.id !== 'string' || typeof question.correctChoiceId !== 'string'
      || !allowedDifficulties.has(question.difficulty) || questionIds.has(question.id)) {
      throw new Error('The signed quiz package contains invalid question or scoring data.');
    }
    questionIds.add(question.id);
  }
  return Object.freeze(quiz);
}
