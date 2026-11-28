import { QUIZ_CONSTRAINTS, QUESTION_TIMER, SUPPORTED_LANGUAGES } from "./constants";

export function validateQuizTitle(value) {
  if (!value || !value.trim()) return "Quiz title is required.";
  if (value.trim().length > QUIZ_CONSTRAINTS.TITLE_MAX)
    return `Quiz title cannot exceed ${QUIZ_CONSTRAINTS.TITLE_MAX} characters.`;
  return null;
}

export function validateQuizDescription(value) {
  if (!value || !value.trim()) return null;
  if (value.trim().length > QUIZ_CONSTRAINTS.DESCRIPTION_MAX)
    return `Description cannot exceed ${QUIZ_CONSTRAINTS.DESCRIPTION_MAX} characters.`;
  return null;
}

export function validateQuestionText(value) {
  if (!value || !value.trim()) return "Question text is required.";
  if (value.trim().length > QUIZ_CONSTRAINTS.QUESTION_TEXT_MAX)
    return `Question text cannot exceed ${QUIZ_CONSTRAINTS.QUESTION_TEXT_MAX} characters (currently ${value.trim().length}).`;
  return null;
}

export function validateAnswerChoices(choices) {
  if (!Array.isArray(choices)) return "Answer choices are required.";

  if (choices.length < QUIZ_CONSTRAINTS.MIN_ANSWER_CHOICES)
    return `At least ${QUIZ_CONSTRAINTS.MIN_ANSWER_CHOICES} answer choices are required.`;

  for (const choice of choices) {
    if (!choice.text || !choice.text.trim())
      return "Answer choices cannot be empty.";
    if (choice.text.trim().length > QUIZ_CONSTRAINTS.ANSWER_CHOICE_MAX)
      return `An answer choice cannot exceed ${QUIZ_CONSTRAINTS.ANSWER_CHOICE_MAX} characters.`;
  }

  const texts = choices.map((c) => c.text.trim().toLowerCase());
  const unique = new Set(texts);
  if (unique.size !== texts.length) return "Duplicate answer choices are not allowed.";

  return null;
}

export function validateCorrectAnswer(choices) {
  if (!Array.isArray(choices)) return "Answer choices are required.";

  const correctCount = choices.filter((c) => c.isCorrect).length;

  if (correctCount === 0) return "Select exactly one correct answer.";
  if (correctCount > 1) return "Only one correct answer is allowed per question.";

  return null;
}

export function validateExplanation(value) {
  if (!value || !value.trim()) return null;
  if (value.trim().length > QUIZ_CONSTRAINTS.EXPLANATION_MAX)
    return `Explanation cannot exceed ${QUIZ_CONSTRAINTS.EXPLANATION_MAX} characters.`;
  return null;
}

export function validateQuestionTimer(value) {
  const n = Number(value);
  if (!Number.isInteger(n)) return "Timer must be a whole number.";
  if (n < QUESTION_TIMER.MIN)
    return `Timer must be at least ${QUESTION_TIMER.MIN} seconds.`;
  if (n > QUESTION_TIMER.MAX)
    return `Timer cannot exceed ${QUESTION_TIMER.MAX} seconds.`;
  return null;
}

export function validateRoomCode(value) {
  if (!value || !value.trim()) return "Room code is required.";
  if (value.trim().length !== 6) return "Room code must be 6 characters.";
  if (!/^[A-Z0-9]+$/i.test(value.trim())) return "Room code contains invalid characters.";
  return null;
}

export function validateDisplayName(value) {
  if (!value || !value.trim()) return "Display name is required.";
  if (value.trim().length < 2) return "Display name must be at least 2 characters.";
  if (value.trim().length > 32) return "Display name cannot exceed 32 characters.";
  return null;
}

export function validateEmail(value) {
  if (!value || !value.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "Enter a valid email address.";
  return null;
}

export function validatePassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters.";
  return null;
}

export function validateQuestion(question) {
  return {
    text: validateQuestionText(question.text),
    choices: validateAnswerChoices(question.choices),
    correctAnswer: validateCorrectAnswer(question.choices),
    explanation: validateExplanation(question.explanation),
  };
}

export function isQuestionValid(question) {
  const errors = validateQuestion(question);
  return Object.values(errors).every((e) => e === null);
}

export function validateUsername(value) {
  if (!value || !value.trim()) return "Username is required.";

  const username = value.trim();

  if (username.length < 3) return "Username must be at least 3 characters.";
  if (username.length > 30) return "Username cannot exceed 30 characters.";
  if (!/^[a-z0-9_]+$/.test(username)) {
    return "Username can contain only lowercase letters, numbers, and underscores.";
  }

  return null;
}
