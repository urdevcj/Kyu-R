import * as authService from '../services/auth.service.js';
import * as deviceSessionService from '../services/deviceSession.service.js';

export async function register(req, res, next) {
  try {
    const { uid, email } = req.user;
    const { username, displayName } = req.body;
    const user = await authService.registerUser({ uid, email, username, displayName });
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await authService.getUserWithRoles(req.user.uid, req.user);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function claimSession(req, res, next) {
  try {
    const deviceId = String(req.body?.deviceId ?? req.get('x-device-id') ?? '').trim();
    if (!deviceId || deviceId.length > 128) {
      return res.status(400).json({ code: 'INVALID_DEVICE_ID', message: 'A valid device identifier is required.' });
    }
    await authService.ensureUserProfile(req.user);
    const result = await deviceSessionService.requestDeviceSession(req.user.uid, deviceId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

export async function respondToSessionRequest(req, res, next) {
  try {
    const deviceId = String(req.get('x-device-id') ?? '').trim();
    const requestId = String(req.body?.requestId ?? '').trim();
    const approve = req.body?.approve === true;
    if (!deviceId || !requestId) {
      return res.status(400).json({ code: 'INVALID_SESSION_REQUEST', message: 'The session request is invalid.' });
    }
    const active = await deviceSessionService.isDeviceSessionActive(req.user.uid, deviceId);
    if (!active) {
      return res.status(409).json({ code: 'SESSION_REPLACED', message: 'This device no longer owns the active session.' });
    }
    const result = await deviceSessionService.respondToDeviceSessionRequest(
      req.user.uid,
      deviceId,
      requestId,
      approve
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

export async function getSessionRequestStatus(req, res, next) {
  try {
    const requestId = String(req.params.requestId ?? '').trim();
    const result = await deviceSessionService.getDeviceSessionRequest(req.user.uid, requestId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

export async function releaseSession(req, res, next) {
  try {
    await deviceSessionService.releaseDeviceSession(
      req.user.uid,
      String(req.get('x-device-id') ?? '').trim()
    );
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await authService.deleteAccount(req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
