import * as announcementService from '../services/announcement.service.js';

export async function getPublishedAnnouncements(req, res, next) {
  try {
    const announcements = await announcementService.getPublishedAnnouncements(
      req.highestRole,
      req.user.uid
    );
    res.status(200).json({ announcements });
  } catch (error) {
    next(error);
  }
}

export async function getAllAnnouncements(req, res, next) {
  try {
    const announcements = await announcementService.getAllAnnouncements();
    res.status(200).json({ announcements });
  } catch (error) {
    next(error);
  }
}

export async function createAnnouncement(req, res, next) {
  try {
    const announcement = await announcementService.createAnnouncement(req.body, req.user.uid);
    res.status(201).json({ announcement });
  } catch (error) {
    next(error);
  }
}

export async function updateAnnouncement(req, res, next) {
  try {
    const announcement = await announcementService.updateAnnouncement(
      req.params.announcementId,
      req.body,
      req.user.uid,
      req.highestRole
    );
    res.status(200).json({ announcement });
  } catch (error) {
    next(error);
  }
}

export async function deleteAnnouncement(req, res, next) {
  try {
    await announcementService.deleteAnnouncement(req.params.announcementId, req.user.uid, req.highestRole);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleHeart(req, res, next) {
  try {
    const result = await announcementService.toggleAnnouncementHeart(
      req.params.announcementId,
      req.highestRole,
      req.user.uid
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getComments(req, res, next) {
  try {
    let before = null;
    if (req.query.before) {
      try {
        before = JSON.parse(req.query.before);
      } catch {
        return res.status(400).json({ message: 'Invalid comment pagination cursor.' });
      }
      if (!before || typeof before.createdAt !== 'string' ||
          !Number.isFinite(Date.parse(before.createdAt)) ||
          typeof before.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(before.id)) {
        return res.status(400).json({ message: 'Invalid comment pagination cursor.' });
      }
    }
    const result = await announcementService.getAnnouncementComments(
      req.params.announcementId,
      req.highestRole,
      req.user.uid,
      { before }
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    const comment = await announcementService.addAnnouncementComment(
      req.params.announcementId,
      req.highestRole,
      req.user.uid,
      req.body.body,
      req.body.parentCommentId ?? null
    );
    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
}

export async function toggleCommentHeart(req, res, next) {
  try {
    const result = await announcementService.toggleAnnouncementCommentHeart(
      req.params.announcementId,
      req.params.commentId,
      req.highestRole,
      req.user.uid
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const result = await announcementService.removeAnnouncementComment(
      req.params.announcementId,
      req.params.commentId,
      req.highestRole,
      req.user.uid
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
