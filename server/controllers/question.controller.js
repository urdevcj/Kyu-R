import * as questionService from '../services/question.service.js';

function applyQuestionAnswerAccess(question, canViewAnswers) {
  if (canViewAnswers || !question) return question;

  return {
    ...question,
    explanation: null,
    answer_choices: (question.answer_choices ?? []).map(({ is_correct, ...choice }) => choice),
  };
}

function applyQuestionListAnswerAccess(questions, canViewAnswers) {
  return (questions ?? []).map(question =>
    applyQuestionAnswerAccess(question, canViewAnswers)
  );
}

export async function createQuestion(req, res, next) {
  try {
    const question = await questionService.createQuestion({ ...req.body, quizId: req.params.quizId }, req.user.uid);
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
}

export async function getQuestionsByQuizId(req, res, next) {
  try {
    const questions = await questionService.getQuestionsByQuizId(req.params.quizId);
    res.status(200).json({
      questions: applyQuestionListAnswerAccess(questions, req.quizCanViewAnswers),
    });
  } catch (error) {
    next(error);
  }
}

export async function getQuestionById(req, res, next) {
  try {
    const question = await questionService.getQuestionById(req.params.quizId, req.params.questionId);
    res.status(200).json({
      question: applyQuestionAnswerAccess(question, req.quizCanViewAnswers),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateQuestion(req, res, next) {
  try {
    const question = await questionService.updateQuestion(
      req.params.quizId,
      req.params.questionId,
      req.body,
      req.user.uid
    );
    res.status(200).json({ question });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuestion(req, res, next) {
  try {
    await questionService.deleteQuestion(req.params.quizId, req.params.questionId, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
export async function reorderQuestions(req, res, next) {
  try {
    const questions = await questionService.reorderQuestions(
      req.params.quizId,
      req.body.questionIds,
      req.user.uid
    );
    res.status(200).json({ questions });
  } catch (error) {
    next(error);
  }
}
