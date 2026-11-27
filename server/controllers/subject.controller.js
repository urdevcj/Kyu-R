import * as subjectService from '../services/subject.service.js';

export async function getAllSubjects(req, res, next) {
  try {
    const subjects = await subjectService.getAllSubjects();
    res.status(200).json({ subjects });
  } catch (error) {
    next(error);
  }
}

export async function getActiveSubjects(req, res, next) {
  try {
    const subjects = await subjectService.getActiveSubjects();
    res.status(200).json({ subjects });
  } catch (error) {
    next(error);
  }
}

export async function createSubject(req, res, next) {
  try {
    const subject = await subjectService.createSubject(
      req.body.name,
      req.user.uid
    );
    res.status(201).json({ subject });
  } catch (error) {
    next(error);
  }
}

export async function updateSubject(req, res, next) {
  try {
    const subject = await subjectService.updateSubject(
      req.params.subjectId,
      req.body
    );
    res.status(200).json({ subject });
  } catch (error) {
    next(error);
  }
}

export async function deactivateSubject(req, res, next) {
  try {
    const subject = await subjectService.deactivateSubject(req.params.subjectId);
    res.status(200).json({ subject });
  } catch (error) {
    next(error);
  }
}

export async function deleteSubject(req, res, next) {
  try {
    await subjectService.deleteSubject(req.params.subjectId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}