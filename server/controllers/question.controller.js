import * as questionService from '../services/question.service.js';

export async function createQuestion(req, res, next) {
  try {
    const question = await questionService.createQuestion({ ...req.body, quizId: req.params.quizId });
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
}

export async function getQuestionsByQuizId(req, res, next) {
  try {
    const questions = await questionService.getQuestionsByQuizId(req.params.quizId);
    res.status(200).json({ questions });
  } catch (error) {
    next(error);
  }
}

export async function getQuestionById(req, res, next) {
  try {
    const question = await questionService.getQuestionById(req.params.quizId, req.params.questionId);
    res.status(200).json({ question });
  } catch (error) {
    next(error);
  }
}

export async function updateQuestion(req, res, next) {
  try {
    const question = await questionService.updateQuestion(
      req.params.quizId,
      req.params.questionId,
      req.body
    );
    res.status(200).json({ question });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuestion(req, res, next) {
  try {
    await questionService.deleteQuestion(req.params.quizId, req.params.questionId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
export async function reorderQuestions(req, res, next) {
  try {
    const questions = await questionService.reorderQuestions(
      req.params.quizId,
      req.body.questionIds
    );
    res.status(200).json({ questions });
  } catch (error) {
    next(error);
  }
}
