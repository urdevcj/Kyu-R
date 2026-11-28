import api from './api';

function normalizeQuestion(question) {
  if (!question || typeof question !== 'object') return question;
  const sourceChoices = Array.isArray(question.answerChoices)
    ? question.answerChoices
    : Array.isArray(question.answer_choices)
      ? question.answer_choices
      : Array.isArray(question.choices)
        ? question.choices
        : [];

  return {
    ...question,
    difficulty: typeof question.difficulty === 'string' ? question.difficulty.toLowerCase() : question.difficulty,
    answerChoices: sourceChoices
      .filter(Boolean)
      .map((choice, index) => ({
        ...choice,
        id: choice.id ?? `choice-${index + 1}`,
        text: typeof choice.text === 'string' ? choice.text : '',
        isCorrect: Boolean(choice.isCorrect ?? choice.is_correct),
        position: Number(choice.position) || index + 1,
      }))
      .sort((a, b) => a.position - b.position),
    position: Number(question.position) || 1,
  };
}

function unwrapQuestion(result) {
  return normalizeQuestion(result?.question ?? result);
}

function toApiPayload(data) {
  const payload = { ...data };
  if (typeof payload.difficulty === 'string' && payload.difficulty) {
    payload.difficulty = payload.difficulty.charAt(0).toUpperCase() + payload.difficulty.slice(1).toLowerCase();
  }
  return payload;
}

export async function getQuestionsByQuiz(quizId) {
  const result = await api.get(`/quizzes/${encodeURIComponent(quizId)}/questions`);
  const questions = result?.questions ?? result;
  if (!Array.isArray(questions)) throw new Error('The questions response is invalid.');
  return questions.map(normalizeQuestion).sort((a, b) => a.position - b.position);
}

export async function getQuestionById(quizId, questionId) {
  return unwrapQuestion(await api.get(`/quizzes/${encodeURIComponent(quizId)}/questions/${encodeURIComponent(questionId)}`));
}

export async function createQuestion(quizId, data) {
  const { quizId: _payloadQuizId, ...payload } = toApiPayload(data);
  return unwrapQuestion(await api.post(`/quizzes/${encodeURIComponent(quizId)}/questions`, payload));
}

export async function updateQuestion(quizId, questionId, data) {
  return unwrapQuestion(await api.patch(`/quizzes/${encodeURIComponent(quizId)}/questions/${encodeURIComponent(questionId)}`, toApiPayload(data)));
}

export async function deleteQuestion(quizId, questionId) {
  return api.delete(`/quizzes/${encodeURIComponent(quizId)}/questions/${encodeURIComponent(questionId)}`);
}

export async function reorderQuestions(quizId, questionIds) {
  if (!Array.isArray(questionIds) || questionIds.length === 0) return [];
  const result = await api.patch(
    `/quizzes/${encodeURIComponent(quizId)}/questions/reorder`,
    { questionIds }
  );
  return result?.questions ?? [];
}
