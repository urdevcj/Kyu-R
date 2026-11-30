import * as notificationService from '../services/notification.service.js';

export async function getPushPublicKey(req, res, next) {
  try {
    res.status(200).json({ publicKey: notificationService.getPushPublicKey() });
  } catch (error) { next(error); }
}

export async function savePushSubscription(req, res, next) {
  try {
    await notificationService.savePushSubscription(req.user.uid, req.body);
    res.status(201).json({ subscribed: true });
  } catch (error) { next(error); }
}

export async function removePushSubscription(req, res, next) {
  try {
    await notificationService.removePushSubscription(req.user.uid, req.body?.endpoint);
    res.status(204).send();
  } catch (error) { next(error); }
}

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
