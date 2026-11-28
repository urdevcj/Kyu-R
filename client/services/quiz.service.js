import api from './api';

export async function getPublishedQuizzes(params = {}) {
  const normalized = { ...params };
  if (normalized.subject !== undefined && normalized.subjectId === undefined) {
    normalized.subjectId = normalized.subject;
    delete normalized.subject;
  }
  const page = Math.max(1, Number.parseInt(normalized.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(normalized.limit, 10) || 20));
  delete normalized.page;
  normalized.limit = limit;
  normalized.offset = (page - 1) * limit;
  const query = new URLSearchParams(normalized).toString();
  const data = await api.get(`/quizzes${query ? `?${query}` : ''}`);
  const quizzes = (Array.isArray(data?.quizzes) ? data.quizzes : []).map((quiz) => ({
    ...quiz,
    difficulty: typeof quiz?.difficulty === 'string' ? quiz.difficulty.toLowerCase() : quiz?.difficulty,
    subject: typeof quiz?.subject === 'string'
      ? quiz.subject
      : quiz?.subject?.name ?? quiz?.subjects?.name ?? 'Unknown Subject',
    questionCount: Number(quiz?.questionCount ?? quiz?.question_count ?? 0),
    playCount: Number(quiz?.playCount ?? quiz?.play_count ?? 0),
    createdAt: quiz?.createdAt ?? quiz?.created_at ?? null,
    updatedAt: quiz?.updatedAt ?? quiz?.updated_at ?? null,
    owner: quiz?.owner ?? null,
  }));
  const total = Number(data?.total ?? quizzes.length);
  return { quizzes, total, hasMore: page * limit < total };
}

export async function getQuizById(quizId) {
  if (quizId == null || quizId === '') throw new Error('A quiz ID is required.');

  const response = await api.get(`/quizzes/${encodeURIComponent(quizId)}`);
  const quiz = response?.quiz ?? response;

  if (!quiz || typeof quiz !== 'object' || !quiz.id) {
    throw new Error('The quiz response is missing valid quiz data.');
  }

  return {
    ...quiz,
    difficulty: typeof quiz.difficulty === 'string' ? quiz.difficulty.toLowerCase() : quiz.difficulty,
    subject: typeof quiz.subject === 'string'
      ? quiz.subject
      : quiz.subject?.name ?? quiz.subjects?.name ?? 'Unknown Subject',
    languages: Array.isArray(quiz.languages)
      ? quiz.languages
      : Array.isArray(quiz.quiz_languages)
        ? quiz.quiz_languages.map((item) => item?.languages?.name).filter(Boolean)
        : [],
    questionCount: Number(quiz.questionCount ?? quiz.question_count ?? 0),
    playCount: Number(quiz.playCount ?? quiz.play_count ?? 0),
    createdAt: quiz.createdAt ?? quiz.created_at ?? null,
    updatedAt: quiz.updatedAt ?? quiz.updated_at ?? null,
    owner: quiz.owner ?? null,
  };
}

export async function getQuestionsByQuizId(quizId) {
  if (quizId == null || quizId === '') throw new Error('A quiz ID is required.');

  const response = await api.get(`/quizzes/${encodeURIComponent(quizId)}/questions`);
  const questions = response?.questions ?? response;

  if (!Array.isArray(questions)) {
    throw new Error('The questions response is invalid.');
  }

  return questions.map((question) => ({
    ...question,
    text: typeof question?.text === 'string' ? question.text : '',
    choices: (Array.isArray(question?.choices)
      ? question.choices
      : Array.isArray(question?.answer_choices)
        ? question.answer_choices
        : []
    )
      .filter((choice) => choice && choice.id != null)
      .map((choice) => ({
        ...choice,
        text: typeof choice.text === 'string' ? choice.text : '',
        isCorrect: choice.isCorrect ?? choice.is_correct ?? false,
      }))
      .sort((a, b) => (Number(a.position) || 0) - (Number(b.position) || 0)),
  }));
}

export async function getMyQuizzes(params = {}) {
  const query = new URLSearchParams(params).toString();
  const data = await api.get(`/quizzes/mine${query ? `?${query}` : ''}`);
  const quizzes = Array.isArray(data?.quizzes) ? data.quizzes : [];
  return quizzes.map((quiz) => ({
    ...quiz,
    difficulty: typeof quiz.difficulty === 'string' ? quiz.difficulty.toLowerCase() : quiz.difficulty,
    subject: typeof quiz.subject === 'string' ? quiz.subject : quiz.subject?.name ?? quiz.subjects?.name ?? 'Unknown Subject',
    questionCount: Number(quiz.questionCount ?? quiz.question_count ?? 0),
    playCount: Number(quiz.playCount ?? quiz.play_count ?? 0),
    createdAt: quiz.createdAt ?? quiz.created_at ?? null,
    updatedAt: quiz.updatedAt ?? quiz.updated_at ?? null,
  }));
}

function toApiDifficulty(value) {
  if (typeof value !== 'string' || !value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function normalizeQuizWritePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Quiz data is required.');
  }

  const payload = { ...data };
  if (payload.subjectId !== undefined) {
    const subjectId = Number(payload.subjectId);
    if (!Number.isSafeInteger(subjectId) || subjectId <= 0) {
      throw new Error('Please select a valid subject.');
    }
    payload.subjectId = subjectId;
  }

  if (payload.languageIds !== undefined) {
    if (!Array.isArray(payload.languageIds)) {
      throw new Error('Please select at least one valid language.');
    }
    payload.languageIds = payload.languageIds.map(Number);
  }

  if (payload.difficulty !== undefined) {
    payload.difficulty = toApiDifficulty(payload.difficulty);
  }

  return payload;
}

export async function createQuiz(data) {
  const payload = normalizeQuizWritePayload(data);
  const result = await api.post('/quizzes', payload);
  return result?.quiz ?? result;
}

export async function updateQuiz(quizId, data) {
  if (quizId == null || quizId === '') throw new Error('A quiz ID is required.');
  const payload = normalizeQuizWritePayload(data);
  const result = await api.patch(`/quizzes/${encodeURIComponent(quizId)}`, payload);
  return result?.quiz ?? result;
}

export async function publishQuiz(quizId) {
  const result = await api.post(`/quizzes/${quizId}/publish`);
  return result?.quiz ?? result;
}

export async function unpublishQuiz(quizId) {
  const result = await api.post(`/quizzes/${quizId}/unpublish`);
  return result?.quiz ?? result;
}

export async function deleteQuiz(quizId) {
  return api.delete(`/quizzes/${quizId}`);
}

export async function removeQuiz(quizId) {
  return deleteQuiz(quizId);
}
