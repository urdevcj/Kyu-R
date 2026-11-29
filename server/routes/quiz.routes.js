import { Router }              from 'express';
import * as quizController     from '../controllers/quiz.controller.js';
import * as collaborationService from '../services/collaboration.service.js';
import * as versionHistoryService from '../services/versionHistory.service.js';
import questionRoutes          from './question.routes.js';
import { authenticate }        from '../middleware/authenticate.js';
import { validateBody }        from '../middleware/validateBody.js';
import { quizOwnership }       from '../middleware/quizOwnership.js';
import { quizReadAccess, quizParticipantAccess } from '../middleware/quizReadAccess.js';
import {
  createQuizSchema,
  updateQuizSchema,
} from '../validators/quiz.schema.js';
import {
  inviteCollaboratorSchema,
  transferOwnershipSchema,
} from '../validators/collaboration.schema.js';

const router = Router();

// --- Quiz collection ---

// Static paths before /:quizId to prevent Express treating them as params.

router.get(
  '/mine',
  authenticate,
  quizController.getOwnQuizzes
);

router.get(
  '/',
  authenticate,
  quizController.getPublishedQuizzes
);

router.post(
  '/',
  authenticate,
  validateBody(createQuizSchema),
  quizController.createQuiz
);

// --- Single quiz ---

router.get(
  '/:quizId',
  authenticate,
  quizReadAccess,
  quizController.getQuizById
);

router.patch(
  '/:quizId',
  authenticate,
  quizOwnership,
  validateBody(updateQuizSchema),
  quizController.updateQuiz
);

router.post(
  '/:quizId/publish',
  authenticate,
  quizOwnership,
  quizController.publishQuiz
);

router.post(
  '/:quizId/unpublish',
  authenticate,
  quizOwnership,
  quizController.unpublishQuiz
);

router.delete(
  '/:quizId',
  authenticate,
  quizOwnership,
  quizController.deleteQuiz
);

// --- Questions sub-router ---
// Nested here so the client path /quizzes/:quizId/questions/... resolves correctly.
// mergeParams: true in question.routes.js lets it read :quizId from this router.

router.use('/:quizId/questions', questionRoutes);

// --- Collaborators ---

router.get('/:quizId/collaborators', authenticate, quizParticipantAccess, async (req, res, next) => {
  try {
    const collaborators = await collaborationService.getCollaborators(req.params.quizId);
    res.status(200).json({ collaborators });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:quizId/collaborators',
  authenticate,
  quizOwnership,
  validateBody(inviteCollaboratorSchema),
  async (req, res, next) => {
    try {
      const collaborator = await collaborationService.inviteCollaborator(
        req.params.quizId,
        req.body.userId,
        req.user.uid
      );
      res.status(201).json({ collaborator });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:quizId/collaborators/:userId',
  authenticate,
  quizOwnership,
  async (req, res, next) => {
    try {
      await collaborationService.removeCollaborator(
        req.params.quizId,
        req.params.userId,
        req.user.uid
      );
      res.status(200).json({ message: 'Collaborator removed.' });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:quizId/collaborators/transfer',
  authenticate,
  quizOwnership,
  validateBody(transferOwnershipSchema),
  async (req, res, next) => {
    try {
      await collaborationService.transferOwnership(
        req.params.quizId,
        req.body.userId,
        req.user.uid
      );
      res.status(200).json({ message: 'Ownership transferred.' });
    } catch (error) {
      next(error);
    }
  }
);

// --- Version history ---

router.get('/:quizId/versions', authenticate, quizParticipantAccess, async (req, res, next) => {
  try {
    const versions = await versionHistoryService.getVersions(req.params.quizId);
    res.status(200).json({ versions });
  } catch (error) {
    next(error);
  }
});

router.get('/:quizId/versions/:versionId', authenticate, quizParticipantAccess, async (req, res, next) => {
  try {
    const version = await versionHistoryService.getVersion(
      req.params.quizId,
      req.params.versionId
    );
    res.status(200).json({ version });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:quizId/versions/:versionId/revert',
  authenticate,
  quizOwnership,
  async (req, res, next) => {
    try {
      await versionHistoryService.revertToVersion(
        req.params.quizId,
        req.params.versionId,
        req.user.uid
      );
      res.status(200).json({ message: 'Quiz reverted to selected version.' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;