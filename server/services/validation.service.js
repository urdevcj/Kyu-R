import * as questionRepository from '../repositories/question.repository.js';
import {
  QUESTION_TIMER_MIN_MS,
  QUESTION_TIMER_MAX_MS,
} from '../utils/constants.js';

export function validateQuestion(question) {
  const errors   = [];
  const warnings = [];

  if (!question.text?.trim()) {
    errors.push('Question text is required.');
  } else {
    if (question.text.trim().length < 5) {
      errors.push('Question text must be at least 5 characters.');
    }
    if (question.text.trim().length > 300) {
      errors.push(`Question text exceeds the 300 character limit (currently ${question.text.trim().length}).`);
    }
    if (question.text.trim().length > 250) {
      warnings.push('Question text is approaching the 300 character limit.');
    }
  }

  if (!question.difficulty) {
    errors.push('Question difficulty is required.');
  }

  if (!question.choices || question.choices.length < 2) {
    errors.push('A question must have at least two answer choices.');
  } else {
    if (question.choices.length > 6) {
      errors.push('A question cannot have more than six answer choices.');
    }

    const emptyChoices = question.choices.filter(c => !c.text?.trim());
    if (emptyChoices.length > 0) {
      errors.push('Answer choices cannot be empty.');
    }

    const correctChoices = question.choices.filter(c => c.isCorrect);
    if (correctChoices.length === 0) {
      errors.push('Select exactly one correct answer.');
    } else if (correctChoices.length > 1) {
      errors.push('Only one answer choice can be marked as correct.');
    }

    const texts = question.choices.map(c => c.text?.trim().toLowerCase()).filter(Boolean);
    if (new Set(texts).size !== texts.length) {
      errors.push('Answer choices must not contain duplicates.');
    }

    const choiceTexts = question.choices.map(c => c.text?.trim() ?? '');
    const similarPairs = choiceTexts.some((text, i) =>
      choiceTexts.some((other, j) => i !== j && levenshtein(text, other) <= 2)
    );
    if (similarPairs) {
      warnings.push('Some answer choices appear very similar.');
    }
  }

  if (question.explanation && question.explanation.trim().length > 500) {
    errors.push(`Explanation exceeds the 500 character limit (currently ${question.explanation.trim().length}).`);
  }

  return {
    valid:    errors.length === 0,
    errors,
    warnings,
  };
}

export async function validateQuizForPublish(quizId) {
  const questions = await questionRepository.findQuestionsByQuizId(quizId);
  const errors    = [];

  if (questions.length === 0) {
    errors.push('A quiz must have at least one question before it can be published.');
    return { valid: false, errors };
  }

  for (const question of questions) {
    const result = validateQuestion({
      text:        question.text,
      difficulty:  question.difficulty,
      explanation: question.explanation,
      choices:     question.answer_choices.map(c => ({
        text:      c.text,
        isCorrect: c.is_correct,
      })),
    });

    if (!result.valid) {
      errors.push(`Question ${question.position}: ${result.errors[0]}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[a.length][b.length];
}