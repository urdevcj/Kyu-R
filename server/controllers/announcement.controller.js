import * as announcementService from '../services/announcement.service.js';

export async function getPublishedAnnouncements(req, res, next) {
  try {
    const announcements = await announcementService.getPublishedAnnouncements(req.highestRole);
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
      req.user.uid
    );
    res.status(200).json({ announcement });
  } catch (error) {
    next(error);
  }
}

export async function deleteAnnouncement(req, res, next) {
  try {
    await announcementService.deleteAnnouncement(req.params.announcementId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
