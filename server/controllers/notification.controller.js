import * as notificationService from '../services/notification.service.js';

export async function getNotifications(req, res, next) {
  try {
    const result = await notificationService.getNotifications(req.user.uid, req.highestRole);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    await notificationService.markNotificationRead(req.user.uid, req.params.notificationId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    const updatedCount = await notificationService.markAllNotificationsRead(req.user.uid);
    res.status(200).json({ updatedCount });
  } catch (error) {
    next(error);
  }
}
